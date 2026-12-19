import { Suspense } from "react"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { getPrivateSession } from "@/lib/auth-utils"
import { getCategories } from "@/lib/queries/categories"
import { fetchUrlMetadata } from "@/lib/services/metadata.service"
import { QuickSaveContent } from "@/components/dashboard/quick-save-content"
import QuickSaveLoading from "./loading"

export const metadata: Metadata = {
  title: "Quick Save",
  description: "Capture and save resources, links, and notes to your Volt workspace.",
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

async function QuickSaveDataSection({ searchParams }: PageProps) {
  const [session, resolvedSearchParams] = await Promise.all([
    getPrivateSession(),
    searchParams,
  ])

  const url = typeof resolvedSearchParams.url === "string" ? resolvedSearchParams.url : ""
  const title = typeof resolvedSearchParams.title === "string" ? resolvedSearchParams.title : ""
  const embed = resolvedSearchParams.embed === "true"

  if (!session) {
    const callbackParams = new URLSearchParams()
    const targetUrl = `/quick-save?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}${embed ? "&embed=true" : ""}`
    callbackParams.set("callbackURL", targetUrl)
    redirect(`/sign-in?${callbackParams.toString()}`)
  }

  const userId = session.user.id
  const categories = await getCategories(userId)

  let initialMetadata = null
  if (url && url.includes(".")) {
    try {
      initialMetadata = await fetchUrlMetadata(url)
    } catch {
      // silent fallback
    }
  }

  if (embed) {
    return (
      <div className="w-full min-h-screen bg-background overflow-y-auto">
        <QuickSaveContent
          categories={categories}
          initialUrl={url}
          initialTitle={title}
          initialMetadata={initialMetadata}
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background/95 p-4 md:p-8">
      <div className="w-full max-w-[420px] rounded-2xl border border-border/80 bg-card/60 shadow-2xl backdrop-blur-xl transition-all duration-300">
        <QuickSaveContent
          categories={categories}
          initialUrl={url}
          initialTitle={title}
          initialMetadata={initialMetadata}
        />
      </div>
    </div>
  )
}

export default function QuickSavePage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={<QuickSaveLoading />}>
      <QuickSaveDataSection searchParams={searchParams} />
    </Suspense>
  )
}
