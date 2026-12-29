import { useEffect, useId, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-green-800/15 disabled:bg-slate-100 read-only:bg-slate-50";

const buttonClass =
  "rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-green-900 disabled:opacity-50";

const emptyForm = () => ({
  attendance: "not_recorded",
  admissions_comments: "",
  admissions_final_remarks: "",
  admission_decision: "not_yet",
  candidate_message: "",
  super_admin_remarks: "",
});

export default function InterviewAssessmentPanel(props) {
  if (
    !props.submissionId ||
    !["ltc_admin", "super_admin"].includes(props.role)
  ) {
    return null;
  }

  return (
    <AssessmentEditor
      key={`${props.submissionId}:${props.role}`}
      {...props}
    />
  );
}

function AssessmentEditor({ submissionId, role }) {
  const id = useId();
  const mounted = useRef(false);
  const busy = useRef(false);

  const [record, setRecord] = useState(null);
  const [applicationStatus, setApplicationStatus] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const admissions = role === "ltc_admin";

  const finalDecision = ["yes", "no"].includes(
    record?.admission_decision
  );

  const expectedStatus =
    record?.admission_decision === "yes"
      ? "admitted_pending_endorsement"
      : record?.admission_decision === "no"
        ? "rejected"
        : "awaiting_interview";

  const canEdit =
    admissions && applicationStatus === expectedStatus;

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setLoadError("");

    async function load() {
      try {
        const [assessmentResult, applicationResult] =
          await Promise.all([
            supabase
              .from("application_interview_assessments")
              .select("*")
              .eq("submission_id", submissionId)
              .maybeSingle(),

            supabase
              .from("application_submissions")
              .select("id,status")
              .eq("id", submissionId)
              .single(),
          ]);

        if (assessmentResult.error) {
          throw assessmentResult.error;
        }

        if (applicationResult.error) {
          throw applicationResult.error;
        }

        if (!active) return;

        const data = assessmentResult.data;

        setRecord(data);
        setApplicationStatus(applicationResult.data.status);

        const next = emptyForm();

        for (const field of Object.keys(next)) {
          next[field] = data?.[field] ?? next[field];
        }

        setForm(next);
        setDirty(false);
        setError("");
        setMessage("");
      } catch (err) {
        if (active) {
          setLoadError(
            err?.message ||
              "Unable to load interview assessment."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [submissionId, refresh]);

  function change(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,

      ...(field === "attendance" && value !== "present"
        ? { admission_decision: "not_yet" }
        : {}),
    }));

    setDirty(true);
    setError("");
    setMessage("");
  }

  function reload() {
    if (busy.current) return;

    if (
      dirty &&
      !window.confirm(
        "Discard unsaved interview changes and refresh?"
      )
    ) {
      return;
    }

    setRefresh((value) => value + 1);
  }

  async function save(event) {
    event.preventDefault();

    if (
      busy.current ||
      loading ||
      loadError ||
      (admissions ? !canEdit : !record)
    ) {
      return;
    }

    setError("");
    setMessage("");

    if (
      admissions &&
      form.admission_decision !== "not_yet"
    ) {
      if (form.attendance !== "present") {
        setError(
          "Mark attendance Present before recording a decision."
        );
        return;
      }

      if (
        form.admissions_final_remarks.trim().length < 5
      ) {
        setError(
          "Enter final interview remarks of at least 5 characters."
        );
        return;
      }

      if (
        form.admission_decision === "no" &&
        form.candidate_message.trim().length < 5
      ) {
        setError(
          "Enter a candidate-facing message explaining the decision."
        );
        return;
      }

      if (
        !finalDecision &&
        !window.confirm(
          form.admission_decision === "yes"
            ? "Confirm Yes? This final decision admits the candidate pending endorsement. It cannot be reversed in this panel."
            : "Confirm No? This final decision declines the application. It cannot be reversed in this panel."
        )
      ) {
        return;
      }
    }

    busy.current = true;
    setSaving(true);

    try {
      const params = admissions
        ? {
            p_submission_id: submissionId,
            p_attendance: form.attendance,
            p_admissions_comments:
              form.admissions_comments,
            p_admissions_final_remarks:
              form.admissions_final_remarks,
            p_admission_decision:
              form.admission_decision,
            p_candidate_message:
              form.candidate_message,
            p_expected_updated_at:
              record?.updated_at || null,
          }
        : {
            p_submission_id: submissionId,
            p_remarks: form.super_admin_remarks,
            p_expected_updated_at: record.updated_at,
          };

      const { data, error: saveError } =
        await supabase.rpc(
          admissions
            ? "save_ltc_interview_assessment"
            : "save_super_admin_interview_remarks",
          params
        );

      if (saveError) {
        throw saveError;
      }

      if (
        data?.submission_id !== submissionId ||
        !data?.updated_at
      ) {
        throw new Error(
          "The save could not be confirmed. Refresh before trying again."
        );
      }

      if (!mounted.current) return;

      setRecord(data);

      const next = emptyForm();

      for (const field of Object.keys(next)) {
        next[field] = data[field] ?? next[field];
      }

      setForm(next);

      if (admissions) {
        setApplicationStatus(
          data.admission_decision === "yes"
            ? "admitted_pending_endorsement"
            : data.admission_decision === "no"
              ? "rejected"
              : "awaiting_interview"
        );
      }

      setDirty(false);

      setMessage(
        admissions
          ? "Interview assessment saved. Refresh the application page to update its status and lists. No email was sent."
          : "Review remarks saved. Admissions can view them after refreshing."
      );
    } catch (err) {
      if (mounted.current) {
        setError(
          err?.message ||
            "Unable to save. Your entries remain on this page."
        );
      }
    } finally {
      busy.current = false;

      if (mounted.current) {
        setSaving(false);
      }
    }
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="my-6 rounded-2xl border border-green-200 bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-green-700">
            Interview assessment
          </p>

          <h2
            id={`${id}-title`}
            className="mt-2 text-xl font-semibold text-green-900"
          >
            Attendance, decision and review
          </h2>

          <p className="mt-2 text-sm leading-7 text-slate-600">
            Calendly handles booking and confirmation emails.
            Record interview attendance and review here.
          </p>
        </div>

        <button
          type="button"
          onClick={reload}
          disabled={loading || saving}
          className={buttonClass}
        >
          Refresh assessment
        </button>
      </div>

      {loading ? (
        <p role="status" className="mt-5 text-sm">
          Loading assessment...
        </p>
      ) : loadError ? (
        <p
          role="alert"
          className="mt-5 text-sm text-red-700"
        >
          {loadError} Use Refresh assessment to retry.
        </p>
      ) : (
        <form
          onSubmit={save}
          aria-busy={saving}
          className="mt-6 space-y-6"
        >
          <fieldset
            disabled={saving}
            className="space-y-5"
          >
            <legend className="sr-only">
              Interview assessment details
            </legend>

            <div>
              <label
                htmlFor={`${id}-attendance`}
                className="text-sm font-semibold"
              >
                Interview attendance
              </label>

              <select
                id={`${id}-attendance`}
                value={form.attendance}
                disabled={!canEdit || finalDecision}
                onChange={(event) =>
                  change("attendance", event.target.value)
                }
                className={inputClass}
              >
                <option value="not_recorded">
                  Not yet recorded
                </option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
              </select>

              <p className="mt-2 text-xs leading-6 text-slate-500">
                Mark Present only when the candidate attends.
                This does not automatically admit the candidate.
              </p>
            </div>

            <div>
              <label
                htmlFor={`${id}-comments`}
                className="text-sm font-semibold"
              >
                Admissions interview comments — internal
              </label>

              <textarea
                id={`${id}-comments`}
                rows={5}
                maxLength={10000}
                readOnly={!canEdit}
                value={form.admissions_comments}
                onChange={(event) =>
                  change(
                    "admissions_comments",
                    event.target.value
                  )
                }
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor={`${id}-final`}
                className="text-sm font-semibold"
              >
                Admissions final remarks — internal
              </label>

              <textarea
                id={`${id}-final`}
                rows={4}
                maxLength={10000}
                readOnly={!canEdit}
                value={form.admissions_final_remarks}
                onChange={(event) =>
                  change(
                    "admissions_final_remarks",
                    event.target.value
                  )
                }
                className={inputClass}
              />
            </div>

            {(form.attendance === "present" ||
              finalDecision) && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                <label
                  htmlFor={`${id}-decision`}
                  className="text-sm font-semibold text-green-900"
                >
                  Admitted?
                </label>

                <select
                  id={`${id}-decision`}
                  disabled={!canEdit || finalDecision}
                  value={form.admission_decision}
                  onChange={(event) =>
                    change(
                      "admission_decision",
                      event.target.value
                    )
                  }
                  className={inputClass}
                >
                  <option value="not_yet">
                    Not yet — decision pending
                  </option>
                  <option value="yes">
                    Yes — admitted, endorsement pending
                  </option>
                  <option value="no">
                    No — application declined
                  </option>
                </select>

                <p className="mt-2 text-xs leading-6 text-slate-600">
                  Yes opens the endorsement stage.
                  Endorsement is still required. A saved
                  Yes or No decision is final in this panel.
                </p>
              </div>
            )}

            <div>
              <label
                htmlFor={`${id}-candidate`}
                className="text-sm font-semibold"
              >
                Message visible to the candidate
              </label>

              <textarea
                id={`${id}-candidate`}
                rows={4}
                maxLength={2000}
                readOnly={!canEdit}
                value={form.candidate_message}
                placeholder="Write only the message the candidate should see about their next step."
                onChange={(event) =>
                  change(
                    "candidate_message",
                    event.target.value
                  )
                }
                className={inputClass}
              />

              <p className="mt-2 text-xs leading-6 text-slate-500">
                Internal comments and super admin review
                remarks are not shared with candidates.
              </p>
            </div>

            <div className="border-t border-slate-200 pt-5">
              <label
                htmlFor={`${id}-super`}
                className="text-sm font-semibold"
              >
                Super admin review remarks — internal
              </label>

              <textarea
                id={`${id}-super`}
                rows={5}
                maxLength={10000}
                readOnly={admissions || !record}
                value={form.super_admin_remarks}
                onChange={(event) =>
                  change(
                    "super_admin_remarks",
                    event.target.value
                  )
                }
                className={inputClass}
              />

              <p className="mt-2 text-xs leading-6 text-slate-500">
                {admissions
                  ? "Super admin review remarks appear here after you refresh."
                  : record
                    ? "Your remarks are visible to Admissions. You cannot change attendance or the Admissions decision."
                    : "Admissions must save an interview assessment before you can add remarks."}
              </p>
            </div>

            {admissions && !canEdit && (
              <p
                role="status"
                className="text-sm text-amber-900"
              >
                This application is not currently available
                for interview assessment changes.
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <div role="status" aria-live="polite">
              {message && (
                <p className="rounded-xl bg-green-50 p-4 text-sm text-green-900">
                  {message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={
                saving ||
                !dirty ||
                (admissions ? !canEdit : !record)
              }
              className="rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : admissions
                  ? "Save Interview Assessment"
                  : "Save Review Remarks"}
            </button>
          </fieldset>
        </form>
      )}
    </section>
  );
}