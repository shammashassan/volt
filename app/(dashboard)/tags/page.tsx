import { Suspense } from "react";
import { getResources } from "@/lib/queries/resources";
import { getNotes } from "@/lib/queries/notes";
import { getPeople } from "@/lib/queries/people";
import { TagsContent } from "@/components/tags/tags-content";
import { requireAuth } from "@/lib/auth-utils";
import type { Metadata } from "next"
import TagsLoading from "./loading";

export const metadata: Metadata = {
  title: "Tags",
  description: "Browse resources, notes, and people grouped by shared taxonomy and keywords.",
}

async function TagsDataSection() {
  const session = await requireAuth();
  const userId = session.user.id;

  const [resources, notes, people] = await Promise.all([
    getResources(userId),
    getNotes(userId),
    getPeople(userId)
  ])

  return (
    <TagsContent
      resources={resources}
      notes={notes}
      people={people}
    />
  )
}

export default function TagsPage() {
  return (
    <Suspense fallback={<TagsLoading />}>
      <TagsDataSection />
    </Suspense>
  )
}
