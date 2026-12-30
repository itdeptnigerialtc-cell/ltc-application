
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import useAuth from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshNotifications = useCallback(async () => {
    if (!userId) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    try {
      setError("");

      const [listResult, countResult] = await Promise.all([
        supabase
          .from("notifications")
          .select(
            "id, type, title, body, target_url, metadata, created_at, read_at"
          )
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(50),

        supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .is("read_at", null),
      ]);

      if (listResult.error) throw listResult.error;
      if (countResult.error) throw countResult.error;

      setNotifications(listResult.data || []);
      setUnreadCount(countResult.count || 0);
    } catch (err) {
      setError(
        err?.message || "Unable to load your notifications."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Keep the installed app icon badge synchronized with unread notifications.
  useEffect(() => {
    if (!("setAppBadge" in navigator)) return;

    if (unreadCount > 0) {
      navigator.setAppBadge(unreadCount).catch((err) => {
        console.warn("Unable to update app badge:", err);
      });
    } else {
      navigator.clearAppBadge().catch((err) => {
        console.warn("Unable to clear app badge:", err);
      });
    }
  }, [unreadCount]);

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    refreshNotifications();

    const channel = supabase
      .channel(`notifications-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          refreshNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, refreshNotifications]);

  const markAsRead = useCallback(
    async (notificationId) => {
      if (!userId) return false;

      const { error: updateError } = await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("id", notificationId)
        .eq("user_id", userId)
        .is("read_at", null);

      if (updateError) {
        setError(updateError.message);
        return false;
      }

      await refreshNotifications();
      return true;
    },
    [userId, refreshNotifications]
  );

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      loading,
      error,
      refreshNotifications,
      markAsRead,
    }),
    [
      notifications,
      unreadCount,
      loading,
      error,
      refreshNotifications,
      markAsRead,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider."
    );
  }

  return context;
}
