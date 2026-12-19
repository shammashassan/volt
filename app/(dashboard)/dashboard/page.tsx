import { Suspense } from "react"
import type { Metadata } from "next"
import { cacheLife, cacheTag } from "next/cache"
import { requireAuth } from "@/lib/auth-utils"
import { getDb } from "@/lib/db"
import { getStats, getFavorites } from "@/lib/queries/dashboard"
import { getCategoriesWithCounts } from "@/lib/queries/categories"
import { getCachedReminders } from "@/lib/queries/reminders"
import { getCachedWatchlist } from "@/lib/queries/watchlist-cached"
import {
  getRecentlyViewed,
  getRecentlyAdded,
  getInboxCount,
  getRecentlyValuable,
  getRecommendedResources,
  getSpotlightResource,
} from "@/lib/queries/resources"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardHeaderSkeleton } from "@/components/dashboard/dashboard-header-skeleton"
import { DashboardBodySkeleton } from "@/components/dashboard/dashboard-body-skeleton"
import { WorkspaceBento } from "@/components/dashboard/workspace-bento"

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Workspace overview, recently added resources, and knowledge activity.",
}

async function getUnreadNotificationsCount(userId: string) {
  const db = await getDb()
  return db.collection("notifications").countDocuments({
    userId,
    readAt: { $exists: false },
    dismissedAt: { $exists: false },
    deletedAt: { $exists: false },
  })
}

/**
 * Per-session App Shell header: depends only on `requireAuth()` (private-cached session),
 * so it resolves immediately without waiting on dashboard data queries.
 */
async function DashboardHeaderSection() {
  const session = await requireAuth()
  return <DashboardHeader userName={session.user.name || "Developer"} />
}

async function WorkspaceDashboardBody({ userId }: { userId: string }) {
  "use cache"
  cacheLife("minutes")
  cacheTag(`dashboard-body-${userId}`)

  const [
    stats,
    favorites,
    recentlyViewed,
    recentlyAdded,
    categories,
    inboxCount,
    recentlyValuable,
    recommended,
    spotlight,
    unreadNotifications,
    reminders,
    watchlist,
  ] = await Promise.all([
    getStats(userId),
    getFavorites(userId),
    getRecentlyViewed(userId, 6),
    getRecentlyAdded(userId, 10),
    getCategoriesWithCounts(userId),
    getInboxCount(userId),
    getRecentlyValuable(userId, 10),
    getRecommendedResources(userId, 3),
    getSpotlightResource(userId),
    getUnreadNotificationsCount(userId),
    getCachedReminders(userId),
    getCachedWatchlist(userId),
  ])

  const now = new Date()
  const remindersCount = reminders.filter((r) => r.status === "pending").length
  const releasesCount = watchlist.filter((item) => {
    if (item.type === "movie") {
      const releaseDate = item.metadata?.releaseDate
      return (
        item.status === "planned" &&
        Boolean(releaseDate) &&
        new Date(new Date(releaseDate as string).setUTCHours(23, 59, 59, 999)) > now
      )
    }
    if (item.type === "series" || item.type === "anime") {
      const nextEpisodeDate = item.metadata?.nextEpisodeDate
      return (
        item.status === "watching" &&
        Boolean(nextEpisodeDate) &&
        new Date(new Date(nextEpisodeDate as string).setUTCHours(23, 59, 59, 999)) > now
      )
    }
    return false
  }).length

  return (
    <WorkspaceBento
      resourcesCount={stats.resources}
      categoriesCount={stats.categories}
      favoritesCount={favorites.resources.length}
      recentlyViewed={recentlyViewed}
      recommended={recommended}
      recentlyValuable={recentlyValuable}
      inboxCount={inboxCount}
      favorites={favorites.resources}
      spotlight={spotlight}
      recentlyAdded={recentlyAdded}
      categories={categories}
      unreadNotifications={unreadNotifications}
      remindersCount={remindersCount}
      releasesCount={releasesCount}
      reminders={reminders}
      watchlist={watchlist}
    />
  )
}

async function DashboardBodySection() {
  const session = await requireAuth()
  return <WorkspaceDashboardBody userId={session.user.id} />
}

export default function DashboardPage() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-6 pb-2">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 select-none lg:px-6">
        <Suspense fallback={<DashboardHeaderSkeleton />}>
          <DashboardHeaderSection />
        </Suspense>

        <Suspense fallback={<DashboardBodySkeleton />}>
          <DashboardBodySection />
        </Suspense>
      </div>
    </div>
  )
}
