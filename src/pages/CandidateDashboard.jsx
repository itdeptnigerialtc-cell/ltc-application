import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CandidateSidebar from "../components/layout/CandidateSidebar";
import UserHeader from "../components/layout/UserHeader";
import useAuth from "../hooks/useAuth";
import { supabase } from "../lib/supabase";
import { buildCalendlyBookingUrl } from "../lib/calendlyBooking";

const STATUS_CONTENT = {
  submitted: {
    title: "Pending initial review",
    dot: "bg-amber-500",
    paragraphs: [
      "Your application is in our review queue. Our Admissions team will review your information before moving your application to the next stage.",
      "No further action is required unless the Admissions team contacts you.",
    ],
  },
  resubmitted: {
    title: "Pending re-review",
    dot: "bg-amber-500",
    paragraphs: [
      "Your updated application has been submitted for another review by Admissions.",
      "No further action is required unless the Admissions team requests more information.",
    ],
  },
  awaiting_interview: {
    title: "Awaiting interview",
    dot: "bg-green-600",
    paragraphs: [
      "You have passed the initial application review. The next stage is a one-on-one virtual interview with the Admissions team.",
      "Your booking link or scheduled interview details will appear below when Admissions shares them. An interview invitation is not an admission offer.",
    ],
  },
  changes_requested: {
    title: "Application updates requested",
    dot: "bg-amber-500",
    paragraphs: [
      "Admissions has requested changes to your application. Read the message and the requested sections below carefully.",
      "Use Update Application to correct the requested sections, review your answers, and resubmit. Your previous submission remains available for reference.",
    ],
  },
  rejected: {
    title: "Application declined",
    dot: "bg-slate-400",
    paragraphs: [
      "Thank you for your interest in the Light Training Centre. After reviewing your application, Admissions has decided not to progress it to the next stage.",
      "Please read the Admissions message below, if provided. Your submitted application remains available for your records.",
    ],
  },
};

const SECTION_LABELS = {
  personal_information: "Personal information",
  church_information: "Church membership & leadership",
  missionary_service: "Missionary service & languages",
  skills_interests: "Practical skills & service interests",
  personal_reflection: "Personal reflection & goals",
  education: "Education & computer proficiency",
  activity_interests: "Activity clubs",
  declarations: "Declarations & parent / guardian consent",
  program_readiness: "Program readiness & accommodations",
  video_presentation: "Video presentation",
};

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
    hour12: true,
  }).format(date);
}

const INTERVIEW_TYPES = {
  calendly: "Calendly",
  google_meet: "Google Meet",
  zoom: "Zoom",
};

