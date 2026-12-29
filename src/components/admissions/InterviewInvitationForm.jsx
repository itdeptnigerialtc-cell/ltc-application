import { useEffect, useId, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import InterviewAssessmentPanel from "./InterviewAssessmentPanel";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-green-800 focus:ring-2 focus:ring-green-800/15 disabled:bg-slate-100";

const buttonClass =
  "rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 disabled:opacity-50";

const TYPES = {
  calendly: {
    label: "Calendly",
    placeholder: "https://calendly.com/your-name/interview",
  },
  google_meet: {
    label: "Google Meet",
    placeholder: "https://meet.google.com/abc-defg-hij",
  },
  zoom: {
    label: "Zoom",
    placeholder: "https://us02web.zoom.us/j/your-meeting-id",
  },
};

function linkIssue(type, value) {
  const patterns = {
    calendly:
      /^https:\/\/calendly\.com\/[A-Za-z0-9_-]+\/[A-Za-z0-9_/?=&.%+-]+$/,
    google_meet:
      /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}(\?[^\s#]*)?$/,
    zoom:
      /^https:\/\/([A-Za-z0-9-]+\.)?zoom\.us\/(j|my)\/[^\s#]+$/,
  };

  if (!Object.hasOwn(TYPES, type)) {
    return "Choose a link type.";
  }

  const raw = typeof value === "string" ? value.trim() : "";

  if (
    !raw ||
    raw.length > 2048 ||
    /\s/.test(raw) ||
    !patterns[type].test(raw)
  ) {
    return `Paste a valid HTTPS ${TYPES[type].label} link.`;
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
      return "Use the original HTTPS booking or meeting link.";
    }
  } catch {
    return "Enter a valid booking or meeting link.";
  }

  return "";
}

function toWatInput(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const part = (type) =>
    parts.find((item) => item.type === type)?.value;

  return (
    `${part("year")}-${part("month")}-${part("day")}` +
    `T${part("hour")}:${part("minute")}`
  );
}

function fromWatInput(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value || "")) {
    return null;
  }

  const date = new Date(`${value}:00+01:00`);

  if (
    Number.isNaN(date.getTime()) ||
    toWatInput(date) !== value
  ) {
    return null;
  }

  return date.toISOString();
}

function formatAppointment(value) {
  const date = new Date(value);

  if (!value || Number.isNaN(date.getTime())) {
    return "Not scheduled";
  }

  return (
    new Intl.DateTimeFormat("en-NG", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Africa/Lagos",
    }).format(date) + " WAT"
  );
}

export default function InterviewInvitationForm(props) {
  if (!props.application?.id) {
    return null;
  }

  return (
    <InvitationEditor
      key={props.application.id}
      {...props}
    />
  );
}

