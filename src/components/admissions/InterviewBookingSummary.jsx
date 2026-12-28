import { useEffect, useId, useState } from "react";
import { supabase } from "../../lib/supabase";

function formatTime(value) {
  const date = new Date(value);

  if (!value || Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return (
    new Intl.DateTimeFormat("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Lagos",
      hour12: true,
    }).format(date) + " WAT"
  );
}

function meetingLink(value) {
  if (typeof value !== "string") return "";

  const raw = value.trim();

  if (!raw || raw.length > 2048 || /\s/.test(raw)) {
    return "";
  }

  try {
    const url = new URL(raw);

    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      url.hash
    ) {
      return "";
    }

    const meet =
      url.hostname === "meet.google.com" &&
      /^\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(url.pathname);

    const zoom =
      /^([A-Za-z0-9-]+\.)?zoom\.us$/.test(url.hostname) &&
      /^\/(j|my)\/[^\s]+$/.test(url.pathname);

    return meet || zoom ? raw : "";
  } catch {
    return "";
  }
}

function summarize(data) {
  const history = data?.booking_history;
  const count = data?.scheduled_booking_count;

  if (
    !Array.isArray(history) ||
    !Number.isInteger(count) ||
    count < 0
  ) {
    throw new Error(
      "The booking details are incomplete. Refresh to try again."
    );
  }

  const scheduled = history.filter(
    (item) => item.booking_status === "scheduled"
  );

  if (count !== scheduled.length) {
    throw new Error(
      "The booking details have changed. Refresh to try again."
    );
  }

  if (data.booking_conflict || count > 1) {
    return {
      title: "Multiple appointments require review",
      kind: "conflict",
      history,
    };
  }

  if (count === 1) {
    const booking = data.booking;
    const start = new Date(booking?.starts_at).getTime();
    const end = new Date(booking?.ends_at).getTime();

    if (
      !booking?.starts_at ||
      !booking?.ends_at ||
      booking.id !== scheduled[0].id ||
      booking.booking_status !== "scheduled" ||
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      end <= start
    ) {
      throw new Error(
        "The confirmed appointment details are incomplete."
      );
    }

    return {
      title: "Interview scheduled",
      kind: "scheduled",
      history,
      booking,
      previous: booking.invitation_id !== data.invitation?.id,
    };
  }

  const latest = history
    .filter(
      (item) => item.invitation_id === data.invitation?.id
    )
    .sort(
      (a, b) =>
        new Date(b.last_verified_at) -
        new Date(a.last_verified_at)
    )[0];

  if (latest?.booking_status === "rescheduled") {
    return {
      title: "Replacement booking awaiting confirmation",
      kind: "rescheduled",
      history,
    };
  }

  if (latest?.booking_status === "canceled") {
    return {
      title: "Booking canceled",
      kind: "canceled",
      history,
    };
  }

  return {
    title:
      data.invitation?.link_type === "calendly"
        ? "Awaiting candidate booking"
        : "Calendly booking history",
    kind: "waiting",
    history,
  };
}

const STATUS_LABELS = {
  scheduled: "Scheduled",
  canceled: "Canceled",
  rescheduled: "Rescheduled",
};

export default function InterviewBookingSummary(props) {
  if (
    !props.submissionId ||
    !["ltc_admin", "super_admin"].includes(props.role)
  ) {
    return null;
  }

  return (
    <BookingDetails
      key={props.submissionId}
      {...props}
    />
  );
}

