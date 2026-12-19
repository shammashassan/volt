import { Suspense } from "react";
import { getCachedReminders } from "@/lib/queries/reminders";
import { RemindersContent } from "@/components/reminders/reminders-view";
import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth-utils";
import { getDb } from "@/lib/db";
import { ObjectId } from "mongodb";
import type { Reminder, ReminderAttachment } from "@/types/reminder";
import RemindersLoading from "./loading";

export const metadata: Metadata = {
  title: "Reminders",
  description: "Manage checklists, tasks, and today's dynamic event timeline.",
};

async function populateAttachments(reminders: Reminder[]) {
  const db = await getDb();

  const idMap: Record<string, Set<string>> = {
    note: new Set(),
    project: new Set(),
    person: new Set(),
    resource: new Set(),
    watchlist: new Set()
  };

  reminders.forEach(r => {
    if (r.attachments) {
      r.attachments.forEach((a: ReminderAttachment) => {
        if (idMap[a.type] && a.id) {
          idMap[a.type].add(a.id);
        }
      });
    }
  });

  const titlesMap: Record<string, Record<string, string>> = {
    note: {},
    project: {},
    person: {},
    resource: {},
    watchlist: {}
  };

  const toObjectIds = (set: Set<string>) =>
    Array.from(set).map(id => ObjectId.isValid(id) ? new ObjectId(id) : id);

  const noteIds = toObjectIds(idMap.note);
  const projectIds = toObjectIds(idMap.project);
  const personIds = toObjectIds(idMap.person);
  const resourceIds = toObjectIds(idMap.resource);
  const watchlistIds = toObjectIds(idMap.watchlist);

  await Promise.all([
    noteIds.length > 0
      ? db.collection('notes').find({ _id: { $in: noteIds as unknown as ObjectId[] } }, { projection: { title: 1 } }).toArray()
          .then(rows => rows.forEach(n => { titlesMap.note[n._id.toString()] = n.title; }))
      : Promise.resolve(),
    projectIds.length > 0
      ? db.collection('projects').find({ _id: { $in: projectIds as unknown as ObjectId[] } }, { projection: { name: 1, title: 1 } }).toArray()
          .then(rows => rows.forEach(p => { titlesMap.project[p._id.toString()] = p.name || p.title || 'Untitled Project'; }))
      : Promise.resolve(),
    personIds.length > 0
      ? db.collection('people').find({ _id: { $in: personIds as unknown as ObjectId[] } }, { projection: { name: 1 } }).toArray()
          .then(rows => rows.forEach(p => { titlesMap.person[p._id.toString()] = p.name || 'Unnamed Person'; }))
      : Promise.resolve(),
    resourceIds.length > 0
      ? db.collection('resources').find({ _id: { $in: resourceIds as unknown as ObjectId[] } }, { projection: { title: 1 } }).toArray()
          .then(rows => rows.forEach(r => { titlesMap.resource[r._id.toString()] = r.title; }))
      : Promise.resolve(),
    watchlistIds.length > 0
      ? db.collection('watchlist').find({ _id: { $in: watchlistIds as unknown as ObjectId[] } }, { projection: { 'metadata.title': 1 } }).toArray()
          .then(rows => rows.forEach(w => { titlesMap.watchlist[w._id.toString()] = w.metadata?.title || 'Untitled Watchlist Item'; }))
      : Promise.resolve(),
  ]);

  return reminders.map(r => {
    if (r.attachments) {
      r.attachments = r.attachments.map((a: ReminderAttachment) => ({
        ...a,
        title: titlesMap[a.type][a.id] || `Attached ${a.type}`
      }));
    } else {
      r.attachments = [];
    }
    return r;
  });
}

async function RemindersDataSection() {
  const session = await requireAuth();
  const userId = session.user.id;
  const db = await getDb();

  const [initialReminders, notes, projects] = await Promise.all([
    getCachedReminders(userId),
    db.collection("notes").find({ userId, deletedAt: { $exists: false } }).sort({ title: 1 }).toArray(),
    db.collection("projects").find({ userId, deletedAt: { $exists: false } }).sort({ name: 1 }).toArray(),
  ]);

  const populated = await populateAttachments(initialReminders);

  return (
    <RemindersContent
      initialReminders={JSON.parse(JSON.stringify(populated))}
      notes={JSON.parse(JSON.stringify(notes))}
      projects={JSON.parse(JSON.stringify(projects))}
    />
  );
}

export default function RemindersPage() {
  return (
    <Suspense fallback={<RemindersLoading />}>
      <RemindersDataSection />
    </Suspense>
  );
}
