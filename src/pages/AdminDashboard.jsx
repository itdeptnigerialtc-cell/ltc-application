import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ApplicationReview from "../components/application/ApplicationReview";
import AdmissionsSidebar from "../components/layout/AdmissionsSidebar";
import InitialReviewPanel from "../components/admissions/InitialReviewPanel";
import InterviewInvitationForm from "../components/admissions/InterviewInvitationForm";
import logo from "../assets/images/ltc-logo.jpeg";
import { restoreAdditionalAnswers } from "../components/application/applicationQuestions";
import useAuth from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

const PAGE_SIZE = 10;

const SECTIONS = {
  applications: {
    title: "Applications",
    description:
      "Review submitted applications, request corrections, or invite candidates to interview.",
    statuses: [
      "submitted",
      "resubmitted",
      "changes_requested",
      "rejected",
    ],
    empty: "No applications in this list.",
    action: "View application",
  },
  interviews: {
    title: "Interviews",
    description:
      "Share Calendly invitations, record attendance and interview comments, and make admission decisions.",
    statuses: ["awaiting_interview"],
    empty:
      "No candidates are awaiting interview. Candidates appear here after Admissions selects Invite to interview.",
    action: "Open interview",
  },
  admitted: {
    title: "Admitted Candidates",
    description:
      "Candidates admitted after interview. Their endorsement stage is still pending.",
    statuses: ["admitted_pending_endorsement"],
    empty:
      "No candidates have been admitted pending endorsement yet.",
    action: "View candidate and interview review",
  },
};

const STATUS_LABELS = {
  submitted: "Pending initial review",
  resubmitted: "Resubmitted for review",
  awaiting_interview: "Awaiting interview",
  changes_requested: "Application updates requested",
  rejected: "Application declined",
  admitted_pending_endorsement: "Admitted — endorsement pending",
};

const buttonClass =
  "rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-green-900 hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
}

export default function AdminDashboard({
  section = "applications",
}) {
  const sectionKey = Object.hasOwn(SECTIONS, section)
    ? section
    : "applications";

  return (
    <AdmissionsQueue
      key={sectionKey}
      section={sectionKey}
    />
  );
}

