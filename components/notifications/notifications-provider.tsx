"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { Notification } from "@/types/notification";
import {
  getNotificationsAction,
  markNotificationReadAction,
  markNotificationUnreadAction,
  markAllNotificationsReadAction,
  deleteNotificationAction,
  clearReadNotificationsAction,
  clearAllNotificationsAction,
} from "@/lib/actions/notifications";

interface NotificationsContextValue {
  notifications: Notification[];
  unreadCount: number;
  hasNotifications: boolean;
  isLoading: boolean;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAsUnread: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
  clearRead: () => Promise<void>;
  hydrateNotifications: (items: Notification[]) => void;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export const NOTIFICATIONS_REFRESH_EVENT = "volt:refresh-notifications";

/**
 * Dispatches an in-app event and cross-tab broadcast to trigger an immediate
 * notification fetch across all mounted components and other open tabs.
 */
export function refreshNotifications() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_REFRESH_EVENT));
    try {
      if ("BroadcastChannel" in window) {
        const channel = new BroadcastChannel("volt_notifications");
        channel.postMessage({ type: "REFRESH" });
        channel.close();
      }
    } catch {
      // Ignore broadcast errors in unsupported environments
    }
  }
}

export function NotificationsProvider({
  children,
  initialNotifications = [],
}: {
  children: React.ReactNode;
  initialNotifications?: Notification[];
}) {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [isLoading, setIsLoading] = useState(false);
  const seededRef = useRef(initialNotifications.length > 0);

  const hydrateNotifications = useCallback((items: Notification[]) => {
    seededRef.current = true;
    setNotifications(items);
  }, []);

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getNotificationsAction();
      if (res.success && res.data) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    // 1. Optimistic update in memory immediately (0ms latency)
    const now = new Date();
    setNotifications((prev) =>
      prev.map((n) =>
        (n._id as string) === id ? { ...n, readAt: n.readAt || now } : n
      )
    );

    // 2. Broadcast to other open browser tabs
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const channel = new BroadcastChannel("volt_notifications");
        channel.postMessage({ type: "MARK_READ", id, readAt: now.toISOString() });
        channel.close();
      }
    } catch {
      // Ignore broadcast errors
    }

    // 3. Persist to DB
    await markNotificationReadAction(id);
  }, []);

  const markAllAsRead = useCallback(async () => {
    // 1. Optimistic update in memory immediately
    const now = new Date();
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, readAt: n.readAt || now }))
    );

    // 2. Broadcast to other open browser tabs
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const channel = new BroadcastChannel("volt_notifications");
        channel.postMessage({ type: "MARK_ALL_READ", readAt: now.toISOString() });
        channel.close();
      }
    } catch {
      // Ignore broadcast errors
    }

    // 3. Persist to DB
    await markAllNotificationsReadAction();
  }, []);

  const markAsUnread = useCallback(async (id: string) => {
    // 1. Optimistic update in memory immediately
    setNotifications((prev) =>
      prev.map((n) =>
        (n._id as string) === id ? { ...n, readAt: undefined } : n
      )
    );

    // 2. Broadcast to other open browser tabs
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const channel = new BroadcastChannel("volt_notifications");
        channel.postMessage({ type: "MARK_UNREAD", id });
        channel.close();
      }
    } catch {
      // Ignore broadcast errors
    }

    // 3. Persist to DB
    await markNotificationUnreadAction(id);
  }, []);

  const deleteNotification = useCallback(async (id: string) => {
    // 1. Optimistic update in memory immediately
    setNotifications((prev) => prev.filter((n) => (n._id as string) !== id));

    // 2. Broadcast to other open browser tabs
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const channel = new BroadcastChannel("volt_notifications");
        channel.postMessage({ type: "DELETE", id });
        channel.close();
      }
    } catch {
      // Ignore broadcast errors
    }

    // 3. Persist to DB
    await deleteNotificationAction(id);
  }, []);

  const clearRead = useCallback(async () => {
    // 1. Optimistic update
    setNotifications((prev) => prev.filter((n) => !n.readAt));

    // 2. Broadcast to other tabs
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const channel = new BroadcastChannel("volt_notifications");
        channel.postMessage({ type: "CLEAR_READ" });
        channel.close();
      }
    } catch {
      // Ignore broadcast errors
    }

    // 3. Persist
    await clearReadNotificationsAction();
  }, []);

  const clearAll = useCallback(async () => {
    // 1. Optimistic update
    setNotifications([]);

    // 2. Broadcast to other tabs
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        const channel = new BroadcastChannel("volt_notifications");
        channel.postMessage({ type: "CLEAR_ALL" });
        channel.close();
      }
    } catch {
      // Ignore broadcast errors
    }

    // 3. Persist
    await clearAllNotificationsAction();
  }, []);

  useEffect(() => {
    let active = true;

    // Skip redundant mount Server Action POST when server already seeded notifications
    if (!seededRef.current) {
      fetchNotifications();
    }

    // 60-second polling loop for background events
    const interval = setInterval(() => {
      if (active) {
        fetchNotifications();
      }
    }, 60000);

    // Re-sync immediately when returning to tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchNotifications();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Listen for in-app refresh events
    const handleRefreshEvent = () => {
      fetchNotifications();
    };
    window.addEventListener(NOTIFICATIONS_REFRESH_EVENT, handleRefreshEvent);

    // Cross-tab broadcast channel receiver
    let broadcastChannel: BroadcastChannel | null = null;
    try {
      if ("BroadcastChannel" in window) {
        broadcastChannel = new BroadcastChannel("volt_notifications");
        broadcastChannel.onmessage = (event) => {
          if (
            event.data?.type === "REFRESH" ||
            event.data?.type === "MARK_ALL_READ" ||
            event.data?.type === "CLEAR_READ" ||
            event.data?.type === "CLEAR_ALL"
          ) {
            fetchNotifications();
          } else if (event.data?.type === "MARK_READ" && event.data.id) {
            const readDate = event.data.readAt ? new Date(event.data.readAt) : new Date();
            setNotifications((prev) =>
              prev.map((n) =>
                (n._id as string) === event.data.id
                  ? { ...n, readAt: n.readAt || readDate }
                  : n
              )
            );
          } else if (event.data?.type === "MARK_UNREAD" && event.data.id) {
            setNotifications((prev) =>
              prev.map((n) =>
                (n._id as string) === event.data.id
                  ? { ...n, readAt: undefined }
                  : n
              )
            );
          } else if (event.data?.type === "DELETE" && event.data.id) {
            setNotifications((prev) => prev.filter((n) => (n._id as string) !== event.data.id));
          }
        };
      }
    } catch {
      // Ignore broadcast channel errors
    }

    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener(NOTIFICATIONS_REFRESH_EVENT, handleRefreshEvent);
      if (broadcastChannel) {
        broadcastChannel.close();
      }
    };
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.readAt).length;
  const hasNotifications = notifications.length > 0;

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        hasNotifications,
        isLoading,
        fetchNotifications,
        markAsRead,
        markAsUnread,
        markAllAsRead,
        deleteNotification,
        clearAll,
        clearRead,
        hydrateNotifications,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationsProvider");
  }
  return context;
}

export function useOptionalNotifications() {
  return useContext(NotificationsContext);
}

/**
 * Client hydrator used by a server `<Suspense>` boundary to seed initial
 * notifications without firing a redundant mount-time Server Action POST.
 */
export function NotificationsHydrator({
  notifications,
}: {
  notifications: Notification[];
}) {
  const { hydrateNotifications } = useNotifications();
  const appliedRef = useRef(false);

  useEffect(() => {
    if (!appliedRef.current) {
      appliedRef.current = true;
      hydrateNotifications(notifications);
    }
  }, [notifications, hydrateNotifications]);

  return null;
}
