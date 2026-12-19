import { getDb, serialize } from "@/lib/db";
import { WatchlistItem } from "@/types/watchlist";
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";

/**
 * Cached RSC data-fetcher for a user's media watchlist.
 * Tagged with `watchlist-${userId}` so `updateTag(...)` in server actions
 * instantly busts only that user's cache.
 */
export const getCachedWatchlist = cache(async (userId: string): Promise<WatchlistItem[]> => {
  "use cache";
  cacheTag(`watchlist-${userId}`);
  cacheLife("minutes");

  const db = await getDb();
  const items = await db
    .collection("watchlist")
    .find({ userId })
    .sort({ updatedAt: -1 })
    .toArray();

  return serialize(items) as unknown as WatchlistItem[];
});
