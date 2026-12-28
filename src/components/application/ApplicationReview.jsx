import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { supabase } from "../../lib/supabase";
import VideoPreviewModal from "./VideoPreviewModal";
import CandidatePhoto from "./CandidatePhoto";

import {
  COMMITMENT_OPTIONS,
  COMPUTER_PROFICIENCY_OPTIONS,
  DOCUMENT_BUCKET,
  INTELLECTUAL_CLUB_OPTIONS,
  LEADER_CONTACT_AUTHORIZATION,
  PHYSICAL_CLUB_OPTIONS,
  REFLECTION_QUESTIONS,
  SKILL_AREAS,
  SKILL_RATINGS,
  STEP_TITLES,
  isUploadedDocument,
  isValidVideoUrl,
} from "./applicationQuestions";

const LEGACY_TITLES = [
  "Personal information",
  "Church membership & leadership",
  "Missionary service & languages",
  "Practical skills & service interests",
  "BYU-Pathway Worldwide",
  "Program readiness & accommodations",
  "Video presentation",
];

function human(value) {
  if (value === "yes") return "Yes";
  if (value === "no") return "No";
  if (value === "male") return "Male";
  if (value === "female") return "Female";

  if (
    typeof value === "number" &&
    Number.isFinite(value)
  ) {
    return String(value);
  }

  return typeof value === "string" &&
    value.trim()
    ? value
    : "Not provided";
}

function choiceLabel(value, options) {
  return (
    options.find(
      ([key]) => key === value
    )?.[1] || human(value)
  );
}

function selectionLabels(value, options) {
  if (
    !Array.isArray(value) ||
    !value.length
  ) {
    return "Not provided";
  }

  return [...new Set(value)]
    .map((key) => choiceLabel(key, options))
    .join("\n");
}

function hasRevisedAnswers(additional) {
  // An old motivation answer may have been copied into
  // personal_reflection. That alone must not change
  // the historical application layout.
  return (
    REFLECTION_QUESTIONS.some(
      ([key]) =>
        key !== "motivation" &&
        typeof additional.personal_reflection?.[
          key
        ] === "string" &&
        additional.personal_reflection[key].trim()
    ) ||
    (
      Array.isArray(
        additional.education
          ?.computer_proficiency
      ) &&
      additional.education.computer_proficiency
        .length > 0
    ) ||
    (
      Array.isArray(
        additional.activity_interests
          ?.physical_clubs
      ) &&
      additional.activity_interests
        .physical_clubs.length > 0
    ) ||
    (
      Array.isArray(
        additional.activity_interests
          ?.intellectual_clubs
      ) &&
      additional.activity_interests
        .intellectual_clubs.length > 0
    ) ||
    Boolean(
      additional.program_readiness
        ?.participation_commitment ||
        additional.declarations
          ?.information_accurate ||
        additional.missionary_service
          ?.mission_president_email ||
        additional.missionary_service
          ?.certificate_status
    )
  );
}

