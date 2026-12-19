import { Suspense } from "react"
import { getGraphData } from "@/lib/queries/graph"
import { GraphView } from "@/components/dashboard/graph-view"
import { requireAuth } from "@/lib/auth-utils"
import { Network } from "lucide-react"
import type { Metadata } from "next"
import GraphLoading from "./loading"

export const metadata: Metadata = {
  title: "Knowledge Graph",
  description: "Visualize connection vectors and bidirectional links in your personal knowledge network.",
}

async function GraphDataSection() {
  const session = await requireAuth()
  const data = await getGraphData(session.user.id)

  return <GraphView data={data} />
}

export default function GraphPage() {
  return (
    <div className="flex flex-1 flex-col h-full overflow-hidden">
      <section className="px-4 pt-8 lg:px-6 shrink-0">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between max-w-7xl">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                <Network className="size-6" />
              </div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-black tracking-tight md:text-4xl bg-clip-text text-transparent bg-linear-to-r from-foreground to-foreground/60">
                  Knowledge Graph
                </h1>
              </div>
            </div>
            <p className="text-lg text-muted-foreground/80 max-w-2xl font-medium">
              Visualize connection vectors and bidirectional links in your personal knowledge operating system.
            </p>
          </div>
        </div>
      </section>

      <Suspense fallback={<GraphLoading />}>
        <GraphDataSection />
      </Suspense>
    </div>
  )
}
