"use client"

import { CommandCenterCard } from "./command-center-card"
import { StatsCard } from "./stats-card"
import { ActivityCard } from "./activity-card"
import { FavoritesListCard } from "./favorites-list-card"
import { CategoriesSummaryCard } from "./categories-summary-card"
import { MostUsedCard } from "./most-used-card"
import { QuickSaveCard } from "./quick-save-card"
import { RecentlyAddedCarousel } from "./recently-added-carousel"
import { InboxFocusCard } from "./inbox-focus-card"
import { MyDayCard } from "./my-day-card"
import { WatchlistUpcomingCard } from "./watchlist-upcoming-card"

import { Resource, Category } from "@/types"
import type { Reminder } from "@/types/reminder"
import type { WatchlistItem } from "@/types/watchlist"

interface CategoryWithCount extends Category {
    resourceCount?: number
}

interface WorkspaceBentoProps {
    resourcesCount: number
    categoriesCount: number
    favoritesCount: number
    recentlyViewed: Resource[]
    recommended: Resource[]
    recentlyValuable: Resource[]
    inboxCount: number
    favorites: Resource[]
    spotlight: Resource | null
    recentlyAdded: Resource[]
    categories: CategoryWithCount[]
    unreadNotifications: number
    remindersCount: number
    releasesCount: number
    reminders?: Reminder[]
    watchlist?: WatchlistItem[]
}

export function WorkspaceBento({
    resourcesCount,
    categoriesCount,
    favoritesCount,
    recentlyViewed,
    recommended,
    recentlyValuable,
    inboxCount,
    favorites,
    spotlight,
    recentlyAdded,
    categories,
    unreadNotifications,
    remindersCount,
    releasesCount,
    reminders,
    watchlist,
}: WorkspaceBentoProps) {
    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Row 0: Focus, My Day, Watchlist Upcoming */}
            <div className="order-1 h-49 lg:col-span-1 lg:order-0">
                <InboxFocusCard
                    remindersCount={remindersCount}
                    releasesCount={releasesCount}
                    unreadNotifications={unreadNotifications}
                    inboxCount={inboxCount}
                />
            </div>
            <div className="order-2 h-49 lg:col-span-1 lg:order-0">
                <MyDayCard initialReminders={reminders} />
            </div>
            <div className="order-3 h-49 lg:col-span-1 lg:order-0">
                <WatchlistUpcomingCard initialItems={watchlist} />
            </div>

            {/* Row 1: Command Center & Quick Save */}
            <div className="order-4 lg:col-span-2 lg:order-0">
                <CommandCenterCard />
            </div>
            <div className="order-5 lg:col-span-1 lg:order-0">
                <QuickSaveCard />
            </div>

            {/* Row 2: Workspace Activity & Workspace Health */}
            <div className="order-6 lg:col-span-2 lg:order-0">
                <ActivityCard
                    recentlyViewed={recentlyViewed}
                    recommended={recommended}
                    spotlight={spotlight}
                />
            </div>
            <div className="order-8 lg:col-span-1 lg:order-0">
                <StatsCard
                    resourcesCount={resourcesCount}
                    categoriesCount={categoriesCount}
                    favoritesCount={favoritesCount}
                    inboxCount={inboxCount}
                />
            </div>

            {/* Row 3: Recently Added carousel & Categories Summary */}
            <div className="order-7 lg:col-span-2 lg:order-0">
                <RecentlyAddedCarousel resources={recentlyAdded} />
            </div>
            <div className="order-9 flex h-85 flex-col lg:col-span-1 lg:order-0 lg:h-0 lg:min-h-full">
                <CategoriesSummaryCard categories={categories} />
            </div>

            {/* Row 4: Most Used Resources & Favorites */}
            <div className="order-10 lg:col-span-2 lg:order-0">
                <MostUsedCard resources={recentlyValuable} />
            </div>
            <div className="order-11 lg:col-span-1 lg:order-0">
                <FavoritesListCard resources={favorites} />
            </div>
        </div>
    )
}