function buildReviewSections({
  personal,
  church,
  additional,
  states,
  areas,
  units,
  legacy,
}) {
  const mission =
    additional.missionary_service || {};

  const education =
    additional.education || {};

  const readiness =
    additional.program_readiness || {};

  const reflection =
    additional.personal_reflection || {};

  const interests =
    additional.activity_interests || {};

  const declarations =
    additional.declarations || {};

  const skills =
    additional.skills_interests || {};

  const state = states.find(
    (item) => item.code === church.state_code
  );

  const origin = states.find(
    (item) =>
      item.code === personal.state_of_origin
  );

  const area = areas.find(
    (item) => item.id === church.area_id
  );

  const unit = units.find(
    (item) => item.id === church.unit_id
  );

  const row = (
    label,
    value,
    wide = false
  ) => ({
    label,
    value,
    wide,
  });

  const documentRow = (
    label,
    file,
    kind
  ) => ({
    label,
    file,
    kind,
    type: "document",
    wide: true,
  });

  const missionRows = [
    row("Mission", mission.mission_name),

    row(
      "Mission President",
      mission.mission_president_name
    ),

    ...(!legacy
      ? [
          row(
            "Mission President’s email address",
            mission.mission_president_email
          ),
        ]
      : []),

    row("Start date", mission.start_date),
    row("End date", mission.end_date),
    row("Languages", mission.languages),

    ...(!legacy
      ? [
          mission.certificate_status ===
          "not_issued"
            ? row(
                "Certificate of Mission Service Completion",
                "My mission did not issue a certificate. Service verification is required.",
                true
              )
            : documentRow(
                "Certificate of Mission Service Completion",
                mission.certificate_document,
                "mission_certificate"
              ),
        ]
      : []),
  ];

  const readinessRows = legacy
    ? [
        row(
          "Motivation",
          readiness.motivation,
          true
        ),
        row(
          "Ready to move for the upcoming intake",
          human(
            readiness.willing_to_relocate
          )
        ),
      ]
    : [
        row(
          "Physical activity clubs",
          selectionLabels(
            interests.physical_clubs,
            PHYSICAL_CLUB_OPTIONS
          )
        ),

        row(
          "Intellectual activity clubs",
          selectionLabels(
            interests.intellectual_clubs,
            INTELLECTUAL_CLUB_OPTIONS
          )
        ),

        row(
          "Commitment to spiritual, instructional, and practical participation",
          choiceLabel(
            readiness.participation_commitment,
            COMMITMENT_OPTIONS
          )
        ),

        row(
          "Preparedness for a structured, disciplined program",
          /^[1-5]$/.test(
            String(
              readiness.preparedness_rating
            )
          )
            ? `${readiness.preparedness_rating} / 5`
            : "Not provided"
        ),

        row(
          "Available to live on campus full-time for three months",
          human(
            readiness.willing_to_relocate
          )
        ),
      ];

  readinessRows.push(
    row(
      "Accommodation needed",
      human(
        readiness.needs_accommodation
      )
    )
  );

  if (
    readiness.needs_accommodation === "yes"
  ) {
    readinessRows.push(
      row(
        "Accommodation / support requested",
        readiness.accommodation_details,
        true
      )
    );
  }

  if (!legacy) {
    readinessRows.push(
      row(
        "Information is accurate and complete",
        human(
          declarations.information_accurate
        )
      ),

      row(
        "Parent / guardian has approved the application",
        human(
          declarations.guardian_approval
        )
      ),

      documentRow(
        "Parent / guardian consent document",
        declarations.guardian_consent_document,
        "guardian_consent"
      ),

      row(
        LEADER_CONTACT_AUTHORIZATION,
        human(
          declarations.leader_contact_authorized
        ),
        true
      )
    );
  }

  return [
    [
      row(
        "Full name",
        personal.full_name
      ),
      row(
        "Gender",
        human(personal.gender)
      ),
      row(
        "Date of birth",
        personal.date_of_birth
      ),
      row(
        "Email",
        personal.email
      ),
      row(
        "WhatsApp",
        personal.whatsapp
      ),
      row(
        "Other phone contacts",
        personal.other_phones
      ),
      row(
        "State of origin",
        origin?.name ||
          personal.state_of_origin
      ),
    ],

    [
      row(
        "Church location state",
        church.state_name ||
          state?.name
      ),
      row(
        "Stake / District",
        church.area_name ||
          area?.name
      ),
      row(
        "Ward / Branch",
        church.unit_name ||
          unit?.name
      ),
      row(
        "Stake / District President",
        church.president_name
      ),
      row(
        "Stake / District President’s phone contacts",
        church.president_phone
      ),
      row(
        "Stake / District President’s email",
        church.president_email
      ),
      row(
        "Bishop / Branch President",
        church.local_leader_name
      ),
      row(
        "Bishop / Branch President’s phone contacts",
        church.local_leader_phone
      ),
      row(
        "Bishop / Branch President’s email",
        church.local_leader_email
      ),
    ],

    missionRows,

    legacy
      ? SKILL_AREAS.filter(
          ([key]) =>
            skills[key] &&
            skills[key] !== "not_selected"
        ).map(([key, label]) =>
          row(
            label,
            choiceLabel(
              skills[key],
              SKILL_RATINGS
            )
          )
        )
      : REFLECTION_QUESTIONS.map(
          ([key, label]) =>
            row(
              label,
              reflection[key],
              true
            )
        ),

    [
      row(
        "Current BYU-Pathway Worldwide student",
        human(
          education.current_student
        )
      ),

      row(
        "Planning to enroll in the coming block",
        education.current_student === "no"
          ? "N/A"
          : human(
              education.next_session
            )
      ),

      ...(!legacy
        ? [
            row(
              "Computer proficiency",
              selectionLabels(
                education.computer_proficiency,
                COMPUTER_PROFICIENCY_OPTIONS
              ),
              true
            ),
          ]
        : []),
    ],

    readinessRows,

    [
      {
        label: "Video presentation link",
        value:
          additional.video_presentation
            ?.video_url,
        type: "video",
        wide: true,
      },
    ],
  ];
}