function AdmissionsQueue({ section }) {
  const config = SECTIONS[section];
  const { user } = useAuth();
  const userId = user?.id;

  const navigate = useNavigate();
  const logoutRef = useRef(false);

  const [page, setPage] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [reviewNotice, setReviewNotice] = useState("");

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");
    setResult(null);
    setSelectedId(null);

    if (!userId) {
      return () => {
        cancelled = true;
      };
    }

    async function loadQueue() {
      try {
        const {
          data: profile,
          error: profileError,
        } = await supabase
          .from("profiles")
          .select("id, full_name, role")
          .eq("id", userId)
          .single();

        if (profileError) throw profileError;

        if (
          !["ltc_admin", "super_admin"].includes(profile.role)
        ) {
          throw new Error(
            "Your account does not have access to Admissions."
          );
        }

        const {
          data,
          error: queueError,
          count,
        } = await supabase
          .from("application_submissions")
          .select("id, status, submitted_at, answers", {
            count: "exact",
          })
          .in("status", config.statuses)
          .order("submitted_at", { ascending: false })
          .order("id", { ascending: false })
          .range(
            page * PAGE_SIZE,
            (page + 1) * PAGE_SIZE - 1
          );

        if (queueError) throw queueError;

        if (
          !cancelled &&
          page > 0 &&
          (!count || page * PAGE_SIZE >= count)
        ) {
          setPage(
            Math.max(
              0,
              Math.ceil((count || 0) / PAGE_SIZE) - 1
            )
          );
          return;
        }

        if (!cancelled) {
          setResult({
            userId,
            profile,
            rows: data || [],
            count: count || 0,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.message ||
              "Unable to load applications. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadQueue();

    return () => {
      cancelled = true;
    };
  }, [userId, page, refresh, config]);

  async function handleLogout() {
    if (logoutRef.current) return;

    logoutRef.current = true;
    setLoggingOut(true);
    setLogoutError("");

    try {
      const { error: signOutError } =
        await supabase.auth.signOut({
          scope: "local",
        });

      if (signOutError) throw signOutError;

      navigate("/signin", { replace: true });
    } catch (err) {
      setLogoutError(
        err?.message ||
          "Unable to log out. Please try again."
      );
    } finally {
      logoutRef.current = false;
      setLoggingOut(false);
    }
  }

  function handleReviewed(receipt) {
    setReviewNotice(
      receipt?.status === "awaiting_interview"
        ? "Candidate moved to Interviews. Open the Interviews tab to share the booking link and record attendance."
        : "Application review saved."
    );

    setRefresh((value) => value + 1);
  }

  const current =
    result?.userId === userId ? result : null;

  const rows = current?.rows || [];
  const total = current?.count || 0;
  const profile = current?.profile;
  const ready = !loading && !!current;

  const displayName =
    profile?.full_name?.trim() || "Admissions Staff";

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            to="/admin/dashboard"
            className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-4"
          >
            <img
              src={logo}
              alt=""
              className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
            />

            <span className="min-w-0 text-center">
              <span className="block text-sm font-bold leading-tight text-green-900 sm:text-base">
                Nigeria Light Training
                <span className="block">Centre</span>
              </span>

              <span className="mt-1 block text-xs text-slate-500">
                Admissions Portal
              </span>
            </span>
          </Link>

          <div className="ml-auto flex items-center gap-3 sm:gap-4">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-900"
            >
              {initials}
            </span>

            <span className="min-w-0">
              <span
                title={displayName}
                className="block max-w-32 truncate text-sm font-semibold text-slate-800 sm:max-w-52"
              >
                {displayName}
              </span>

              <span className="mt-1 block text-xs text-slate-500">
                {profile
                  ? profile.role === "super_admin"
                    ? "Super Admin"
                    : "Admissions Staff"
                  : "Loading account..."}
              </span>
            </span>

            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className={buttonClass}
            >
              {loggingOut ? "Logging out..." : "Log Out"}
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100dvh-88px)] flex-col lg:flex-row">
        <AdmissionsSidebar />

        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
                Admissions department
              </p>

              <h1 className="mt-3 font-serif text-3xl font-bold text-green-900 sm:text-4xl">
                {config.title}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                {config.description} All times are shown in
                West Africa Time (WAT).
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                setRefresh((value) => value + 1)
              }
              className={buttonClass}
            >
              Refresh list
            </button>
          </div>

          {profile?.role === "super_admin" && (
            <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              Super admin oversight: applications, attendance
              and admission decisions are read-only. You can
              add review remarks in a candidate’s interview
              assessment.
            </p>
          )}

          {reviewNotice && (
            <div
              role="status"
              className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-900"
            >
              <p>{reviewNotice}</p>

              <Link
                to="/admin/interviews"
                className="mt-2 inline-block font-semibold underline"
              >
                Open Interviews →
              </Link>
            </div>
          )}

          {logoutError && (
            <p
              role="alert"
              className="mt-5 text-sm text-red-700"
            >
              {logoutError}
            </p>
          )}

          {loading && (
            <p
              role="status"
              className="mt-8 text-sm text-slate-600"
            >
              Loading {config.title.toLowerCase()}...
            </p>
          )}

          {error && (
            <div
              role="alert"
              className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5"
            >
              <p className="text-sm text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  setRefresh((value) => value + 1)
                }
                className={`${buttonClass} mt-4 bg-white`}
              >
                Try Again
              </button>
            </div>
          )}

          {ready && (
            <>
              <p
                role="status"
                className="mt-8 text-sm font-semibold text-slate-600"
              >
                {total} candidate{total === 1 ? "" : "s"}
                {total > 0 &&
                  ` · Showing ${
                    rows.length ? page * PAGE_SIZE + 1 : 0
                  }–${page * PAGE_SIZE + rows.length}`}
              </p>

              {rows.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                  {total === 0
                    ? config.empty
                    : "No candidates on this page. Use Previous to return."}
                </div>
              ) : (
                <ul className="mt-5 space-y-5">
                  {rows.map((application) => {
                    const answers =
                      application.answers || {};

                    const personal =
                      answers.personal_information || {};

                    const church =
                      answers.church_information || {};

                    const expanded =
                      selectedId === application.id;

                    return (
                      <li
                        key={application.id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                      >
                        <div className="p-5 sm:p-7">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="min-w-0">
                              <h2 className="break-words text-xl font-semibold text-green-900">
                                {personal.full_name ||
                                  "Name not provided"}
                              </h2>

                              <p className="mt-1 break-all text-sm text-slate-600">
                                {personal.email ||
                                  "Email not provided"}
                              </p>
                            </div>

                            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
                              {STATUS_LABELS[
                                application.status
                              ] || "Status unavailable"}
                            </span>
                          </div>

                          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
                            <div>
                              <dt className="text-xs text-slate-500">
                                Submitted (WAT)
                              </dt>
                              <dd className="mt-1 font-medium">
                                {formatDate(
                                  application.submitted_at
                                )}
                              </dd>
                            </div>

                            <div>
                              <dt className="text-xs text-slate-500">
                                Stake / District
                              </dt>
                              <dd className="mt-1 font-medium">
                                {church.area_name ||
                                  "Not provided"}
                              </dd>
                            </div>

                            <div>
                              <dt className="text-xs text-slate-500">
                                Ward / Branch
                              </dt>
                              <dd className="mt-1 font-medium">
                                {church.unit_name ||
                                  "Not provided"}
                              </dd>
                            </div>
                          </dl>

                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-controls={`application-${application.id}`}
                            onClick={() =>
                              setSelectedId(
                                expanded
                                  ? null
                                  : application.id
                              )
                            }
                            className={`${buttonClass} mt-5`}
                          >
                            {expanded
                              ? "Close application"
                              : config.action}
                          </button>
                        </div>

                        {expanded && (
                          <div
                            id={`application-${application.id}`}
                            className="border-t border-slate-200 bg-slate-50 p-4 sm:p-6"
                          >
                            <ApplicationReview
                              submissionId={application.id}
                              personal={personal}
                              church={church}
                              additional={restoreAdditionalAnswers(
                              answers
                              )}
                              states={[]}
                              areas={[]}
                              units={[]}
                              readOnly
                              allowPhotoPreview
                              allowDocumentPreview
                            />

                            {section === "applications" ? (
                              <InitialReviewPanel
                                key={application.id}
                                application={application}
                                role={profile.role}
                                onReviewed={handleReviewed}
                              />
                            ) : (
                              <InterviewInvitationForm
                                application={application}
                                role={profile.role}
                              />
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              <nav
                aria-label="Application pages"
                className="mt-7 flex flex-wrap items-center justify-between gap-3"
              >
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() =>
                    setPage((value) =>
                      Math.max(0, value - 1)
                    )
                  }
                  className={buttonClass}
                >
                  ← Previous
                </button>

                <span className="text-sm text-slate-500">
                  Page {page + 1} of{" "}
                  {Math.max(
                    1,
                    Math.ceil(total / PAGE_SIZE)
                  )}
                </span>

                <button
                  type="button"
                  disabled={
                    (page + 1) * PAGE_SIZE >= total
                  }
                  onClick={() =>
                    setPage((value) => value + 1)
                  }
                  className={buttonClass}
                >
                  Next →
                </button>
              </nav>
            </>
          )}
        </main>
      </div>
    </div>
  );
}