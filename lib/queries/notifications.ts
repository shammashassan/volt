import { getDb } from '@/lib/db';
import { cacheLife, cacheTag } from 'next/cache';
import { Notification } from '@/types/notification';

/**
 * Cached RSC data-fetcher for a user's notifications.
 * Tagged with `notifications-${userId}` so `updateTag(...)` in server
 * actions instantly busts only that user's cache.
 */
export async function getCachedNotifications(userId: string): Promise<Notification[]> {
  'use cache';
  cacheTag(`notifications-${userId}`);
  cacheLife('minutes');

  const db = await getDb();
  const items = await db
    .collection<Notification>('notifications')
    .find({ userId, deletedAt: { $exists: false } })
    .sort({ createdAt: -1 })
    .toArray();

  return JSON.parse(JSON.stringify(items)) as Notification[];
}