function BookingDetails({
  submissionId,
  role,
  refreshKey,
}) {
  const titleId = useId();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setResult(null);

    async function load() {
      try {
        const { data, error: requestError } =
          await supabase.rpc(
            "get_application_interview_details",
            {
              p_submission_id: submissionId,
            }
          );

        if (requestError) throw requestError;

        if (data?.submission_id !== submissionId) {
          throw new Error(
            "The interview details could not be matched to this application."
          );
        }

        const summary = summarize(data);

        if (active) {
          setResult({
            ...summary,
            invitation: data.invitation,
          });
        }
      } catch (err) {
        if (active) {
          setError(
            err?.message ||
              "Unable to load interview bookings."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [submissionId, role, refreshKey, retry]);

  // Direct meeting invitations are displayed by the parent form.
  if (
    !loading &&
    !error &&
    result?.invitation?.link_type !== "calendly" &&
    !result?.history.length
  ) {
    return null;
  }

  const booking = result?.booking;
  const link = meetingLink(booking?.meeting_url);

  const past =
    !!booking &&
    new Date(booking.ends_at).getTime() <= Date.now();

  return (
    <section
      aria-labelledby={titleId}
      className="mt-6 rounded-xl border border-green-200 bg-green-50/50 p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-green-700">
            Candidate booking
          </p>

          <h3
            id={titleId}
            className="mt-2 text-base font-semibold text-green-900"
          >
            {loading
              ? "Checking booking status..."
              : error
                ? "Booking details unavailable"
                : result?.title}
          </h3>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => setRetry((value) => value + 1)}
          className="rounded px-2 py-1 text-sm font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800 disabled:opacity-50"
        >
          Refresh booking status
        </button>
      </div>

      {loading ? (
        <p
          role="status"
          className="mt-3 text-sm text-slate-600"
        >
          Loading confirmed appointment details...
        </p>
      ) : error ? (
        <p
          role="alert"
          className="mt-3 text-sm leading-7 text-red-700"
        >
          {error}
        </p>
      ) : (
        <>
          {result.kind === "waiting" &&
            result.invitation?.link_type === "calendly" && (
              <p className="mt-3 text-sm leading-7 text-slate-700">
                The booking link has been shared. No confirmed
                Calendly appointment is recorded in this portal yet.
              </p>
            )}

          {result.kind === "conflict" && (
            <p
              role="alert"
              className="mt-3 text-sm leading-7 text-amber-900"
            >
              More than one appointment remains scheduled.
              Check the booking history and confirm the correct
              appointment with the candidate. Sharing a new
              invitation does not cancel an existing Calendly booking.
            </p>
          )}

          {result.kind === "rescheduled" && (
            <p className="mt-3 text-sm leading-7 text-slate-700">
              The previous appointment was rescheduled, but its
              replacement is not yet confirmed here. Check Calendly
              before sharing another invitation.
            </p>
          )}

          {result.kind === "canceled" && (
            <p className="mt-3 text-sm leading-7 text-slate-700">
              The candidate’s appointment was canceled.
              No active Calendly appointment is recorded for
              this application.
            </p>
          )}

          {booking && (
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Starts</dt>
                <dd className="mt-1 font-medium">
                  {formatTime(booking.starts_at)}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500">Ends</dt>
                <dd className="mt-1 font-medium">
                  {formatTime(booking.ends_at)}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500">
                  Last confirmed
                </dt>
                <dd className="mt-1">
                  {formatTime(booking.last_verified_at)}
                </dd>
              </div>
            </dl>
          )}

          {result.previous && (
            <p
              role="alert"
              className="mt-4 text-sm leading-7 text-amber-900"
            >
              This appointment belongs to an earlier invitation.
              Confirm the current arrangements before asking the
              candidate to book again.
            </p>
          )}

          {past && (
            <p className="mt-4 text-sm leading-7 text-slate-700">
              This appointment time has passed. Attendance and
              the interview outcome still need to be reviewed
              separately.
            </p>
          )}

          {booking && !past && !result.previous && (
            link ? (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block rounded text-sm font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800"
              >
                Open meeting link ↗
              </a>
            ) : (
              <p className="mt-4 text-sm leading-7 text-slate-700">
                A supported meeting link is not available here
                yet. Check the Calendly confirmation for the
                meeting location.
              </p>
            )
          )}

          {result.history.length > 0 && (
            <details className="mt-5 border-t border-green-200 pt-4">
              <summary className="cursor-pointer rounded text-sm font-semibold text-green-900 focus-visible:ring-2 focus-visible:ring-green-800">
                Booking history ({result.history.length})
              </summary>

              <ul className="mt-4 space-y-3">
                {result.history.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 text-sm"
                  >
                    <p className="font-semibold text-green-900">
                      {STATUS_LABELS[item.booking_status] ||
                        "Status unavailable"}
                    </p>

                    <p className="mt-2 text-slate-700">
                      {formatTime(item.starts_at)}
                      {" — "}
                      {formatTime(item.ends_at)}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Last confirmed:{" "}
                      {formatTime(item.last_verified_at)}
                    </p>

                    {item.invitation_id !==
                      result.invitation?.id && (
                      <p className="mt-2 text-xs text-amber-800">
                        Earlier invitation
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          )}

          <p className="mt-4 text-xs leading-6 text-slate-500">
            Booking an interview does not change the candidate’s
            admission decision.
          </p>
        </>
      )}
    </section>
  );
}