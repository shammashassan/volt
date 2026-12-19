import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { getCategories } from "@/lib/queries/categories";
import { getResources } from "@/lib/queries/resources";
import { getNotes } from "@/lib/queries/notes";
import { getProjects } from "@/lib/queries/projects";
import { getPeople } from "@/lib/queries/people";

export interface GraphNode {
  id: string;
  label: string;
  type: "category" | "resource" | "note" | "project" | "person";
  link?: string;
  val: number;
  description?: string;
}

export interface GraphLink {
  source: string;
  target: string;
  type: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export const getGraphData = cache(async (userId: string): Promise<GraphData> => {
  "use cache";
  cacheTag(
    `categories-${userId}`,
    `resources-${userId}`,
    `notes-${userId}`,
    `projects-${userId}`,
    `people-${userId}`
  );
  cacheLife("minutes");

  const [categories, resources, notes, projects, people] = await Promise.all([
    getCategories(userId),
    getResources(userId),
    getNotes(userId),
    getProjects(userId),
    getPeople(userId),
  ]);

  const nodes: GraphNode[] = [];
  const links: GraphLink[] = [];
  const nodeIds = new Set<string>();

  const addNode = (
    id: string,
    label: string,
    type: GraphNode["type"],
    link?: string,
    val = 1,
    description?: string
  ) => {
    if (!id || nodeIds.has(id)) return;
    nodeIds.add(id);
    nodes.push({ id, label, type, link, val, description });
  };

  const linkIds = new Set<string>();
  const addLink = (source: string, target: string, type: string) => {
    if (!source || !target || source === target) return;
    const key = `${source}-${target}`;
    const reverseKey = `${target}-${source}`;
    if (linkIds.has(key) || linkIds.has(reverseKey)) return;

    linkIds.add(key);
    links.push({ source, target, type });
  };

  categories.forEach((cat) => {
    const id = cat.slug || cat._id?.toString();
    if (id) {
      addNode(id, cat.name || "Untitled Category", "category", `/resources?category=${id}`, 3, cat.description);
    }
  });

  projects.forEach((proj) => {
    const id = proj.id || proj._id?.toString();
    if (id) {
      addNode(id, proj.name, "project", `/projects/${id}`, 4, proj.description);
    }
  });

  people.forEach((p) => {
    const id = p.id || p._id?.toString();
    if (id) {
      addNode(id, p.name, "person", `/people/${id}`, 2.5, p.notes);
    }
  });

  notes.forEach((note) => {
    const id = note.id || note._id?.toString();
    if (id) {
      const summary = note.content
        ? note.content.replace(/[#*`_[\]\-]/g, "").substring(0, 120) + (note.content.length > 120 ? "..." : "")
        : undefined;
      addNode(id, note.title, "note", `/notes?id=${id}`, 2, summary);

      if (Array.isArray(note.relatedProjects)) {
        note.relatedProjects.forEach((projId) => addLink(id, projId, "note-project"));
      }
      if (Array.isArray(note.relatedPeople)) {
        note.relatedPeople.forEach((personId) => addLink(id, personId, "note-person"));
      }
      if (Array.isArray(note.relatedResources)) {
        note.relatedResources.forEach((resId) => addLink(id, resId, "note-resource"));
      }
    }
  });

  resources.forEach((res) => {
    const id = res.id || res._id?.toString();
    if (id) {
      addNode(id, res.title, "resource", res.url, 1.5, res.description);

      if (res.categoryId) {
        addLink(id, res.categoryId, "resource-category");
      }
      if (Array.isArray(res.projectIds)) {
        res.projectIds.forEach((projId) => addLink(id, projId, "resource-project"));
      }
      if (Array.isArray(res.personIds)) {
        res.personIds.forEach((personId) => addLink(id, personId, "resource-person"));
      }
    }
  });

  const validLinks = links.filter((link) => nodeIds.has(link.source) && nodeIds.has(link.target));
  return { nodes, links: validLinks };
});
