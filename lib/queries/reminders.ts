import { getDb } from '@/lib/db';
import { cacheLife, cacheTag } from 'next/cache';
import { Reminder } from '@/types/reminder';

/**
 * Cached RSC data-fetcher for a user's reminders.
 * Tagged with `reminders-${userId}` so `updateTag(...)` in server actions
 * instantly busts only that user's cache.
 */
export async function getCachedReminders(userId: string): Promise<Reminder[]> {
  'use cache';
  cacheTag(`reminders-${userId}`);
  cacheLife('minutes');

  const db = await getDb();
  const items = await db
    .collection<Reminder>('reminders')
    .find({ userId, deletedAt: { $exists: false } })
    .sort({ status: 1, triggerAt: 1 })
    .toArray();

  return JSON.parse(JSON.stringify(items)) as Reminder[];
}
