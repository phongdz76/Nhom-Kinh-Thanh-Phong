export function databaseSslOption(connectionString?: string) {
  if (!connectionString) return undefined;
  try {
    const parsed = new URL(connectionString);
    if (
      parsed.searchParams.get("uselibpqcompat") === "true" &&
      parsed.searchParams.get("sslmode") === "require"
    ) {
      return { rejectUnauthorized: false };
    }
  } catch {
    // Let pg validate malformed connection strings normally.
  }
  return undefined;
}
