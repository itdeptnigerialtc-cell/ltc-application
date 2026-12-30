
import { useEffect, useState } from "react";
import { useNotifications } from "../context/NotificationProvider";
import CandidateSidebar from "../components/layout/CandidateSidebar";
import UserHeader from "../components/layout/UserHeader";
import useAuth from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

function formatDate(date) {
  return new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  });
}

export default function CandidateNotifications() {
  const { user } = useAuth();
  const userId = user?.id;

  const {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    error: notificationsError,
    markAsRead,
    loadMore,
    hasMore,
    loadingMore,
    refreshNotifications,
  } = useNotifications();

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      if (!userId) {
        setProfileLoading(false);
        return;
      }

      setProfile(null);
      setProfileLoading(true);
      setProfileError("");

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, role")
        .eq("id", userId)
        .single();

      if (cancelled) return;

      if (error) {
        setProfileError(error.message);
      } else if (data.role !== "candidate") {
        setProfileError("This page is available to candidate accounts only.");
      } else {
        setProfile(data);
      }

      setProfileLoading(false);
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (profileLoading || !profile || profile.id !== userId) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 px-6 text-center text-sm text-slate-600">
        {profileError ? (
          <p role="alert" className="text-red-700">
            {profileError}
          </p>
        ) : (
          "Loading your notifications..."
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-slate-800">
      <UserHeader profile={profile} />

      <div className="flex flex-1 flex-col lg:flex-row">
        <CandidateSidebar />

        <main className="min-w-0 flex-1 bg-slate-50 px-5 py-8 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-4xl">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-green-800">
                  Applicant Portal
                </p>

                <button type="button" onClick={refreshNotifications} disabled={notificationsLoading}
                  className="mt-3 text-sm font-semibold text-green-800 underline">Refresh notifications</button>
                <h1 className="mt-2 text-3xl font-bold text-slate-900">
                  Notifications
                </h1>

                <p className="mt-2 text-sm text-slate-600">
                  Keep track of important updates about your application.
                </p>
              </div>

              <div className="rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
                <p className="text-xs font-medium text-slate-500">
                  Unread notifications
                </p>

                <p className="mt-1 text-2xl font-bold text-green-800">
                  {unreadCount}
                </p>
              </div>
            </div>

            {notificationsError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {notificationsError}
              </div>
            )}

            {notificationsLoading ? (
              <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-sm">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-2xl">
                  🔔
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  You're all caught up!
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  New application updates and interview notifications will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => {
                  const isUnread = !notification.read_at;

                  return (
                    <article
                      key={notification.id}
                      className={`rounded-2xl border bg-white p-5 shadow-sm ${
                        isUnread
                          ? "border-green-200"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                            isUnread ? "bg-green-600" : "bg-transparent"
                          }`}
                          aria-label={isUnread ? "Unread" : "Read"}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h2 className="font-bold text-slate-900">
                              {notification.title}
                            </h2>

                            <time className="text-xs text-slate-500">
                              {formatDate(notification.created_at)}
                            </time>
                          </div>

                          <p className="mt-2 text-sm leading-6 text-slate-600">
                            {notification.body}
                          </p>

                          {isUnread && (
                            <button
                              type="button"
                              onClick={() => markAsRead(notification.id)}
                              className="mt-4 text-sm font-semibold text-green-800 hover:text-green-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800"
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
                {hasMore && (
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="rounded-lg border border-green-800 px-4 py-2 text-sm font-semibold text-green-800 disabled:opacity-50"
                  >
                    {loadingMore
                      ? "Loading…"
                      : "Load older notifications"}
                  </button>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
