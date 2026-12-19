import { Suspense } from "react";
import { getProjectById } from "@/lib/queries/projects";
import { getResourcesByProjectId } from "@/lib/queries/resources";
import { getNotesByProjectId } from "@/lib/queries/notes";
import { ProjectContent } from "@/components/projects/project-content";
import { getPrivateSession, requireAuth } from "@/lib/auth-utils";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProjectDetailLoading from "./loading";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const [{ id }, session] = await Promise.all([params, getPrivateSession()]);
  if (!session) return { title: "Project" };
  const project = await getProjectById(id, session.user.id);
  if (!project) return { title: "Project" };
  return {
    title: project.name,
    description: project.description || `Connected resources, notes, and progress for ${project.name}`,
  };
}

async function ProjectDetailDataSection({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [{ id }, session] = await Promise.all([params, requireAuth()]);
  const userId = session.user.id;

  const [project, linkedResources, linkedNotes] = await Promise.all([
    getProjectById(id, userId),
    getResourcesByProjectId(id, userId),
    getNotesByProjectId(id, userId),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <ProjectContent
      project={project}
      resources={linkedResources}
      notes={linkedNotes}
    />
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<ProjectDetailLoading />}>
      <ProjectDetailDataSection params={params} />
    </Suspense>
  );
}
