import { Skeleton } from "@/components/ui/skeleton"

export function DashboardHeaderSkeleton() {
  return (
    <header className="flex flex-col gap-2 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-5 w-10" />
        </div>
        <Skeleton className="h-8 w-64 md:h-9 md:w-80" />
      </div>
      <Skeleton className="h-4 w-64" />
    </header>
  )
}