function DocumentDownload({
  file,
  kind,
  label,
}) {
  const mountedRef = useRef(false);
  const busyRef = useRef(false);
  const urlRef = useRef(null);
  const timerRef = useRef(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      window.clearTimeout(
        timerRef.current
      );

      if (urlRef.current) {
        URL.revokeObjectURL(
          urlRef.current
        );
      }
    };
  }, []);

  async function download() {
    if (
      busyRef.current ||
      !isUploadedDocument(
        file,
        kind
      )
    ) {
      return;
    }

    busyRef.current = true;
    setLoading(true);
    setError("");

    try {
      const {
        data,
        error: downloadError,
      } = await supabase.storage
        .from(DOCUMENT_BUCKET)
        .download(file.path);

      if (downloadError) {
        throw downloadError;
      }

      if (!mountedRef.current) {
        return;
      }

      const url =
        URL.createObjectURL(data);

      urlRef.current = url;

      const link =
        document.createElement("a");

      link.href = url;
      link.download = file.file_name;

      document.body.appendChild(link);
      link.click();
      link.remove();

      timerRef.current =
        window.setTimeout(() => {
          URL.revokeObjectURL(url);

          if (
            urlRef.current === url
          ) {
            urlRef.current = null;
          }
        }, 1000);
    } catch (err) {
      if (mountedRef.current) {
        setError(
          err?.message ||
            "Unable to download this document. Please try again."
        );
      }
    } finally {
      busyRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }

  if (
    !isUploadedDocument(file, kind)
  ) {
    return <span>Not provided</span>;
  }

  return (
    <div className="space-y-2">
      <p className="break-words">
        {file.file_name}
      </p>

      <button
        type="button"
        disabled={loading}
        onClick={download}
        aria-label={`Download ${label}`}
        aria-busy={loading}
        className="rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm font-semibold text-green-900 hover:bg-green-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:opacity-60"
      >
        {loading
          ? "Preparing document..."
          : "Download document"}
      </button>

      {error && (
        <p
          role="alert"
          className="text-sm leading-6 text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function ApplicationReview({
  submissionId,
  personal = {},
  church = {},
  additional = {},
  states = [],
  areas = [],
  units = [],
  onEdit,
  onSubmit,
  busy = false,
  readOnly = false,
  applicationVersion,
}) {
  const sectionPrefix = useId();

  const submittingRef =
    useRef(false);

  const [
    confirmedSnapshot,
    setConfirmedSnapshot,
  ] = useState(null);

  const [
    submitError,
    setSubmitError,
  ] = useState("");

  const [
    sending,
    setSending,
  ] = useState(false);

  const snapshot = JSON.stringify({
    personal,
    church,
    additional,
  });

  // Editing an answer invalidates the previous declaration.
  const declared =
    confirmedSnapshot === snapshot;

  const working = busy || sending;

  const legacy =
    readOnly &&
    (
      applicationVersion === 1 ||
      (
        applicationVersion !== 2 &&
        !hasRevisedAnswers(additional)
      )
    );

  const titles = legacy
    ? LEGACY_TITLES
    : STEP_TITLES;

  const sections =
    buildReviewSections({
      personal,
      church,
      additional,
      states,
      areas,
      units,
      legacy,
    });

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !declared ||
      working ||
      submittingRef.current ||
      typeof onSubmit !== "function"
    ) {
      return;
    }

    submittingRef.current = true;
    setSending(true);
    setSubmitError("");

    try {
      await onSubmit();
    } catch (err) {
      setSubmitError(
        err?.message ||
          "Unable to submit your application. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setSending(false);
    }
  }

  return (
    <div className="space-y-5">
      {!readOnly && (
        <p className="rounded-2xl border border-green-200 bg-green-50 p-5 text-sm leading-7 text-green-900">
          Please check every section. You can
          edit your answers before submitting.
          After submission, your answers will
          be locked.
        </p>
      )}

      {legacy && (
        <p className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-600">
          This application was submitted using
          the earlier form. Its original
          questions and answers are shown
          below.
        </p>
      )}

      {sections.map((rows, index) => {
        const showPhoto =
          index === 0 &&
          Boolean(submissionId);

        const headingId =
          `${sectionPrefix}-section-${index}`;

        return (
          <section
            key={index}
            aria-labelledby={headingId}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <h2
                id={headingId}
                className="text-lg font-semibold text-green-900"
              >
                {index + 1}.{" "}
                {titles[index]}
              </h2>

              {!readOnly && (
                <button
                  type="button"
                  disabled={
                    working ||
                    typeof onEdit !==
                      "function"
                  }
                  onClick={() =>
                    onEdit(index + 1)
                  }
                  aria-label={`Edit ${titles[index]}`}
                  className="rounded px-2 py-1 text-sm font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800 disabled:opacity-50"
                >
                  Edit
                </button>
              )}
            </div>

            <div
              className={
                showPhoto
                  ? "grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_11rem]"
                  : ""
              }
            >
              <dl className="grid gap-5 sm:grid-cols-2">
                {rows.length ? (
                  rows.map((row) => (
                    <div
                      key={row.label}
                      className={`min-w-0 ${
                        row.wide
                          ? "sm:col-span-2"
                          : ""
                      }`}
                    >
                      <dt className="text-xs font-semibold leading-6 text-slate-500">
                        {row.label}
                      </dt>

                      <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-7 text-slate-800">
                        {row.type ===
                        "document" ? (
                          <DocumentDownload
                            key={
                              row.file?.path ||
                              row.kind
                            }
                            file={row.file}
                            kind={row.kind}
                            label={row.label}
                          />
                        ) : row.type ===
                            "video" &&
                          isValidVideoUrl(
                            row.value
                          ) ? (
                          <VideoPreviewModal
                            url={row.value.trim()}
                            title="Candidate video presentation"
                            buttonLabel="Preview video"
                          />
                        ) : (
                          human(row.value)
                        )}
                      </dd>
                    </div>
                  ))
                ) : (
                  <div>
                    <dt className="sr-only">
                      Skills
                    </dt>

                    <dd className="text-sm text-slate-500">
                      No skill areas selected.
                    </dd>
                  </div>
                )}
              </dl>

              {showPhoto && (
                <div className="order-first xl:order-none">
                  <CandidatePhoto
                    submissionId={
                      submissionId
                    }
                    name={
                      personal.full_name ||
                      "Candidate"
                    }
                  />
                </div>
              )}
            </div>
          </section>
        );
      })}

      {!readOnly && (
        <form
          onSubmit={handleSubmit}
          aria-busy={working}
          className="rounded-2xl border border-green-200 bg-white p-6 sm:p-8"
        >
          <fieldset disabled={working}>
            <legend className="text-lg font-semibold text-green-900">
              Final Declaration
            </legend>

            <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-7 text-slate-700">
              <input
                type="checkbox"
                required
                checked={declared}
                onChange={(event) =>
                  setConfirmedSnapshot(
                    event.target.checked
                      ? snapshot
                      : null
                  )
                }
                className="mt-1.5 h-5 w-5 shrink-0 accent-green-900"
              />

              <span>
                I confirm that my answers are
                accurate to the best of my
                knowledge and that my personal
                responses are written in my
                own words. I understand that
                submitting an application does
                not guarantee admission.
              </span>
            </label>

            {submitError && (
              <p
                role="alert"
                className="mt-4 text-sm leading-7 text-red-700"
              >
                {submitError}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={
                  working ||
                  typeof onEdit !== "function"
                }
                onClick={() =>
                  onEdit(
                    STEP_TITLES.length
                  )
                }
                className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-green-900 disabled:opacity-50"
              >
                ← Back to questions
              </button>

              <button
                type="submit"
                disabled={
                  !declared ||
                  working ||
                  typeof onSubmit !==
                    "function"
                }
                className="rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {working
                  ? "Submitting..."
                  : "Submit Application"}
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );
}