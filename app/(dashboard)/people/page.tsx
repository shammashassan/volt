import { Suspense } from "react";
import { getPeople } from "@/lib/queries/people";
import { PeopleContent } from "@/components/people/people-content";
import { requireAuth } from "@/lib/auth-utils";
import type { Metadata } from "next"
import PeopleLoading from "./loading";

export const metadata: Metadata = {
  title: "People",
  description: "Manage your professional directory, mentors, creators, and contacts.",
}

async function PeopleDataSection() {
  const session = await requireAuth();
  const people = await getPeople(session.user.id);

  return <PeopleContent initialPeople={people} />
}

export default function PeoplePage() {
  return (
    <Suspense fallback={<PeopleLoading />}>
      <PeopleDataSection />
    </Suspense>
  )
}
