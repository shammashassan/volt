import { Suspense } from "react";
import { getProjects } from "@/lib/queries/projects";
import { ProjectsContent } from "@/components/projects/projects-content";
import { requireAuth } from "@/lib/auth-utils";
import type { Metadata } from "next"
import ProjectsLoading from "./loading";

export const metadata: Metadata = {
  title: "Projects",
  description: "Track your active initiatives, linked resources, and project milestones.",
}

async function ProjectsDataSection() {
  const session = await requireAuth();
  const projects = await getProjects(session.user.id);

  return <ProjectsContent initialProjects={projects} />
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<ProjectsLoading />}>
      <ProjectsDataSection />
    </Suspense>
  )
}
