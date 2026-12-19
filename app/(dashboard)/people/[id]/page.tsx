import { Suspense } from "react";
import { getPersonById } from "@/lib/queries/people";
import { getResourcesByPersonId } from "@/lib/queries/resources";
import { getNotesByPersonId } from "@/lib/queries/notes";
import { PersonContent } from "@/components/people/person-content";
import { getPrivateSession, requireAuth } from "@/lib/auth-utils";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PersonDetailLoading from "./loading";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const [{ id }, session] = await Promise.all([params, getPrivateSession()]);
  if (!session) return { title: "Person" };
  const person = await getPersonById(id, session.user.id);
  if (!person) return { title: "Person" };
  return {
    title: person.name,
    description: person.notes || `Profile and connected resources for ${person.name} (${person.type})`,
  };
}

async function PersonDetailDataSection({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [{ id }, session] = await Promise.all([params, requireAuth()]);
  const userId = session.user.id;

  const [person, linkedResources, linkedNotes] = await Promise.all([
    getPersonById(id, userId),
    getResourcesByPersonId(id, userId),
    getNotesByPersonId(id, userId),
  ]);

  if (!person) {
    notFound();
  }

  return (
    <PersonContent
      person={person}
      resources={linkedResources}
      notes={linkedNotes}
    />
  );
}

export default function PersonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<PersonDetailLoading />}>
      <PersonDetailDataSection params={params} />
    </Suspense>
  );
}
