"use server";

import { getDb, serialize } from "@/lib/db";
import { getSessionUser, getErrorMessage } from "@/lib/auth-utils";
import { updateTag, revalidateTag } from "next/cache";
import { after } from "next/server";
import { ObjectId } from "mongodb";
import { createWatchlistItemSchema, updateWatchlistStatusSchema, updateWatchlistRatingSchema } from "@/lib/schemas/watchlist.schema";
import { WatchlistItem } from "@/types/watchlist";
import { WatchlistService } from "@/lib/services/watchlist.service";

export async function createWatchlistItemAction(payload: unknown): Promise<{ success: boolean; exists?: boolean; data?: WatchlistItem; error?: string }> {
  try {
    const user = await getSessionUser();
    const validated = createWatchlistItemSchema.parse(payload);
    const db = await getDb();

    // Check duplicate
    const existing = await db.collection("watchlist").findOne({
      userId: user.id,
      source: validated.source,
      externalId: validated.externalId,
    });

    if (existing) {
      return { success: true, exists: true, data: serialize(existing) as unknown as WatchlistItem };
    }

    const item: Omit<WatchlistItem, "_id"> = {
      userId: user.id,
      externalId: validated.externalId,
      source: validated.source,
      type: validated.type,
      status: validated.status,
      rating: validated.rating,
      metadata: validated.metadata,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("watchlist").insertOne(item);
    const insertedId = result.insertedId;
    const userId = user.id;

    // Sync metadata off the critical path so creation returns immediately
    after(async () => {
      try {
        await WatchlistService.syncItemById(insertedId);
        revalidateTag(`watchlist-${userId}`, "max");
        revalidateTag(`dashboard-body-${userId}`, "max");
      } catch (err) {
        console.error("Failed to sync watchlist item metadata on creation:", err);
      }
    });

    const finalItem = { ...item, _id: insertedId.toString() };

    updateTag(`watchlist-${user.id}`);
    updateTag(`dashboard-body-${user.id}`);

    return { success: true, exists: false, data: serialize(finalItem) as unknown as WatchlistItem };
  } catch (err) {
    return { success: false, error: getErrorMessage(err) };
  }
}

export async function deleteWatchlistItemAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getSessionUser();
    const db = await getDb();

    const result = await db.collection("watchlist").deleteOne({
      _id: new ObjectId(id),
      userId: user.id,
    });

    if (result.deletedCount === 0) {
      return { success: false, error: "Item not found or unauthorized" };
    }

    updateTag(`watchlist-${user.id}`);
    updateTag(`dashboard-body-${user.id}`);

    return { success: true };
  } catch (err) {
    return { success: false, error: getErrorMessage(err) };
  }
}

export async function updateWatchlistItemAction(id: string, payload: Record<string, unknown>): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getSessionUser();
    const db = await getDb();

    const updateData: Record<string, unknown> = { updatedAt: new Date() };

    if ("status" in payload) {
      const validated = updateWatchlistStatusSchema.parse(payload);
      updateData.status = validated.status;
    }

    let unsetData: Record<string, string> | null = null;

    if ("rating" in payload) {
      const validated = updateWatchlistRatingSchema.parse(payload);
      if (validated.rating === null || validated.rating === undefined) {
        unsetData = { rating: "" };
      } else {
        updateData.rating = validated.rating;
      }
    }

    const updateOp: { $set?: Record<string, unknown>; $unset?: Record<string, string> } = {};
    if (Object.keys(updateData).length > 0) {
      updateOp.$set = updateData;
    }
    if (unsetData) {
      updateOp.$unset = unsetData;
    }

    if (Object.keys(updateOp).length > 0) {
      const result = await db.collection("watchlist").updateOne(
        { _id: new ObjectId(id), userId: user.id },
        updateOp
      );

      if (result.matchedCount === 0) {
        return { success: false, error: "Watchlist item not found" };
      }

      // If status was changed, trigger metadata sync off the critical path
      if ("status" in payload) {
        const userId = user.id;
        after(async () => {
          try {
            await WatchlistService.syncItemById(id);
            revalidateTag(`watchlist-${userId}`, "max");
            revalidateTag(`dashboard-body-${userId}`, "max");
          } catch (err) {
            console.error("Failed to sync watchlist item metadata on update:", err);
          }
        });
      }
    }

    updateTag(`watchlist-${user.id}`);
    updateTag(`dashboard-body-${user.id}`);

    return { success: true };
  } catch (err) {
    return { success: false, error: getErrorMessage(err) };
  }
}
