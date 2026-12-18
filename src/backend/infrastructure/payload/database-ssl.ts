export function databaseConnection(connectionString?: string) {
  if (!connectionString) return { connectionString };
  try {
    const parsed = new URL(connectionString);
    const isSupabasePooler = parsed.hostname.endsWith(".pooler.supabase.com");
    const useLibpqCompat = parsed.searchParams.get("uselibpqcompat") === "true";
    const sslMode = parsed.searchParams.get("sslmode");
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
