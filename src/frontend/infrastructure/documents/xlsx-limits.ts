const MAX_ARCHIVE_BYTES = 5 * 1024 * 1024;
const MAX_EXPANDED_BYTES = 24 * 1024 * 1024;
const MAX_ENTRIES = 1024;
const DANGEROUS_ENTRY =
  /(?:^|\/)(?:vbaProject[^/]*|externalLinks|connections\.xml|queryTables|webExtensions|embeddings|activeX|ctrlProps|macrosheets|dialogsheets)(?:\/|$)/i;

const invalid = () =>
  new Error(
    "File Excel không hợp lệ. Chọn file .xlsx không có mật khẩu, macro hoặc liên kết dữ liệu bên ngoài.",
  );

const tooLargeExpanded = () =>
  new Error("File Excel sau giải nén quá lớn (tối đa 24 MB).");

export type XlsxEntry = {
  name: string;
  method: 0 | 8;
  dataStart: number;
  compressedSize: number;
  uncompressedSize: number;
};

/** Check ZIP metadata and local headers before ExcelJS inflates an untrusted workbook. */
export function checkXlsxArchive(bytes: ArrayBuffer): XlsxEntry[] {
  if (bytes.byteLength > MAX_ARCHIVE_BYTES)
    throw new Error("File Excel tối đa 5 MB.");
  if (bytes.byteLength < 22) throw invalid();
  const view = new DataView(bytes);
  let end = -1;
  for (
    let i = bytes.byteLength - 22;
    i >= Math.max(0, bytes.byteLength - 65557);
    i--
  ) {
    if (
      view.getUint32(i, true) === 0x06054b50 &&
      i + 22 + view.getUint16(i + 20, true) === bytes.byteLength
    ) {
      end = i;
      break;
    }
  }
  if (end < 0 || view.getUint16(end + 4, true) || view.getUint16(end + 6, true))
    throw invalid();
  const count = view.getUint16(end + 10, true);
  if (!count || count > MAX_ENTRIES || count !== view.getUint16(end + 8, true))
    throw invalid();
  const cdStart = view.getUint32(end + 16, true);
  let position = cdStart;
  const directoryEnd = position + view.getUint32(end + 12, true);
  if (directoryEnd !== end) throw invalid();
  let expandedSize = 0;
  const names = new Set<string>();
  const entries: XlsxEntry[] = [];
  for (let i = 0; i < count; i++) {
    if (position + 46 > end || view.getUint32(position, true) !== 0x02014b50)
      throw invalid();
    const flags = view.getUint16(position + 8, true);
    const method = view.getUint16(position + 10, true);
    const compressedSize = view.getUint32(position + 20, true);
    const uncompressedSize = view.getUint32(position + 24, true);
    const nameSize = view.getUint16(position + 28, true);
    const extraSize = view.getUint16(position + 30, true);
    const commentSize = view.getUint16(position + 32, true);
    const localOffset = view.getUint32(position + 42, true);
    const next = position + 46 + nameSize + extraSize + commentSize;
    if (
      next > end ||
      (flags & 1) !== 0 ||
      (method !== 0 && method !== 8) ||
      compressedSize === 0xffffffff ||
      uncompressedSize === 0xffffffff
    )
      throw invalid();
    if (
      localOffset + 30 > cdStart ||
      view.getUint32(localOffset, true) !== 0x04034b50
    )
      throw invalid();
    const localFlags = view.getUint16(localOffset + 6, true);
    const localMethod = view.getUint16(localOffset + 8, true);
    const localCompressed = view.getUint32(localOffset + 18, true);
    const localUncompressed = view.getUint32(localOffset + 22, true);
    const localNameSize = view.getUint16(localOffset + 26, true);
    const localExtraSize = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameSize + localExtraSize;
    if (
      (localFlags & 1) !== 0 ||
      localMethod !== method ||
      dataStart + compressedSize > cdStart ||
      ((localFlags & 8) === 0 &&
        (localCompressed !== compressedSize ||
          localUncompressed !== uncompressedSize)) ||
      (method === 0 && compressedSize !== uncompressedSize)
    )
      throw invalid();
    const name = new TextDecoder().decode(
      new Uint8Array(bytes, position + 46, nameSize),
    );
    const normalized = name.toLowerCase();
    if (
      names.has(normalized) ||
      /(?:^|\/)\.\.(?:\/|$)|\\|^\/|\0/.test(name) ||
      DANGEROUS_ENTRY.test(name)
    )
      throw invalid();
    names.add(normalized);
    expandedSize += uncompressedSize;
    if (expandedSize > MAX_EXPANDED_BYTES) throw tooLargeExpanded();
    entries.push({
      name,
      method,
      dataStart,
      compressedSize,
      uncompressedSize,
    });
    position = next;
  }
  if (
    position !== directoryEnd ||
    !names.has("xl/workbook.xml") ||
    !names.has("[content_types].xml")
  )
    throw invalid();
  return entries;
}

function inspectXmlEntry(name: string, xml: string) {
  if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xml)) throw invalid();
  if (/\.rels$/i.test(name)) {
    const tags = xml.match(/<Relationship\b[^>]*>/gi) ?? [];
    for (const tag of tags) {
      if (!/\bTargetMode\s*=\s*["']External["']/i.test(tag)) continue;
      const target = /\bTarget\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1]?.trim();
      const type = /\bType\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? "";
      const isSafeHyperlink =
        /\/hyperlink$/i.test(type) && /^https?:\/\//i.test(target || "");
      if (!isSafeHyperlink) throw invalid();
    }
  }
}

async function inflateBounded(
  compressed: Uint8Array<ArrayBuffer>,
  remainingBytes: number,
  collect: boolean,
): Promise<{ size: number; bytes: Uint8Array | null }> {
  if (typeof DecompressionStream === "undefined")
    return { size: compressed.byteLength, bytes: null };
  const stream = new ReadableStream<BufferSource>({
    start(controller) {
      controller.enqueue(compressed);
      controller.close();
    },
  }).pipeThrough(new DecompressionStream("deflate-raw"));
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > remainingBytes) {
        await reader.cancel().catch(() => {});
        throw tooLargeExpanded();
      }
      if (collect) chunks.push(value);
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes("giải nén quá lớn"))
      throw error;
    throw invalid();
  }
  if (!collect) return { size, bytes: null };
  const merged = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { size, bytes: merged };
}

/** Verify actual inflated sizes (defeating spoofed ZIP headers) and inspect XML/rels. */
export async function verifyXlsxArchive(bytes: ArrayBuffer): Promise<void> {
  const entries = checkXlsxArchive(bytes);
  let totalInflated = 0;
  const decoder = new TextDecoder("utf-8");
  for (const entry of entries) {
    const remaining = MAX_EXPANDED_BYTES - totalInflated;
    const raw = new Uint8Array(bytes, entry.dataStart, entry.compressedSize);
    const isXml = /\.(?:xml|rels)$/i.test(entry.name);
    if (entry.method === 0) {
      if (raw.byteLength > remaining) throw tooLargeExpanded();
      totalInflated += raw.byteLength;
      if (isXml) inspectXmlEntry(entry.name, decoder.decode(raw));
    } else {
      const { size, bytes: inflated } = await inflateBounded(
        raw,
        remaining,
        isXml,
      );
      totalInflated += size;
      if (isXml && inflated)
        inspectXmlEntry(entry.name, decoder.decode(inflated));
    }
  }
}