function InvitationEditor({ application, role, onSaved }) {
  const id = useId();
  const mountedRef = useRef(false);
  const busyRef = useRef(false);

  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);

  const [type, setType] = useState("");
  const [url, setUrl] = useState("");
  const [appointment, setAppointment] = useState("");
  const [duration, setDuration] = useState("30");
  const [candidateMessage, setCandidateMessage] = useState("");

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const staff = ["ltc_admin", "super_admin"].includes(role);

  const canShare =
    role === "ltc_admin" &&
    application.status === "awaiting_interview";

  const timedMeeting = ["google_meet", "zoom"].includes(type);

  const candidateName =
    application.answers?.personal_information?.full_name ||
    "this candidate";

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setLoadError("");

      try {
        const { data, error: requestError } = await supabase
          .from("application_interview_invitations")
          .select(
            "id, submission_id, link_type, invitation_url, appointment_at, duration_minutes, candidate_message, created_at"
          )
          .eq("submission_id", application.id)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (requestError) {
          throw requestError;
        }

        if (!active) return;

        setLatest(data);
        setType(data?.link_type || "");
        setUrl(data?.invitation_url || "");
        setAppointment(toWatInput(data?.appointment_at));
        setDuration(String(data?.duration_minutes || 30));
        setCandidateMessage(data?.candidate_message || "");

        setDirty(false);
        setError("");
        setMessage("");
      } catch (err) {
        if (active) {
          setLoadError(
            err?.message || "Unable to load interview details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (staff) {
      load();
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [application.id, application.status, staff, retry]);

  function changed() {
    setDirty(true);
    setError("");
    setMessage("");
  }

  function reload() {
    if (busyRef.current) return;

    if (
      dirty &&
      !window.confirm(
        "Discard unsaved invitation changes and reload the latest details?"
      )
    ) {
      return;
    }

    setRetry((value) => value + 1);
  }

  async function share(event) {
    event.preventDefault();

    if (
      busyRef.current ||
      !canShare ||
      loading ||
      loadError
    ) {
      return;
    }

    const issue = linkIssue(type, url);

    if (issue) {
      setError(issue);
      return;
    }

    const scheduledAt = timedMeeting
      ? fromWatInput(appointment)
      : null;

    const minutes = timedMeeting ? Number(duration) : null;

    if (
      timedMeeting &&
      (!scheduledAt ||
        new Date(scheduledAt).getTime() <= Date.now())
    ) {
      setError(
        "Choose a valid future interview date and time in WAT."
      );
      return;
    }

    if (
      timedMeeting &&
      (!Number.isInteger(minutes) ||
        minutes < 5 ||
        minutes > 180)
    ) {
      setError("Enter a duration between 5 and 180 minutes.");
      return;
    }

    if (candidateMessage.trim().length > 2000) {
      setError(
        "Keep the candidate message within 2,000 characters."
      );
      return;
    }

    busyRef.current = true;
    setSaving(true);
    setError("");
    setMessage("");

    let receipt;

    try {
      const { data, error: saveError } = await supabase.rpc(
        "save_ltc_interview_invitation",
        {
          p_submission_id: application.id,
          p_link_type: type,
          p_invitation_url: url.trim(),
          p_appointment_at: scheduledAt,
          p_duration_minutes: minutes,
          p_candidate_message: candidateMessage.trim(),
          p_expected_invitation_id: latest?.id || null,
        }
      );

      if (saveError) throw saveError;

      if (
        !data?.id ||
        data.submission_id !== application.id
      ) {
        throw new Error(
          "The invitation could not be confirmed. Reload the latest details before trying again."
        );
      }

      if (!mountedRef.current) return;

      receipt = data;

      setLatest(data);
      setType(data.link_type);
      setUrl(data.invitation_url);
      setDuration(String(data.duration_minutes || 30));
      setAppointment(toWatInput(data.appointment_at));
      setCandidateMessage(data.candidate_message || "");
      setDirty(false);

      setMessage(
        "Interview invitation shared successfully. No email has been sent."
      );
    } catch (err) {
      if (mountedRef.current) {
        setError(
          err?.message ||
            "Unable to share the invitation. Your entries remain on this page."
        );
      }
    } finally {
      busyRef.current = false;

      if (mountedRef.current) {
        setSaving(false);
      }
    }

    if (receipt && mountedRef.current && onSaved) {
      try {
        await onSaved(receipt);
      } catch {
        if (mountedRef.current) {
          setMessage(
            "The invitation was shared. Refresh the application to see the latest details."
          );
        }
      }
    }
  }

  if (!staff) return null;

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="mt-7 rounded-2xl border border-green-200 bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">
            Virtual interview
          </p>

          <h2
            id={`${id}-title`}
            className="mt-2 text-xl font-semibold text-green-900"
          >
            Interview invitation
          </h2>

          <p className="mt-2 text-sm leading-7 text-slate-600">
            For {candidateName}
          </p>
        </div>

        <button
          type="button"
          disabled={loading || saving}
          onClick={reload}
          className={buttonClass}
        >
          Refresh details
        </button>
      </div>

      {loading ? (
        <p
          role="status"
          className="mt-5 text-sm text-slate-500"
        >
          Loading interview details...
        </p>
      ) : loadError ? (
        <p
          role="alert"
          className="mt-5 rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-700"
        >
          {loadError} Use Refresh details to try again.
        </p>
      ) : (
        <>
          {latest?.link_type === "calendly" && (
            <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm leading-7 text-green-900">
              Candidates book through Calendly and receive
              its normal confirmation emails. Check Calendly
              for appointment details. Record attendance,
              interview comments and the admission decision
              in the assessment panel below.
            </p>
          )}

          {latest ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="text-sm font-semibold text-green-900">
                Latest shared invitation
              </h3>

              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">
                    Link type
                  </dt>

                  <dd className="mt-1 font-medium">
                    {TYPES[latest.link_type]?.label ||
                      latest.link_type}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-500">
                    Interview time
                  </dt>

                  <dd className="mt-1">
                    {latest.link_type === "calendly"
                      ? "Candidate chooses a slot using Calendly"
                      : formatAppointment(
                          latest.appointment_at
                        )}
                  </dd>
                </div>

                {latest.duration_minutes && (
                  <div>
                    <dt className="text-slate-500">
                      Duration
                    </dt>

                    <dd className="mt-1">
                      {latest.duration_minutes} minutes
                    </dd>
                  </div>
                )}

                {latest.candidate_message && (
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">
                      Message to candidate
                    </dt>

                    <dd className="mt-1 whitespace-pre-wrap break-words leading-7">
                      {latest.candidate_message}
                    </dd>
                  </div>
                )}
              </dl>

              {!linkIssue(
                latest.link_type,
                latest.invitation_url
              ) && (
                <a
                  href={latest.invitation_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block rounded text-sm font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800"
                >
                  Open {TYPES[latest.link_type]?.label} link ↗
                </a>
              )}
            </div>
          ) : (
            <p className="mt-5 text-sm leading-7 text-slate-500">
              No interview invitation has been shared yet.
            </p>
          )}

          {role === "super_admin" ? (
            <p className="mt-5 text-sm leading-7 text-slate-500">
              You can view interview details. Admissions
              manages interview invitations.
            </p>
          ) : !canShare ? (
            <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-7 text-amber-900">
              Interview invitations can be shared when the
              application status is Awaiting interview.
            </p>
          ) : (
            <form
              onSubmit={share}
              aria-busy={saving}
              className="mt-6 border-t border-slate-200 pt-6"
            >
              <fieldset
                disabled={saving}
                className="space-y-5"
              >
                <legend className="sr-only">
                  Prepare interview invitation
                </legend>

                <div>
                  <label
                    htmlFor={`${id}-type`}
                    className="text-sm font-semibold text-slate-700"
                  >
                    Link type{" "}
                    <span
                      aria-hidden="true"
                      className="text-red-600"
                    >
                      *
                    </span>
                  </label>

                  <select
                    id={`${id}-type`}
                    required
                    value={type}
                    onChange={(event) => {
                      setType(event.target.value);
                      setUrl("");

                      if (
                        event.target.value === "calendly"
                      ) {
                        setAppointment("");
                      }

                      changed();
                    }}
                    className={inputClass}
                  >
                    <option value="">
                      Choose a link type
                    </option>

                    {Object.entries(TYPES).map(
                      ([key, item]) => (
                        <option key={key} value={key}>
                          {item.label}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`${id}-url`}
                    className="text-sm font-semibold text-slate-700"
                  >
                    Booking / meeting link{" "}
                    <span
                      aria-hidden="true"
                      className="text-red-600"
                    >
                      *
                    </span>
                  </label>

                  <input
                    id={`${id}-url`}
                    type="url"
                    required
                    maxLength={2048}
                    value={url}
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder={
                      TYPES[type]?.placeholder ||
                      "Paste the HTTPS booking or meeting link"
                    }
                    onChange={(event) => {
                      setUrl(event.target.value);
                      changed();
                    }}
                    className={inputClass}
                  />
                </div>

                {type === "calendly" && (
                  <p className="rounded-xl bg-green-50 p-4 text-sm leading-7 text-green-900">
                    The candidate will choose a day and time
                    in Calendly and receive its confirmation
                    email. Appointment details are managed
                    in Calendly; attendance is recorded
                    separately below.
                  </p>
                )}

                {timedMeeting && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`${id}-time`}
                        className="text-sm font-semibold text-slate-700"
                      >
                        Interview date and time (WAT){" "}
                        <span
                          aria-hidden="true"
                          className="text-red-600"
                        >
                          *
                        </span>
                      </label>

                      <input
                        id={`${id}-time`}
                        type="datetime-local"
                        required
                        value={appointment}
                        min={toWatInput(new Date())}
                        aria-describedby={`${id}-timezone`}
                        onChange={(event) => {
                          setAppointment(
                            event.target.value
                          );
                          changed();
                        }}
                        className={inputClass}
                      />

                      <p
                        id={`${id}-timezone`}
                        className="mt-2 text-xs leading-6 text-slate-500"
                      >
                        Enter Nigeria time: West Africa
                        Time, UTC+1.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor={`${id}-duration`}
                        className="text-sm font-semibold text-slate-700"
                      >
                        Duration in minutes{" "}
                        <span
                          aria-hidden="true"
                          className="text-red-600"
                        >
                          *
                        </span>
                      </label>

                      <input
                        id={`${id}-duration`}
                        type="number"
                        required
                        min={5}
                        max={180}
                        step={1}
                        value={duration}
                        onChange={(event) => {
                          setDuration(
                            event.target.value
                          );
                          changed();
                        }}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor={`${id}-message`}
                    className="text-sm font-semibold text-slate-700"
                  >
                    Message to candidate (optional)
                  </label>

                  <textarea
                    id={`${id}-message`}
                    rows={4}
                    maxLength={2000}
                    value={candidateMessage}
                    placeholder="Add interview instructions or preparation details."
                    onChange={(event) => {
                      setCandidateMessage(
                        event.target.value
                      );
                      changed();
                    }}
                    className={inputClass}
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl bg-red-50 p-4 text-sm leading-7 text-red-700"
                  >
                    {error}
                  </p>
                )}

                <div role="status" aria-live="polite">
                  {message && (
                    <p className="rounded-xl bg-green-50 p-4 text-sm leading-7 text-green-900">
                      {message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs leading-6 text-slate-500">
                    {dirty
                      ? "You have unshared changes."
                      : latest
                        ? "The latest shared invitation is shown above."
                        : "Share when the interview details are ready."}
                  </p>

                  <button
                    type="submit"
                    disabled={
                      saving || !type || !url.trim()
                    }
                    className="rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:opacity-50"
                  >
                    {saving
                      ? "Sharing..."
                      : latest
                        ? "Share Updated Invitation"
                        : "Share Interview Invitation"}
                  </button>
                </div>
              </fieldset>

              <p className="mt-4 text-xs leading-6 text-slate-500">
                This shares the invitation through the
                applicant portal. No email is sent.
                Updating an invitation keeps the previous
                details in history.
              </p>
            </form>
          )}
        </>
      )}

      <InterviewAssessmentPanel
        submissionId={application.id}
        role={role}
      />
    </section>
  );
}