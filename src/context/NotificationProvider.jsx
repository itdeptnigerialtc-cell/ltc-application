import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import useAuth from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

const NotificationContext = createContext(null);
const PAGE_SIZE = 50;

const emptyState = (userId) => ({
  userId,
  notifications: [],
  unreadCount: 0,
  loading: Boolean(userId),
  loadingMore: false,
  hasMore: false,
  error: "",
});

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [state, setState] = useState(() => emptyState(userId));
  const account = useRef({ userId });
  const request = useRef(0);
  const moreBusy = useRef(false);

  useLayoutEffect(() => {
    const identity = { userId };
    account.current = identity;
    request.current++;
    moreBusy.current = false;

    return () => {
      if (account.current === identity) {
        account.current = { userId: null };
        request.current++;
      }
    };
  }, [userId]);

  const visible =
    state.userId === userId ? state : emptyState(userId);

  const refreshNotifications = useCallback(async () => {
    if (!userId || account.current.userId !== userId) return;

    const identity = account.current;
    const ticket = ++request.current;

    const current = () =>
      account.current === identity &&
      request.current === ticket;

    moreBusy.current = false;

    setState((previous) => ({
      ...(previous.userId === userId
        ? previous
        : emptyState(userId)),
      loading: true,
      loadingMore: false,
      error: "",
    }));

    try {
      const [list, count] = await Promise.all([
        supabase
          .from("notifications")
          .select(
            "id, type, title, body, target_url, metadata, created_at, read_at"
          )
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .limit(PAGE_SIZE),

        supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .is("read_at", null),
      ]);

      if (!current()) return;
      if (list.error) throw list.error;
      if (count.error) throw count.error;

      setState({
        userId,
        notifications: list.data || [],
        unreadCount: count.count || 0,
        loading: false,
        loadingMore: false,
        hasMore: (list.data || []).length === PAGE_SIZE,
        error: "",
      });
    } catch (error) {
      if (!current()) return;

      setState((previous) => ({
        ...previous,
        loading: false,
        error:
          error?.message ||
          "Unable to load your notifications.",
      }));
    }
  }, [userId]);

  const loadMore = useCallback(async () => {
    if (
      !userId ||
      account.current.userId !== userId ||
      state.userId !== userId ||
      state.loading ||
      !state.hasMore ||
      moreBusy.current
    ) {
      return;
    }

    const last = state.notifications.at(-1);
    if (!last) return;

    const identity = account.current;
    const ticket = ++request.current;

    const current = () =>
      account.current === identity &&
      request.current === ticket;

    moreBusy.current = true;

    setState((previous) => ({
      ...previous,
      loadingMore: true,
      error: "",
    }));

    try {
      const result = await supabase
        .from("notifications")
        .select(
          "id, type, title, body, target_url, metadata, created_at, read_at"
        )
        .eq("user_id", userId)
        .or(
          `created_at.lt.${last.created_at},and(created_at.eq.${last.created_at},id.lt.${last.id})`
        )
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(PAGE_SIZE);

      if (!current()) return;
      if (result.error) throw result.error;

      setState((previous) => {
        const known = new Set(
          previous.notifications.map((item) => item.id)
        );

        return {
          ...previous,
          notifications: [
            ...previous.notifications,
            ...(result.data || []).filter(
              (item) => !known.has(item.id)
            ),
          ],
          loadingMore: false,
          hasMore: (result.data || []).length === PAGE_SIZE,
        };
      });
    } catch (error) {
      if (current()) {
        setState((previous) => ({
          ...previous,
          loadingMore: false,
          error:
            error?.message ||
            "Unable to load older notifications.",
        }));
      }
    } finally {
      if (current()) moreBusy.current = false;
    }
  }, [userId, state]);

  useEffect(() => {
    if (!userId) {
      setState(emptyState(null));
      return;
    }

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
        refreshNotifications
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, refreshNotifications]);

  useEffect(() => {
    try {
      const result =
        visible.unreadCount > 0
          ? navigator.setAppBadge?.(visible.unreadCount)
          : navigator.clearAppBadge?.();

      Promise.resolve(result).catch(() => {});
    } catch {
      // Badge support must never block the application.
    }
  }, [visible.unreadCount]);

  const markAsRead = useCallback(
    async (notificationId) => {
      if (!userId || account.current.userId !== userId) {
        return false;
      }

      const identity = account.current;

      try {
        const result = await supabase
          .from("notifications")
          .update({ read_at: new Date().toISOString() })
          .eq("id", notificationId)
          .eq("user_id", userId)
          .is("read_at", null);

        if (account.current !== identity) return false;
        if (result.error) throw result.error;

        await refreshNotifications();
        return true;
      } catch (error) {
        if (account.current === identity) {
          setState((previous) => ({
            ...previous,
            error:
              error?.message ||
              "Unable to mark the notification as read.",
          }));
        }

        return false;
      }
    },
    [userId, refreshNotifications]
  );

  const value = useMemo(
    () => ({
      ...visible,
      refreshNotifications,
      markAsRead,
      loadMore,
    }),
    [visible, refreshNotifications, markAsRead, loadMore]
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
