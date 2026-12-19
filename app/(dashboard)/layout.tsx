import { Suspense } from "react"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import {
  NotificationsHydrator,
  NotificationsProvider,
} from "@/components/notifications/notifications-provider"
import { getPrivateSession, requireAuth } from "@/lib/auth-utils"
import { getCategories } from "@/lib/queries/categories"
import { getCollections } from "@/lib/queries/collections"
import { getCachedNotifications } from "@/lib/queries/notifications"
import { NuqsAdapter } from "nuqs/adapters/next/app"

async function AuthGuard() {
  await requireAuth()
  return null
}

async function CachedSiteHeader() {
  const session = await getPrivateSession()
  const categories = session?.user?.id
    ? await getCategories(session.user.id)
    : []
  return <SiteHeader initialCategories={categories} />
}

async function CachedAppSidebar() {
  const session = await getPrivateSession()
  const userId = session?.user?.id
  const [categories, collections] = userId
    ? await Promise.all([getCategories(userId), getCollections(userId)])
    : [[], []]

  const initialUser = session?.user
    ? {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
        role: session.user.role ?? null,
      }
    : null

  return (
    <AppSidebar
      variant="inset"
      collapsible="icon"
      initialUser={initialUser}
      initialCategories={categories}
      initialCollections={collections}
    />
  )
}

async function NotificationsSeeder() {
  const session = await getPrivateSession()
  if (!session?.user?.id) return null
  const notifications = await getCachedNotifications(session.user.id)
  return <NotificationsHydrator notifications={notifications} />
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <NuqsAdapter>
      <NotificationsProvider>
        <Suspense fallback={null}>
          <AuthGuard />
        </Suspense>
        <Suspense fallback={null}>
          <NotificationsSeeder />
        </Suspense>
        <div className="[--header-height:calc(--spacing(14))] flex min-h-screen w-full">
          <SidebarProvider className="flex flex-col">
            <Suspense fallback={<SiteHeader initialCategories={[]} />}>
              <CachedSiteHeader />
            </Suspense>
            <div className="flex flex-1">
              <Suspense
                fallback={
                  <AppSidebar
                    variant="inset"
                    collapsible="icon"
                    initialCategories={[]}
                    initialCollections={[]}
                  />
                }
              >
                <CachedAppSidebar />
              </Suspense>
              <SidebarInset className="overflow-hidden">
                <div className="flex flex-1 flex-col pt-0">
                  {children}
                </div>
              </SidebarInset>
            </div>
            <SiteFooter />
          </SidebarProvider>
        </div>
      </NotificationsProvider>
    </NuqsAdapter>
  )
}
