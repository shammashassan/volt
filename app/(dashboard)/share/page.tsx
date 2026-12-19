import { Suspense } from "react";
import { requireAuth } from "@/lib/auth-utils";
import { getCategories } from "@/lib/queries/categories";
import { fetchUrlMetadata } from "@/lib/services/metadata.service";
import { ShareClient } from "@/components/share/share-client";
import type { Metadata } from "next";
import ShareLoading from "./loading";

export const metadata: Metadata = {
  title: "Quick Share",
  description: "Share and save web links directly to your Volt workspace.",
};

interface SharePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function ShareDataSection({ searchParams }: SharePageProps) {
  const [session, resolvedParams] = await Promise.all([
    requireAuth(),
    searchParams,
  ]);

  const urlParam = typeof resolvedParams.url === "string" ? resolvedParams.url : "";
  const textParam = typeof resolvedParams.text === "string" ? resolvedParams.text : "";
  const titleParam = typeof resolvedParams.title === "string" ? resolvedParams.title : "";

  let extractedUrl = "";
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const matchUrl = urlParam.match(urlRegex) || textParam.match(urlRegex);
  if (matchUrl) {
    extractedUrl = matchUrl[0];
  } else if (urlParam && urlParam.startsWith("http")) {
    extractedUrl = urlParam;
  } else if (textParam && textParam.startsWith("http")) {
    extractedUrl = textParam;
  }

  const [initialMetadata, categories] = await Promise.all([
    extractedUrl && extractedUrl.includes(".")
      ? fetchUrlMetadata(extractedUrl).catch(() => null)
      : Promise.resolve(null),
    getCategories(session.user.id),
  ]);

  return (
    <div className="flex flex-1 items-center justify-center p-4 lg:p-6 min-h-[calc(100vh-var(--header-height)-4rem)]">
      <ShareClient
        categories={categories}
        initialUrl={extractedUrl}
        initialTitle={titleParam}
        initialMetadata={initialMetadata}
      />
    </div>
  );
}

export default function SharePage({ searchParams }: SharePageProps) {
  return (
    <Suspense fallback={<ShareLoading />}>
      <ShareDataSection searchParams={searchParams} />
    </Suspense>
  );
}
