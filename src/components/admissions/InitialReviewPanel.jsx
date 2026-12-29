import { useEffect, useId, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";

const SECTION_LABELS = {
  "personal_information": "Personal information",
  "church_information": "Church membership & leadership",
  "missionary_service": "Missionary service & languages",
  "personal_reflection": "Personal reflection & goals",
  "education": "Education, vocational interests & computer proficiency",
  "activity_interests": "Activity clubs",
  "program_readiness": "Program readiness & accommodations",
  "declarations": "Declarations & parent / guardian consent",
  "video_presentation": "Video presentation"
};
const SECTIONS = Object.keys(SECTION_LABELS);

const DECISIONS = {
  invite_to_interview: "Invite to Interview",
  request_updates: "Request Application Updates",
  decline: "Decline Application",
};

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-800";

const buttonClass =
  "rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 disabled:opacity-50";

export default function InitialReviewPanel({
  application,
  role,
  onReviewed,
}) {
  const id = useId();
  const dialogRef = useRef(null);
  const busyRef = useRef(false);

  const [decision, setDecision] = useState("");
  const [candidateMessage, setCandidateMessage] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [sections, setSections] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [recorded, setRecorded] = useState(false);

  const eligible = [
    "submitted",
    "resubmitted",
  ].includes(application.status);

  const requiresMessage = [
    "request_updates",
    "decline",
  ].includes(decision);

  useEffect(() => {
    if (!confirmOpen) return;

    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [confirmOpen]);

  function prepareDecision(event) {
    event.preventDefault();
    setError("");

    if (busyRef.current) return;

    if (!Object.hasOwn(DECISIONS, decision)) {
      setError("Choose a review decision.");
      return;
    }

    if (
      requiresMessage &&
      candidateMessage.trim().length < 10
    ) {
      setError(
        "Explain the decision to the candidate using at least 10 characters."
      );
      return;
    }

    if (
      decision === "request_updates" &&
      sections.length === 0
    ) {
      setError(
        "Select at least one section that needs updating."
      );
      return;
    }

    setConfirmOpen(true);
  }

  async function recordDecision() {
    if (
      busyRef.current ||
      role !== "ltc_admin" ||
      !eligible
    ) {
      return;
    }

    busyRef.current = true;
    setSaving(true);
    setError("");

    let receipt;

    try {
      const { data, error: reviewError } =
        await supabase.rpc(
          "record_initial_application_review",
          {
            p_submission_id: application.id,
            p_decision: decision,
            p_candidate_message: candidateMessage.trim(),
            p_internal_notes: internalNotes.trim(),
            p_requested_sections:
              decision === "request_updates" ? sections : [],
            p_expected_status: application.status,
            p_expected_answers: application.answers,
          }
        );

      if (reviewError) throw reviewError;

      if (!data?.review_id || !data?.status) {
        throw new Error(
          "The decision could not be confirmed. Refresh the application before trying again."
        );
      }

      receipt = data;
      setRecorded(true);
    } catch (err) {
      setError(
        err?.message ||
          "Unable to record the decision. Refresh before trying again."
      );
    } finally {
      setConfirmOpen(false);
      busyRef.current = false;
      setSaving(false);
    }

    if (receipt) {
      onReviewed?.(receipt);
    }
  }

  if (role !== "ltc_admin") return null;

  if (recorded || !eligible) {
    return (
      <p
        role="status"
        className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5 text-sm text-green-900"
      >
        {recorded
          ? "Review decision recorded successfully."
          : "This application is no longer awaiting an initial review decision."}
      </p>
    );
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="mt-6 rounded-2xl border border-green-200 bg-white p-5 sm:p-7"
    >
      <h2
        id={`${id}-title`}
        className="text-xl font-semibold text-green-900"
      >
        Initial Application Review
      </h2>

      <p className="mt-2 text-sm leading-7 text-slate-600">
        An interview invitation moves the candidate to
        interview scheduling. Admission is decided after
        the interview.
      </p>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <form
        onSubmit={prepareDecision}
        aria-busy={saving}
        className="mt-6 space-y-5"
      >
        <fieldset disabled={saving} className="space-y-5">
          <legend className="sr-only">
            Initial review decision
          </legend>

          <div>
            <label
              htmlFor={`${id}-decision`}
              className="text-sm font-semibold"
            >
              Review decision *
            </label>

            <select
              id={`${id}-decision`}
              required
              value={decision}
              onChange={(event) => {
                setDecision(event.target.value);
                setSections([]);
                setError("");
              }}
              className={inputClass}
            >
              <option value="">Choose a decision</option>

              {Object.entries(DECISIONS).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>

          {decision === "request_updates" && (
            <fieldset className="rounded-xl border border-slate-200 p-4">
              <legend className="px-1 text-sm font-semibold">
                Sections requiring updates *
              </legend>

              <div className="grid gap-3 sm:grid-cols-2">
                {SECTIONS.map((section) => (
                  <label
                    key={section}
                    className="flex items-start gap-2 text-sm leading-6 text-slate-700"
                  >
                    <input
                      type="checkbox"
                      value={section}
                      checked={sections.includes(section)}
                      onChange={(event) =>
                        setSections((current) =>
                          event.target.checked
                            ? [...current, section]
                            : current.filter(
                                (item) => item !== section
                              )
                        )
                      }
                      className="mt-1 h-4 w-4 accent-green-900"
                    />

                    {SECTION_LABELS[section]}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div>
            <label
              htmlFor={`${id}-message`}
              className="text-sm font-semibold"
            >
              Message for the candidate{" "}
              {requiresMessage ? "*" : "(optional)"}
            </label>

            <textarea
              id={`${id}-message`}
              rows={4}
              required={requiresMessage}
              minLength={requiresMessage ? 10 : undefined}
              maxLength={5000}
              value={candidateMessage}
              onChange={(event) =>
                setCandidateMessage(event.target.value)
              }
              aria-describedby={`${id}-message-hint`}
              className={inputClass}
            />

            <p
              id={`${id}-message-hint`}
              className="mt-2 text-xs leading-6 text-slate-500"
            >
              Use clear, respectful wording. For updates,
              explain exactly what needs correcting.
            </p>
          </div>

          <div>
            <label
              htmlFor={`${id}-notes`}
              className="text-sm font-semibold"
            >
              Internal review notes (optional)
            </label>

            <textarea
              id={`${id}-notes`}
              rows={4}
              maxLength={5000}
              value={internalNotes}
              onChange={(event) =>
                setInternalNotes(event.target.value)
              }
              aria-describedby={`${id}-notes-hint`}
              className={inputClass}
            />

            <p
              id={`${id}-notes-hint`}
              className="mt-2 text-xs text-slate-500"
            >
              Visible to Admissions and super admin only.
            </p>
          </div>

          <button
            type="submit"
            className="rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2"
          >
            Review Decision
          </button>
        </fieldset>
      </form>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-confirm`}
        onCancel={(event) => {
          if (busyRef.current) event.preventDefault();
        }}
        onClose={() => setConfirmOpen(false)}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-800 shadow-xl backdrop:bg-slate-950/60"
      >
        <h2
          id={`${id}-confirm`}
          className="text-xl font-semibold text-green-900"
        >
          Confirm review decision
        </h2>

        <p className="mt-4 text-sm leading-7">
          Candidate:{" "}
          <strong>
            {application.answers?.personal_information
              ?.full_name || "Candidate"}
          </strong>
        </p>

        <p className="mt-2 text-sm leading-7">
          Decision: <strong>{DECISIONS[decision]}</strong>
        </p>

        {decision === "request_updates" && (
          <p className="mt-3 text-sm leading-7">
            Sections:{" "}
            {sections
              .map(
                (section) =>
                  SECTION_LABELS[section]
              )
              .join(", ")}
          </p>
        )}

        <p className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm leading-7">
          {candidateMessage.trim() ||
            "No candidate message entered."}
        </p>

        <p className="mt-4 text-xs leading-6 text-slate-500">
          Confirming records this decision and changes the
          application status. No email is sent by this action.
        </p>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            autoFocus
            disabled={saving}
            onClick={() => setConfirmOpen(false)}
            className={buttonClass}
          >
            Go Back
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={recordDecision}
            className="rounded-full bg-green-900 px-5 py-3 text-sm font-semibold text-white focus-visible:ring-2 focus-visible:ring-green-800 disabled:opacity-50"
          >
            {saving ? "Recording..." : "Confirm Decision"}
          </button>
        </div>
      </dialog>
    </section>
  );
}