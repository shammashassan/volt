"use client"

import * as React from "react"
import { Project, Resource, Note, ProjectStatus } from "@/types"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Folder, FileText, Link as LinkIcon, Calendar, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ResourceCard } from "@/components/resources/resource-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia } from "@/components/ui/empty"

interface ProjectContentProps {
  project: Project
  resources: Resource[]
  notes: Note[]
}

const STATUS_CONFIG: Record<ProjectStatus, { label: string; variant: "secondary" | "outline" | "destructive" | "default" }> = {
  active: { label: "Active", variant: "default" },
  completed: { label: "Completed", variant: "secondary" },
  paused: { label: "Paused", variant: "outline" }
}

export function ProjectContent({ project, resources, notes }: ProjectContentProps) {
  const router = useRouter()
  const status = STATUS_CONFIG[project.status] || { label: "Active", variant: "default" as const }
  const [activeTab, setActiveTab] = React.useState("resources")

  return (
    <div className="flex flex-1 flex-col gap-6 pb-12">
      {/* Header section */}
      <section className="px-4 pt-8 lg:px-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 max-w-7xl">
          {/* Project details */}
          <div className="flex flex-col gap-3 w-full md:w-auto">
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 self-start"
              render={<Link href="/projects" />}
              nativeButton={false}
            >
              <ArrowLeft className="size-3.5" />
              Back to Projects
            </Button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Folder className="size-6" />
              </div>
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h1 className="text-3xl font-black tracking-tight md:text-4xl bg-clip-text text-transparent bg-linear-to-r from-foreground to-foreground/60 leading-tight">
                  {project.name}
                </h1>
                <Badge variant={status.variant} className="shrink-0">
                  {status.label}
                </Badge>
              </div>
            </div>

            {project.description && (
              <p className="text-lg text-muted-foreground/80 font-medium leading-relaxed max-w-2xl">
                {project.description}
              </p>
            )}
          </div>

          {/* Actions: Visit Live + Created Date */}
          <div className="flex items-center gap-2 self-end md:self-start mt-1 md:mt-0 shrink-0">
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <ExternalLink className="size-3.5" />
                Visit Live
              </a>
            )}
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card/40 border border-border/40 px-3 py-1.5 rounded-lg">
              <Calendar className="size-4" />
              <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content (Tabs) */}
      <section className="px-4 lg:px-6">
        <div className="max-w-7xl flex flex-col gap-6">
          {/* Mobile Select dropdown */}
          <div className="md:hidden w-full mb-4">
            <Select value={activeTab} onValueChange={(val) => { if (val) setActiveTab(val) }}>
              <SelectTrigger className="w-full h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="resources">Resources ({resources.length})</SelectItem>
                <SelectItem value="notes">Notes ({notes.length})</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="hidden md:grid w-full grid-cols-2 max-w-[400px] mb-4">
              <TabsTrigger value="resources">
                Resources
                <Badge variant="secondary">
                  {resources.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="notes">
                Notes
                <Badge variant="secondary">
                  {notes.length}
                </Badge>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="resources"><div className="border rounded-xl bg-card/40 backdrop-blur-sm overflow-hidden">
              {resources.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <LinkIcon />
                    </EmptyMedia>
                    <EmptyTitle>No associated resources</EmptyTitle>
                    <EmptyDescription>
                      Link resources from the resources library.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button render={<Link href="/resources" />} nativeButton={false} variant="outline" size="sm">
                      Browse Resources
                    </Button>
                  </EmptyContent>
                </Empty>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                  {resources.map((resource) => (
                    <ResourceCard key={resource.id || resource._id?.toString()} resource={resource} />
                  ))}
                </div>
              )}
            </div></TabsContent>

            <TabsContent value="notes"><div className="border rounded-xl bg-card/40 backdrop-blur-sm overflow-hidden">
              {notes.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <FileText />
                    </EmptyMedia>
                    <EmptyTitle>No associated notes</EmptyTitle>
                    <EmptyDescription>
                      Link notes from the notes workspace.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button render={<Link href="/notes" />} nativeButton={false} variant="outline" size="sm">
                      Go to Notes
                    </Button>
                  </EmptyContent>
                </Empty>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                  {notes.map((note) => (
                    <Card
                      key={note.id || note._id?.toString()}
                      size="sm" 
                      onClick={() => router.push(`/notes?noteId=${note.id || note._id?.toString()}`)}
                    >
                      <CardHeader>
                        <CardTitle>
                          {note.title || "Untitled Note"}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-muted-foreground/80 line-clamp-3 leading-relaxed">
                          {note.content}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div></TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  )
}