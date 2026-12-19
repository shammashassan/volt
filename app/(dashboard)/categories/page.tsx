import { Suspense } from "react";
import { getCategories } from "@/lib/queries/categories";
import { getCollections } from "@/lib/queries/collections";
import { CategoriesContent } from "@/components/categories/categories-content";
import { requireAuth } from "@/lib/auth-utils";
import { Category, Collection } from "@/types"
import type { Metadata } from "next"
import CategoriesLoading from "./loading";

export const metadata: Metadata = {
  title: "Categories",
  description: "Organize and curate your resources into custom categories and collections.",
}

async function CategoriesDataSection() {
  const session = await requireAuth();
  const userId = session.user.id;
  const [categories, collections] = await Promise.all([
    getCategories(userId),
    getCollections(userId)
  ])

  return (
    <CategoriesContent
      initialCategories={categories as unknown as Category[]}
      initialCollections={collections as unknown as Collection[]}
    />
  )
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<CategoriesLoading />}>
      <CategoriesDataSection />
    </Suspense>
  )
}
