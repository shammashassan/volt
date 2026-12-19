"use server";

import { getDb, serialize } from "../db";
import { getSessionUser, getErrorMessage } from "../auth-utils";
import type { Resource, Note, Project, Person, Category } from "@/types";
import { ObjectId } from "mongodb";

export async function searchAction(query: string) {
  try {
    const user = await getSessionUser();
    const db = await getDb();
    const userId = user.id;

    const mapId = <T>(arr: unknown[]): (T & { id: string })[] =>
      arr.map((item) => {
        const doc = item as { _id?: { toString(): string }; id?: string };
        return {
          ...(doc as T),
          id: doc._id?.toString() ?? doc.id ?? "",
        };
      });

    if (!query.trim()) {
      const [resources, notes, projects, people] = await Promise.all([
        db.collection("resources")
          .find({ userId }, { projection: { title: 1, url: 1, type: 1 } })
          .sort({ updatedAt: -1 })
          .limit(10)
          .toArray(),
        db.collection("notes")
          .find({ userId }, { projection: { title: 1 } })
          .sort({ updatedAt: -1 })
          .limit(10)
          .toArray(),
        db.collection("projects")
          .find({ userId }, { projection: { name: 1 } })
          .sort({ updatedAt: -1 })
          .limit(5)
          .toArray(),
        db.collection("people")
          .find({ userId }, { projection: { name: 1 } })
          .sort({ updatedAt: -1 })
          .limit(5)
          .toArray(),
      ]);

      return {
        success: true,
        data: serialize({
          resources: mapId<Resource>(resources),
          notes: mapId<Note>(notes),
          projects: mapId<Project>(projects),
          people: mapId<Person>(people),
          categories: [] as Category[],
        }),
      };
    }

    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(escapedQuery.trim(), "i");

    // Run search_index lookup and categories search in parallel
    const [searchResults, categories] = await Promise.all([
      db.collection("search_index")
        .find(
          {
            userId,
            $or: [{ title: searchRegex }, { description: searchRegex }],
            deletedAt: { $exists: false },
          },
          { projection: { entityId: 1, entityType: 1 } }
        )
        .limit(50)
        .toArray(),
      db.collection("categories")
        .find(
          {
            userId,
            $or: [{ name: searchRegex }, { title: searchRegex }],
          },
          { projection: { name: 1, slug: 1, icon: 1 } }
        )
        .limit(10)
        .toArray(),
    ]);

    const entityIdsByType: Record<string, ObjectId[]> = {
      resource: [],
      note: [],
      project: [],
      person: [],
    };

    for (const entry of searchResults) {
      if (entry.entityId && ObjectId.isValid(entry.entityId)) {
        const type = entry.entityType;
        if (entityIdsByType[type]) {
          entityIdsByType[type].push(new ObjectId(entry.entityId));
        }
      }
    }

    const [resources, notes, projects, people] = await Promise.all([
      entityIdsByType.resource.length > 0
        ? db.collection("resources")
            .find({ _id: { $in: entityIdsByType.resource } }, { projection: { title: 1, url: 1, type: 1 } })
            .toArray()
        : Promise.resolve([]),
      entityIdsByType.note.length > 0
        ? db.collection("notes")
            .find({ _id: { $in: entityIdsByType.note } }, { projection: { title: 1 } })
            .toArray()
        : Promise.resolve([]),
      entityIdsByType.project.length > 0
        ? db.collection("projects")
            .find({ _id: { $in: entityIdsByType.project } }, { projection: { name: 1 } })
            .toArray()
        : Promise.resolve([]),
      entityIdsByType.person.length > 0
        ? db.collection("people")
            .find({ _id: { $in: entityIdsByType.person } }, { projection: { name: 1 } })
            .toArray()
        : Promise.resolve([]),
    ]);

    return {
      success: true,
      data: serialize({
        resources: mapId<Resource>(resources),
        notes: mapId<Note>(notes),
        projects: mapId<Project>(projects),
        people: mapId<Person>(people),
        categories: mapId<Category>(categories),
      }),
    };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}
