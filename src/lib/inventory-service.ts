import { db } from "@/lib/db";
import { fetchSteamInventory, SteamInventoryError, type InventoryItem } from "@/lib/steam";

const CACHE_TTL_MS = 5 * 60 * 1000;

export type InventoryResult = {
  items: InventoryItem[];
  cachedAt: Date;
  warning?: string;
};

export async function getUserInventory(
  userId: string,
  steamId64: string,
  options: { forceRefresh?: boolean } = {},
): Promise<InventoryResult> {
  const cached = await db.inventoryCache.findUnique({ where: { userId } });
  const isFresh = cached && Date.now() - cached.fetchedAt.getTime() < CACHE_TTL_MS;

  if (cached && isFresh && !options.forceRefresh) {
    return { items: cached.payload as InventoryItem[], cachedAt: cached.fetchedAt };
  }

  try {
    const items = await fetchSteamInventory(steamId64);
    const updated = await db.inventoryCache.upsert({
      where: { userId },
      create: { userId, payload: items },
      update: { payload: items, fetchedAt: new Date() },
    });
    return { items, cachedAt: updated.fetchedAt };
  } catch (error) {
    if (error instanceof SteamInventoryError && cached) {
      // Fall back to a stale cache rather than showing nothing, e.g. when Steam is rate-limiting us.
      return { items: cached.payload as InventoryItem[], cachedAt: cached.fetchedAt, warning: error.message };
    }
    throw error;
  }
}