function validInterviewUrl(type, value) {
  const patterns = {
    calendly:
      /^https:\/\/calendly\.com\/[A-Za-z0-9_-]+\/[A-Za-z0-9_/?=&.%+-]+$/,
    google_meet:
      /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}(\?[^\s#]*)?$/,
    zoom:
      /^https:\/\/([A-Za-z0-9-]+\.)?zoom\.us\/(j|my)\/[^\s#]+$/,
  };

  if (
    typeof value !== "string" ||
    !Object.hasOwn(patterns, type)
  ) {
    return false;
  }

  const raw = value.trim();

  if (
    !raw ||
    raw.length > 2048 ||
    /\s/.test(raw) ||
    !patterns[type].test(raw)
  ) {
    return false;
  }

  try {
    const url = new URL(raw);

    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      !url.hash
    );
  } catch {
    return false;
  }
}

function formatInterviewDate(value) {
  const date = new Date(value);

  if (!value || Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return (
    new Intl.DateTimeFormat("en-NG", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Africa/Lagos",
      hour12: true,
    }).format(date) + " WAT"
  );
}

async function readInterviewInvitation() {
  try {
    return await supabase.rpc(
      "get_my_interview_invitation"
    );
  } catch (error) {
    return { data: null, error };
  }
}

function getInterviewState(data) {
  const invitation = data?.invitation;

  const history = Array.isArray(data?.booking_history)
    ? data.booking_history
    : [];

  const scheduled = history.filter(
    (item) => item.booking_status === "scheduled"
  );

  const count = data?.scheduled_booking_count;

  if (
    !Number.isInteger(count) ||
    count < 0 ||
    count !== scheduled.length
  ) {
    return {
      kind: "invalid",
      title: "Interview details unavailable",
    };
  }

  if (data.booking_conflict || count > 1) {
    return {
      kind: "conflict",
      title: "Appointment confirmation needed",
    };
  }

  if (count === 1) {
    const booking = data.booking;
    const start = new Date(booking?.starts_at).getTime();
    const end = new Date(booking?.ends_at).getTime();

    if (
      !booking?.starts_at ||
      !booking?.ends_at ||
      booking.booking_status !== "scheduled" ||
      booking.id !== scheduled[0].id ||
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      end <= start
    ) {
      return {
        kind: "invalid",
        title: "Interview details unavailable",
      };
    }

    return {
      kind: "booked",
      title: "Interview scheduled",
      booking,
      previous: booking.invitation_id !== invitation?.id,
    };
  }

  if (invitation?.link_type === "calendly") {
    const latest = history
      .filter(
        (item) => item.invitation_id === invitation.id
      )
      .sort(
        (a, b) =>
          new Date(b.last_verified_at) -
          new Date(a.last_verified_at)
      )[0];

    if (latest?.booking_status === "rescheduled") {
      return {
        kind: "rescheduled",
        title: "Updated booking awaiting confirmation",
      };
    }

    if (latest?.booking_status === "canceled") {
      return {
        kind: "canceled",
        title: "Booking canceled",
      };
    }

    return {
      kind: "unbooked",
      title: "Awaiting booking",
    };
  }

  return invitation
    ? {
        kind: "direct",
        title: "Your interview details",
      }
    : {
        kind: "waiting",
        title: "Interview scheduling",
      };
}

function InterviewCard({ data, error, onRefresh }) {
  const invitation = data?.invitation;
  const state = getInterviewState(data);

  const unavailable =
    error ||
    !data ||
    data.eligible !== true ||
    state.kind === "invalid";

  const booking = state.booking;
  const direct = state.kind === "direct";

  const start =
    booking?.starts_at ||
    (direct ? invitation?.appointment_at : null);

  const duration = booking
    ? Math.round(
        (new Date(booking.ends_at) -
          new Date(booking.starts_at)) /
          60000
      )
    : invitation?.duration_minutes;

  const end =
    booking?.ends_at ||
    (
      start &&
      Number.isFinite(new Date(start).getTime()) &&
      Number.isFinite(duration)
        ? new Date(
            new Date(start).getTime() +
              duration * 60000
          ).toISOString()
        : null
    );

  const past =
    !!end && new Date(end).getTime() <= Date.now();

  let actionUrl = "";
  let actionLabel = "";

  if (!unavailable && !past) {
    if (
      booking &&
      !state.previous &&
      (
        validInterviewUrl(
          "google_meet",
          booking.meeting_url
        ) ||
        validInterviewUrl(
          "zoom",
          booking.meeting_url
        )
      )
    ) {
      actionUrl = booking.meeting_url.trim();
      actionLabel = "Join Interview";
    } else if (
      direct &&
      start &&
      !Number.isNaN(new Date(start).getTime()) &&
      Number.isInteger(duration) &&
      duration >= 5 &&
      duration <= 180 &&
      validInterviewUrl(
        invitation.link_type,
        invitation.invitation_url
      )
    ) {
      actionUrl = invitation.invitation_url.trim();
      actionLabel = "Join Interview";
    } else if (
      ["unbooked", "canceled"].includes(state.kind) &&
      validInterviewUrl(
        "calendly",
        invitation?.invitation_url
      )
    ) {
      actionUrl = buildCalendlyBookingUrl(invitation);

      actionLabel =
        state.kind === "canceled"
          ? "Book Another Interview"
          : "Book Your Interview";
    }
  }

  return (
    <section
      aria-labelledby="interview-details-title"
      className="mt-7 rounded-2xl border border-green-200 bg-green-50/50 p-5 sm:p-7"
    >
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-green-700">
        Virtual interview
      </p>

      <h2
        id="interview-details-title"
        className="mt-2 text-xl font-semibold text-green-900"
      >
        {unavailable
          ? "Interview details unavailable"
          : state.title}
      </h2>

      {unavailable ? (
        <p
          role="alert"
          className="mt-4 text-sm leading-7 text-slate-700"
        >
          We couldn’t load your interview details.
          Refresh to try again.
        </p>
      ) : (
        <>
          {state.kind === "waiting" && (
            <p className="mt-4 text-sm leading-7 text-slate-700">
              Your booking link or appointment details will
              appear here once Admissions shares them.
            </p>
          )}

          {state.kind === "conflict" && (
            <p
              role="alert"
              className="mt-4 text-sm leading-7 text-amber-900"
            >
              More than one appointment is recorded.
              Please contact Admissions to confirm which
              appointment to attend before making another
              booking.
            </p>
          )}

          {state.kind === "rescheduled" && (
            <p className="mt-4 text-sm leading-7 text-slate-700">
              Your previous appointment was rescheduled.
              The replacement appointment has not yet been
              confirmed in this portal. Refresh or contact
              Admissions if the new details remain unavailable.
            </p>
          )}

          {["unbooked", "canceled"].includes(state.kind) && (
            <p className="mt-4 text-sm leading-7 text-slate-700">
              {state.kind === "canceled"
                ? "Your appointment was canceled. You can choose another available day and time using the booking link below."
                : "Choose an available day and time using the Calendly booking link below."}
            </p>
          )}

          {(booking || direct) && (
            <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-medium text-slate-500">
                  Date and time
                </dt>

                <dd className="mt-1 leading-7 text-slate-800">
                  {formatInterviewDate(start)}
                </dd>
              </div>

              <div>
                <dt className="font-medium text-slate-500">
                  Duration
                </dt>

                <dd className="mt-1 text-slate-800">
                  {duration || "Not available"}
                  {duration ? " minutes" : ""}
                </dd>
              </div>

              <div>
                <dt className="font-medium text-slate-500">
                  Scheduling
                </dt>

                <dd className="mt-1 text-slate-800">
                  {booking
                    ? "Confirmed Calendly booking"
                    : INTERVIEW_TYPES[
                        invitation.link_type
                      ] || "Virtual interview"}
                </dd>
              </div>
            </dl>
          )}

          {state.previous && (
            <p
              role="alert"
              className="mt-4 text-sm leading-7 text-amber-900"
            >
              This booking belongs to an earlier invitation.
              Please confirm the current interview arrangements
              with Admissions before attending or booking again.
            </p>
          )}

          {past && (
            <p className="mt-4 text-sm leading-7 text-slate-700">
              This appointment time has passed. Admissions
              will provide an update on your application.
              Contact Admissions if you need another appointment.
            </p>
          )}

          {booking &&
            !state.previous &&
            !past &&
            !actionUrl && (
              <p className="mt-4 text-sm leading-7 text-slate-700">
                Your appointment is recorded, but a supported
                meeting link is not available here yet.
                Please check your booking confirmation or
                contact Admissions.
              </p>
            )}

          {direct && !past && !actionUrl && (
            <p
              role="alert"
              className="mt-4 text-sm leading-7 text-red-700"
            >
              The meeting link or appointment details are
              unavailable. Please contact Admissions.
            </p>
          )}

          {invitation?.candidate_message?.trim() && (
            <div className="mt-5 border-t border-green-200 pt-5">
              <h3 className="text-sm font-semibold text-green-900">
                Interview instructions
              </h3>

              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                {invitation.candidate_message}
              </p>
            </div>
          )}

          {actionUrl && (
            <a
              href={actionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 sm:w-auto"
            >
              {actionLabel}
              <span aria-hidden="true">↗</span>
            </a>
          )}

          {["unbooked", "canceled"].includes(state.kind) &&
            !actionUrl && (
              <p
                role="alert"
                className="mt-4 text-sm leading-7 text-red-700"
              >
                The booking link is unavailable.
                Please contact Admissions.
              </p>
            )}

          {["unbooked", "canceled"].includes(state.kind) && (
            <p className="mt-4 text-xs leading-6 text-slate-500">
              When booking, use the same email address as
              your LTC account. Already booked? Keep your
              Calendly confirmation and refresh below.
              If your appointment is missing, contact
              Admissions before booking again.
            </p>
          )}

          {(booking || direct) && (
            <p className="mt-4 text-xs leading-6 text-slate-500">
              All interview times shown here are in West
              Africa Time (Nigeria, UTC+1).
            </p>
          )}
        </>
      )}

      <button
        type="button"
        onClick={onRefresh}
        className="mt-5 rounded text-sm font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800"
      >
        Refresh interview details
      </button>

      <p className="mt-3 text-xs leading-6 text-slate-500">
        An interview invitation does not guarantee admission.
      </p>
    </section>
  );
}

export default function CandidateDashboard() {
  const { user } = useAuth();
  const userId = user?.id;

  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [interview, setInterview] = useState(null);
  const [interviewError, setInterviewError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const [
          account,
          savedDraft,
          receipt,
          invitationResult,
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select("id, full_name, avatar_url, role")
            .eq("id", userId)
            .single(),

          supabase
            .from("application_drafts")
            .select("current_step, updated_at")
            .eq("user_id", userId)
            .maybeSingle(),

          supabase.rpc(
            "get_my_application_review_status"
          ),

          readInterviewInvitation(),
        ]);

        for (const result of [
          account,
          savedDraft,
          receipt,
        ]) {
          if (result.error) throw result.error;
        }

        if (account.data.role !== "candidate") {
          throw new Error(
            "This dashboard is available to candidate accounts only."
          );
        }

        if (cancelled) return;

        setProfile(account.data);
        setDraft(savedDraft.data);
        setSubmission(receipt.data);

        setInterview(
          invitationResult.error
            ? null
            : invitationResult.data
        );

        setInterviewError(
          invitationResult.error
            ? "Unable to load interview details."
            : ""
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.message ||
              "Unable to load your application status."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (userId) loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [userId, retryCount]);

  if (
    loading ||
    (!error && profile?.id !== userId)
  ) {
    return (
      <div
        role="status"
        className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-600"
      >
        Loading your application status...
      </div>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-lg px-6 py-20">
        <h1 className="text-xl font-semibold text-green-900">
          We couldn’t load your dashboard
        </h1>

        <p
          role="alert"
          className="mt-3 text-sm text-red-700"
        >
          {error}
        </p>

        <button
          type="button"
          onClick={() =>
            setRetryCount((count) => count + 1)
          }
          className="mt-5 rounded-full bg-green-900 px-5 py-3 text-sm font-semibold text-white"
        >
          Try Again
        </button>
      </main>
    );
  }

  const content = submission
    ? STATUS_CONTENT[submission.status] || {
        title: "Application status updated",
        dot: "bg-slate-400",
        paragraphs: [
          "Your application has moved to another stage. Please check for updates from LTC Admissions.",
        ],
      }
    : null;

  const status =
    content?.title ||
    (draft ? "In Progress" : "Not Started");

  const correctionsRequested =
    submission?.status === "changes_requested";

  const canUpdate =
    correctionsRequested &&
    Number(submission?.form_version) === 2 &&
    !!submission?.review_id &&
    Array.isArray(submission?.requested_sections) &&
    submission.requested_sections.length > 0 &&
    submission.requested_sections.every(
      (key) =>
        Object.hasOwn(SECTION_LABELS, key) &&
        key !== "skills_interests"
    );

  const buttonText = canUpdate
    ? "Update Application"
    : submission
      ? "View Submitted Application"
      : draft
        ? "Continue Application"
        : "Get Started";

  const buttonPath = canUpdate
    ? "/candidate/application?mode=update"
    : submission
      ? "/candidate/application?view=submitted"
      : "/candidate/application";

  const requestedSections = Array.isArray(
    submission?.requested_sections
  )
    ? submission.requested_sections
    : [];

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-slate-800">
      <UserHeader profile={profile} />

      <div className="flex flex-1 flex-col lg:flex-row">
        <CandidateSidebar />

        <main className="min-w-0 flex-1 px-6 py-12 sm:px-10 lg:px-16 lg:py-20">
          <div className="mx-auto max-w-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    content?.dot ||
                    (
                      draft
                        ? "bg-green-600"
                        : "bg-slate-400"
                    )
                  }`}
                />

                Application Status
              </p>

              <button
                type="button"
                onClick={() =>
                  setRetryCount((count) => count + 1)
                }
                className="rounded px-2 py-1 text-xs font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800"
              >
                Refresh status
              </button>
            </div>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-green-900 sm:text-5xl">
              {status}
            </h1>

            {submission ? (
              <div className="mt-9 space-y-5 text-base leading-8 text-slate-600">
                {content.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            ) : (
              <div className="mt-9 space-y-5 text-base leading-8 text-slate-600">
                <p>
                  Welcome,{" "}
                  <span className="font-semibold text-slate-800">
                    {profile.full_name || "LTC Applicant"}
                  </span>
                  .
                </p>

                <p>
                  {draft
                    ? "Your application is saved as a draft and has not been submitted. Continue where you left off, review your answers and submit when you are ready."
                    : "Take the first step towards your next chapter at the Light Training Centre."}
                </p>

                {!draft && (
                  <p>
                    Click the button below to get started.
                  </p>
                )}
              </div>
            )}

            {submission?.status ===
              "awaiting_interview" && (
              <InterviewCard
                data={interview}
                error={interviewError}
                onRefresh={() =>
                  setRetryCount((count) => count + 1)
                }
              />
            )}

            {submission?.candidate_message?.trim() && (
              <section
                aria-labelledby="admissions-message-title"
                className="mt-7 rounded-2xl border border-green-200 bg-green-50/60 p-5 sm:p-6"
              >
                <h2
                  id="admissions-message-title"
                  className="text-base font-semibold text-green-900"
                >
                  Message from Admissions
                </h2>

                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                  {submission.candidate_message}
                </p>

                {submission.reviewed_at && (
                  <p className="mt-4 text-xs text-slate-500">
                    Recorded:{" "}
                    {formatDate(submission.reviewed_at)} WAT
                  </p>
                )}
              </section>
            )}

            {correctionsRequested &&
              requestedSections.length > 0 && (
                <section
                  aria-labelledby="requested-sections-title"
                  className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5"
                >
                  <h2
                    id="requested-sections-title"
                    className="text-sm font-semibold text-amber-900"
                  >
                    Sections requiring updates
                  </h2>

                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
                    {requestedSections.map((section) => (
                      <li key={section}>
                        {SECTION_LABELS[section] || section}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

            {submission ? (
              <dl className="mt-7 space-y-4 border-t border-slate-200 pt-6 text-sm">
                <div>
                  <dt className="text-slate-500">
                    Submitted (WAT)
                  </dt>

                  <dd className="mt-1 text-slate-700">
                    {formatDate(submission.submitted_at)}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-500">
                    Application reference
                  </dt>

                  <dd className="mt-1 break-all text-slate-700">
                    {submission.id}
                  </dd>
                </div>
              </dl>
            ) : (
              draft && (
                <p className="mt-5 text-sm text-slate-500">
                  Last saved:{" "}
                  {formatDate(draft.updated_at)} WAT
                </p>
              )
            )}

            <Link
              to={buttonPath}
              className="mt-10 inline-flex w-full items-center justify-center gap-3 rounded-full bg-green-900 px-7 py-4 text-sm font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-4 sm:w-auto sm:min-w-72"
            >
              {buttonText}
              <span aria-hidden="true">→</span>
            </Link>

            {canUpdate && (
              <Link
                to="/candidate/application?view=submitted"
                className="mt-5 block w-fit rounded text-sm font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800"
              >
                View Submitted Application
              </Link>
            )}

            {correctionsRequested && !canUpdate && (
              <p
                role="status"
                className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900"
              >
                Please contact Admissions for help reopening
                this application. Include your application
                reference and the requested changes.
              </p>
            )}

            <p className="mt-6 text-sm leading-7 text-slate-500">
              Submitting an application does not guarantee
              admission.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}



