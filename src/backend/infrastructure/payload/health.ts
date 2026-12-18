import { cms } from "./client";

const HEALTH_CACHE_TTL_MS = 10_000;
let healthyUntil = 0;
let inflightHealth: Promise<void> | null = null;

export async function checkHealth() {
  if (Date.now() < healthyUntil) return;
  if (!inflightHealth) {
    inflightHealth = (async () => {
      await (
        await cms()
      ).find({
        collection: "categories",
        limit: 1,
        depth: 0,
        overrideAccess: false,
      });
      healthyUntil = Date.now() + HEALTH_CACHE_TTL_MS;
    })().finally(() => {
      inflightHealth = null;
    });
  }
  return inflightHealth;
}
