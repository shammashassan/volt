import { Skeleton } from "@/components/ui/skeleton"

export function DashboardBodySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Row 0: Focus, My Day, Watchlist Upcoming */}
      <Skeleton className="h-49 lg:col-span-1" />
      <Skeleton className="h-49 lg:col-span-1" />
      <Skeleton className="h-49 lg:col-span-1" />

      {/* Row 1: Command Center & Quick Save */}
      <Skeleton className="h-28 lg:col-span-2" />
      <Skeleton className="h-28 lg:col-span-1" />

      {/* Row 2: Workspace Activity & Workspace Health */}
      <Skeleton className="h-64 lg:col-span-2" />
      <Skeleton className="h-64 lg:col-span-1" />

      {/* Row 3: Recently Added & Categories Summary */}
      <div className="flex flex-col gap-3 lg:col-span-2">
        <div className="flex items-center justify-between px-1">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-7 w-20" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Skeleton className="h-26" />
          <Skeleton className="h-26" />
          <Skeleton className="h-26" />
          <Skeleton className="h-26" />
        </div>
      </div>
      <Skeleton className="h-85 lg:col-span-1" />

      {/* Row 4: Most Used & Favorites */}
      <Skeleton className="h-68 lg:col-span-2" />
      <Skeleton className="h-68 lg:col-span-1" />
    </div>
  )
}
