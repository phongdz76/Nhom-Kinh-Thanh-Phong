export function databaseConnection(
  connectionString?: string,
  env: Record<string, string | undefined> = process.env,
) {
  if (!connectionString) return { connectionString };
  try {
    const parsed = new URL(connectionString);
    const isSupabasePooler = parsed.hostname.endsWith(".pooler.supabase.com");
    const useLibpqCompat = parsed.searchParams.get("uselibpqcompat") === "true";
    const sslMode = parsed.searchParams.get("sslmode");
    const ca = env.DATABASE_SSL_CA?.trim().replace(/\\n/g, "\n");
    if (ca && sslMode && sslMode !== "disable") {
      parsed.searchParams.delete("uselibpqcompat");
      return {
        connectionString: parsed.toString(),
        ssl: { ca, rejectUnauthorized: true },
      };
    }
    if ((isSupabasePooler || useLibpqCompat) && sslMode === "require") {
      parsed.searchParams.set("uselibpqcompat", "true");
      return {
        connectionString: parsed.toString(),
        ssl: { rejectUnauthorized: false },
      };
    }
  } catch {
    // Let pg validate malformed connection strings normally.
  }
  return { connectionString };
}
