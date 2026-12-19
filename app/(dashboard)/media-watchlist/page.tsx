import { Suspense } from "react";
import { getCachedWatchlist } from "@/lib/queries/watchlist-cached";
import { requireAuth } from "@/lib/auth-utils";
import { MediaWatchlistClient } from "@/components/watchlist/media-watchlist-client";
import type { Metadata } from "next";
import MediaWatchlistLoading from "./loading";

export const metadata: Metadata = {
  title: "Media Watchlist",
  description: "Track movies, series, and anime in one place.",
};

async function MediaWatchlistDataSection() {
  const session = await requireAuth();
  const initialItems = await getCachedWatchlist(session.user.id);

  return <MediaWatchlistClient initialItems={initialItems} />;
}

export default function MediaWatchlistPage() {
  return (
    <Suspense fallback={<MediaWatchlistLoading />}>
      <MediaWatchlistDataSection />
    </Suspense>
  );
}
