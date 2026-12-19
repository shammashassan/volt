import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { cacheLife } from "next/cache"
import { connection } from "next/server"
import { auth } from "./auth"
import { cache } from "react"

/**
 * Private-cached session read for Server Component rendering (layouts/pages).
 * Uses `"use cache: private"` with `cacheLife({ stale: 300 })` to match Better Auth's
 * 5-minute cookieCache and enable instant Partial Prefetching App Shells.
 * NEVER use this in Server Actions or Route Handlers — use `getLiveSession()` there.
 */
async function readPrivateSession() {
  "use cache: private"
  cacheLife({ stale: 300 })

  try {
    return await auth.api.getSession({
      headers: await headers(),
    })
  } catch {
    return null
  }
}

/**
 * Cached session retriever for Server Components (layouts, pages, RSCs).
 * Deduplicates Better Auth session lookups within a request AND caches privately
 * per-session in browser memory for 5 minutes for instant App Shell prefetching.
 */
export const getPrivateSession = cache(async () => {
  return readPrivateSession()
})

/**
 * Alias kept for backward compatibility in Server Components.
 * Uses the private-cached session reader.
 */
export const getCachedSession = getPrivateSession

/**
 * Live, uncached session reader for Server Actions and Route Handlers.
 * Calls `connection()` so it always executes dynamically against fresh headers.
 */
export const getLiveSession = cache(async () => {
  await connection()
  return auth.api.getSession({
    headers: await headers(),
  })
})

/**
 * Returns the current authenticated session user (Server Actions / live mutations).
 * Throws an Error if unauthorized.
 */
export const getSessionUser = cache(async () => {
  const session = await getLiveSession()
  if (!session) {
    throw new Error("Unauthorized")
  }
  return session.user
})

/**
 * Ensures the session user exists (Server Actions / live mutations).
 * Throws an Error if unauthorized.
 */
export async function checkApprovedUser() {
  const session = await getLiveSession()
  if (!session) {
    throw new Error("Unauthorized")
  }
  return session.user
}

/**
 * Ensures the session user exists and has the 'admin' role (Server Actions / live mutations).
 * Throws an Error if not admin.
 */
export async function checkAdminUser() {
  const user = await checkApprovedUser()
  if (user.role !== "admin") {
    throw new Error("Forbidden: Admin access required")
  }
  return user
}

/**
 * Page & Layout Guard: Redirects unauthenticated visitors to /sign-in.
 */
export const requireAuth = cache(async () => {
  const session = await getPrivateSession()
  if (!session) redirect("/sign-in")
  return session
})

/**
 * Page & Layout Guard: Ensures user is authenticated.
 */
export async function requireApprovedUser() {
  return await requireAuth()
}

/**
 * Page & Layout Guard: Ensures user is admin, otherwise redirects to /dashboard.
 */
export async function requireAdmin() {
  const session = await requireAuth()
  if (session.user.role !== "admin") {
    redirect("/dashboard")
  }
  return session
}

/**
 * Formats unknown error objects into human-readable strings.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}
