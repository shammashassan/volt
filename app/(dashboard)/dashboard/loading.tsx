import { DashboardHeaderSkeleton } from "@/components/dashboard/dashboard-header-skeleton"
import { DashboardBodySkeleton } from "@/components/dashboard/dashboard-body-skeleton"

export default function DashboardLoading() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-6 pb-2">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 select-none lg:px-6">
        <DashboardHeaderSkeleton />
        <DashboardBodySkeleton />
      </div>
    </div>
  )
}
