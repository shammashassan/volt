import { Suspense } from "react";
import { getCachedNotifications } from "@/lib/queries/notifications";
import { NotificationsContent } from "@/components/notifications/notifications-view";
import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth-utils";
import NotificationsLoading from "./loading";

export const metadata: Metadata = {
  title: "Notifications",
  description: "View and manage your activities, reminders, and alerts.",
};

async function NotificationsDataSection() {
  const session = await requireAuth();
  const initialNotifications = await getCachedNotifications(session.user.id);
  return <NotificationsContent initialNotifications={initialNotifications} />;
}

export default function NotificationsPage() {
  return (
    <Suspense fallback={<NotificationsLoading />}>
      <NotificationsDataSection />
    </Suspense>
  );
}
