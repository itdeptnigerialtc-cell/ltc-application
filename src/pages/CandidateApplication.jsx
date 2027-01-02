
import { useEffect, useId, useRef, useState } from "react";
import {
  normalizePhoneContacts,
  phoneIssue,
  validatePersonalContactDetails,
  validateChurchContacts,
} from "../lib/applicationContactRules";
import { Link, useSearchParams } from "react-router-dom";

import ApplicationConfirmation from "../components/application/ApplicationConfirmation";
import ApplicationReview from "../components/application/ApplicationReview";
import ApplicationAdditionalSteps from "../components/application/ApplicationAdditionalSteps";

import {
  STEP_TITLES,
  newAdditionalAnswers,
  restoreAdditionalAnswers,
  updateAdditionalAnswer,
  validateAdditionalStep,
} from "../components/application/applicationQuestions";

import CandidateSidebar from "../components/layout/CandidateSidebar";
import UserHeader from "../components/layout/UserHeader";
import useAuth from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

const REVIEW_STEP = STEP_TITLES.length + 1;

const SECTION_STEPS = {
  personal_information: 1,
  church_information: 2,
  missionary_service: 3,
  personal_reflection: 4,
  education: 5,
  activity_interests: 6,
  program_readiness: 6,
  declarations: 6,
  video_presentation: 7,
};

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-green-800 focus:ring-2 focus:ring-green-800/15 disabled:bg-slate-100 disabled:text-slate-500";

const primaryClass =
  "rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const secondaryClass =
  "rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-green-900 hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 disabled:opacity-60";

const AGE_ELIGIBILITY_MESSAGE =
  "Thank you for your interest in the Nigeria Light Training Center. This program accepts applicants aged 30 or younger. Based on your date of birth, you are outside the eligible age range and cannot continue this application. If you entered your date of birth incorrectly, please update it.";

const emptyPersonal = {
  full_name: "",
  gender: "",
  date_of_birth: "",
  email: "",
  whatsapp: "",
  other_phones: "",
  state_of_origin: "",
  has_ltc_connection: "",
  ltc_connection_names: "",
};

const emptyChurch = {
  state_code: "",
  area_type: "",
  area_id: "",
  unit_id: "",
  president_name: "",
  president_phone: "",
  president_email: "",
  local_leader_name: "",
  local_leader_phone: "",
  local_leader_email: "",
};

function correctionStepNumbers(sections) {
  return [...new Set(sections.map((key) => SECTION_STEPS[key]))]
    .filter(Boolean)
    .sort((a, b) => a - b);
}

function isEditableCorrection(status) {
  return (
    status?.status === "changes_requested" &&
    Number(status?.form_version) === 2 &&
    !!status?.review_id &&
    Array.isArray(status?.requested_sections) &&
    status.requested_sections.length > 0 &&
    status.requested_sections.every((key) =>
      Object.hasOwn(SECTION_STEPS, key)
    )
  );
}

function correctionAnswers(submissionAnswers, draft, sections) {
  const answers = { ...submissionAnswers };

  for (const key of sections) {
    answers[key] = draft[key];
  }

  return answers;
}

function getToday() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const part = (type) =>
    parts.find((item) => item.type === type).value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function getAge(dateOfBirth, today = getToday()) {
  if (!isValidDate(dateOfBirth) || dateOfBirth > today) {
    return null;
  }

  const birthdayPending =
    today.slice(5) < dateOfBirth.slice(5);

  return (
    Number(today.slice(0, 4)) -
    Number(dateOfBirth.slice(0, 4)) -
    (birthdayPending ? 1 : 0)
  );
}

function getBirthDateIssue(dateOfBirth, today = getToday()) {
  if (!isValidDate(dateOfBirth) || dateOfBirth >= today) {
    return "Enter a valid date of birth earlier than today.";
  }

  return getAge(dateOfBirth, today) > 30
    ? AGE_ELIGIBILITY_MESSAGE
    : "";
}

function Field({
  label,
  required = false,
  options,
  placeholder = "Select an option",
  ...props
}) {
  const hintId = useId();
  const phone = props.type === "tel";
  const multiple = props.name !== "whatsapp";

  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}

      {required && (
        <span className="ml-1 text-red-600" aria-hidden="true">
          *
        </span>
      )}

      {options ? (
        <select
          {...props}
          required={required}
          className={inputClass}
        >
          <option value="">{placeholder}</option>

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...props}
          required={required}
          className={inputClass}
          inputMode={phone ? "tel" : props.inputMode}
          aria-describedby={
            phone ? hintId : props["aria-describedby"]
          }
          placeholder={
            phone ? "+2348031234567" : props.placeholder
          }
          onChange={(event) => {
            if (phone) {
              event.currentTarget.setCustomValidity("");
            }

            props.onChange?.(event);
          }}
          onBlur={(event) => {
            if (phone) {
              const raw = event.currentTarget.value;
              const normalized =
                normalizePhoneContacts(raw, multiple);

              event.currentTarget.setCustomValidity(
                phoneIssue(raw, label, required, multiple)
              );

              if (
                normalized !== null &&
                normalized !== raw
              ) {
                props.onChange?.({
                  target: {
                    name: props.name,
                    value: normalized,
                  },
                });
              }
            }

            props.onBlur?.(event);
          }}
        />
      )}

      {phone && (
        <span
          id={hintId}
          className="mt-2 block text-xs font-normal leading-6 text-slate-500"
        >
          Enter a Nigerian 11-digit number or an
          international number with its country code.
          Nigerian numbers are saved as +2348031234567.
          {multiple
            ? " Separate multiple numbers with commas."
            : " Enter one number only."}
        </span>
      )}
    </label>
  );
}

async function readDirectory(table, columns) {
  const records = [];

  for (let offset = 0; ; offset += 500) {
    let query = supabase.from(table).select(columns);

    if (table === "ecclesiastical_area_states") {
      query = query.order("area_id").order("state_code");
    } else {
      query = query.order(
        table === "nigerian_states" ? "code" : "id"
      );
    }

    const { data, error } = await query.range(
      offset,
      offset + 499
    );

    if (error) throw error;

    records.push(...data);

    if (data.length < 500) {
      return records;
    }
  }
}

function findApplicationIssues({
  personal,
  church,
  additional,
  states,
  areas,
  locations,
  units,
  today,
  validatePersonalUpdates = true,
  validateChurchUpdates = true,
}) {
  const issues = [];

  const email = (value) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      (value || "").trim()
    );

  if (
    !personal.full_name.trim() ||
    !["male", "female"].includes(personal.gender) ||
    !personal.whatsapp.trim() ||
    !email(personal.email) ||
    !isValidDate(personal.date_of_birth) ||
    personal.date_of_birth >= today ||
    (
      personal.state_of_origin &&
      !states.some(
        (state) => state.code === personal.state_of_origin
      )
    )
  ) {
    issues.push({
      step: 1,
      message:
        "Check your full name, gender, birth date, email, phone number and state of origin.",
    });
  }

  const birthDateIssue = getBirthDateIssue(
    personal.date_of_birth,
    today
  );

  if (
    birthDateIssue &&
    !issues.some((issue) => issue.step === 1)
  ) {
    issues.push({
      step: 1,
      message: birthDateIssue,
    });
  }

  const area = areas.find(
    (item) =>
      item.id === church.area_id &&
      item.area_type === church.area_type
  );

  const location = locations.some(
    (item) =>
      item.area_id === church.area_id &&
      item.state_code === church.state_code
  );

  const unit = units.find(
    (item) =>
      item.id === church.unit_id &&
      item.area_id === church.area_id &&
      item.state_code === church.state_code &&
      (
        church.area_type !== "district" ||
        item.unit_type === "branch"
      )
  );

  if (
    !area ||
    !location ||
    !unit ||
    !email(church.president_email) ||
    !email(church.local_leader_email)
  ) {
    issues.push({
      step: 2,
      message:
        "Check your Church unit selections, the Stake / District President’s email, and the Bishop / Branch President’s email.",
    });
  }

  for (
    let section = 3;
    section <= STEP_TITLES.length;
    section += 1
  ) {
    const message = validateAdditionalStep(
      section,
      additional,
      today
    );

    if (message) {
      issues.push({ step: section, message });
    }
  }

  if (
    isValidDate(personal.date_of_birth) &&
    additional.missionary_service.start_date &&
    additional.missionary_service.start_date <=
      personal.date_of_birth &&
    !issues.some((issue) => issue.step === 3)
  ) {
    issues.push({
      step: 3,
      message:
        "Your mission start date must be after your date of birth.",
    });
  }

  if (validatePersonalUpdates) {
    const message =
      validatePersonalContactDetails(personal);

    if (message) {
      issues.push({ step: 1, message });
    }
  }

  if (validateChurchUpdates) {
    const message = validateChurchContacts(church);

    if (message) {
      issues.push({ step: 2, message });
    }
  }

  return issues.sort((a, b) => a.step - b.step);
}

export default function CandidateApplication() {
  const { user } = useAuth();
  const userId = user?.id;

  const [searchParams, setSearchParams] = useSearchParams();
  const updateMode = searchParams.get("mode") === "update";

  const headingRef = useRef(null);
  const savingRef = useRef(false);
  const submittingRef = useRef(false);
  const uploadingRef = useRef(new Set());

  const [reviewStatus, setReviewStatus] = useState(null);
  const [correctionDeclared, setCorrectionDeclared] =
    useState(false);

  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [submission, setSubmission] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState(null);

  const [editingFromReview, setEditingFromReview] =
    useState(false);

  const [step, setStep] = useState(1);
  const [today, setToday] = useState(getToday);

  const [personal, setPersonal] = useState(emptyPersonal);
  const [church, setChurch] = useState(emptyChurch);

  const [additional, setAdditional] =
    useState(newAdditionalAnswers);

  const [states, setStates] = useState([]);
  const [areas, setAreas] = useState([]);
  const [locations, setLocations] = useState([]);
  const [units, setUnits] = useState([]);

  const requestedSections = Array.isArray(
    reviewStatus?.requested_sections
  )
    ? reviewStatus.requested_sections
    : [];

  const canCorrect = isEditableCorrection(reviewStatus);
  const correctionMode = updateMode && canCorrect;

  const editableSteps =
    correctionStepNumbers(requestedSections);

  const canEdit = (section) =>
    !submission ||
    (
      correctionMode &&
      requestedSections.includes(section)
    );

  const canEditStep = (value) =>
    !submission ||
    (
      correctionMode &&
      editableSteps.includes(value)
    );

  useEffect(() => {
    const refresh = () => setToday(getToday());

    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError("");

      try {
        const [
          account,
          draft,
          stateRows,
          areaRows,
          locationRows,
          unitRows,
          receipt,
          statusResult,
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select("id, full_name, avatar_url, role")
            .eq("id", userId)
            .single(),

          supabase
            .from("application_drafts")
            .select("*")
            .eq("user_id", userId)
            .maybeSingle(),

          readDirectory(
            "nigerian_states",
            "code, name"
          ),

          readDirectory(
            "ecclesiastical_areas",
            "id, name, area_type, is_active"
          ),

          readDirectory(
            "ecclesiastical_area_states",
            "area_id, state_code"
          ),

          readDirectory(
            "local_units",
            "id, area_id, state_code, name, unit_type, is_active"
          ),

          supabase
            .from("application_submissions")
            .select("id, status, submitted_at, answers")
            .eq("user_id", userId)
            .maybeSingle(),

          supabase.rpc("get_my_application_review_status"),
        ]);

        for (const result of [
          account,
          draft,
          receipt,
          statusResult,
        ]) {
          if (result.error) throw result.error;
        }

        if (account.data.role !== "candidate") {
          throw new Error(
            "This form is available to candidate accounts only."
          );
        }

        if (cancelled) return;

        const status = statusResult.data;

        if (
          receipt.data &&
          status?.status !== receipt.data.status
        ) {
          throw new Error(
            "Your application status changed. Please try again."
          );
        }

        const requested = Array.isArray(
          status?.requested_sections
        )
          ? status.requested_sections
          : [];

        const editing =
          updateMode &&
          !!receipt.data &&
          isEditableCorrection(status);

        let saved =
          receipt.data?.answers || draft.data;

        if (editing) {
          if (!draft.data) {
            throw new Error(
              "Your saved draft is missing. Please contact Admissions."
            );
          }

          saved = correctionAnswers(
            receipt.data.answers,
            draft.data,
            requested
          );
        }

        const allowedSteps =
          correctionStepNumbers(requested);

        setReviewStatus(status);
        setCorrectionDeclared(false);
        setError("");
        setMessage("");

        setSubmission(receipt.data);
        setProfile(account.data);

        setPersonal({
          ...emptyPersonal,
          full_name: account.data.full_name || "",
          email: user.email || "",
          ...saved?.personal_information,
        });

        setChurch({
          ...emptyChurch,
          ...saved?.church_information,
        });

        setAdditional(
          restoreAdditionalAnswers(saved)
        );

        setStep(
          editing
            ? (
                allowedSteps.includes(
                  draft.data.current_step
                ) ||
                draft.data.current_step === REVIEW_STEP
                  ? draft.data.current_step
                  : allowedSteps[0]
              )
            : receipt.data
              ? REVIEW_STEP
              : getAge(
                  saved?.personal_information?.date_of_birth
                ) > 30
                ? 1
                : Math.min(
                    Math.max(saved?.current_step || 1, 1),
                    REVIEW_STEP
                  )
        );

        setSavedAt(draft.data?.updated_at || null);
        setDirty(false);

        setStates(
          stateRows.sort((a, b) =>
            a.name.localeCompare(b.name)
          )
        );

        setAreas(
          areaRows.filter((area) => area.is_active)
        );

        setLocations(locationRows);

        setUnits(
          unitRows.filter((unit) => unit.is_active)
        );
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err.message ||
              "Unable to prepare your application."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (userId) load();

    return () => {
      cancelled = true;
    };
  }, [
    userId,
    user?.email,
    retryCount,
    updateMode,
  ]);

  useEffect(() => {
    if (!loading) {
      headingRef.current?.focus();
    }
  }, [loading, step, submission]);

  useEffect(() => {
    function warn(event) {
      if (
        !dirty &&
        uploadingRef.current.size === 0
      ) {
        return;
      }

      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", warn);

    return () => {
      window.removeEventListener("beforeunload", warn);
    };
  }, [dirty]);

  const stateOptions = states.map((state) => ({
    value: state.code,
    label: state.name,
  }));

  const availableAreas = areas
    .filter(
      (area) =>
        area.area_type === church.area_type &&
        locations.some(
          (location) =>
            location.area_id === area.id &&
            location.state_code === church.state_code
        )
    )
    .sort((a, b) =>
      a.name.localeCompare(b.name)
    );

  const availableUnits = units
    .filter(
      (unit) =>
        unit.area_id === church.area_id &&
        unit.state_code === church.state_code &&
        availableAreas.some(
          (area) => area.id === unit.area_id
        ) &&
        (
          church.area_type !== "district" ||
          unit.unit_type === "branch"
        )
    )
    .sort((a, b) =>
      a.name.localeCompare(b.name)
    );

  const selectedUnit = availableUnits.find(
    (unit) => unit.id === church.unit_id
  );

  const presidentTitle =
    church.area_type === "district"
      ? "District President"
      : "Stake President";

  const leaderTitle =
    selectedUnit?.unit_type === "branch"
      ? "Branch President"
      : selectedUnit?.unit_type === "ward"
        ? "Bishop"
        : "Bishop / Branch President";

  const age = getAge(personal.date_of_birth, today);
  const overAgeLimit = age !== null && age > 30;

  const birthDateIssue = personal.date_of_birth
    ? getBirthDateIssue(personal.date_of_birth, today)
    : "";

  function markChanged() {
    setCorrectionDeclared(false);
    setDirty(true);
    setMessage("");
    setError("");
  }

  function changePersonal(event) {
    if (!canEdit("personal_information")) return;

    const { name, value } = event.target;
    markChanged();

    setPersonal((current) => ({
      ...current,
      [name]: value,
      ...(name === "has_ltc_connection" && value !== "yes" ? { ltc_connection_names: "" } : {}),
    }));
  }

  function changeChurch(event) {
    if (!canEdit("church_information")) return;

    const { name, value } = event.target;
    markChanged();

    setChurch((current) => {
      const next = {
        ...current,
        [name]: value,
      };

      if (
        name === "state_code" ||
        name === "area_type"
      ) {
        next.area_id = "";
        delete next.state_name;
      }

      if (
        [
          "state_code",
          "area_type",
          "area_id",
        ].includes(name)
      ) {
        next.unit_id = "";
        delete next.area_name;

        next.president_name = "";
        next.president_phone = "";
        next.president_email = "";
      }

      if (
        [
          "state_code",
          "area_type",
          "area_id",
          "unit_id",
        ].includes(name)
      ) {
        delete next.unit_name;
        delete next.unit_type;

        next.local_leader_name = "";
        next.local_leader_phone = "";
        next.local_leader_email = "";
      }

      return next;
    });
  }

  function handleUploadBusyChange(kind, busy) {
    if (busy) {
      uploadingRef.current.add(kind);
    } else {
      uploadingRef.current.delete(kind);
    }

    setUploading(
      uploadingRef.current.size > 0
    );
  }

  function changeAdditional(section, name, value) {
    if (!canEdit(section)) return;

    markChanged();

    setAdditional((current) =>
      updateAdditionalAnswer(
        current,
        section,
        name,
        value
      )
    );
  }

  const personalProps = (name) => ({
    name,
    value: personal[name],
    onChange: changePersonal,
  });

  const churchProps = (name) => ({
    name,
    value: church[name],
    onChange: changeChurch,
  });

  function getIssues() {
    return findApplicationIssues({
      personal,
      church,
      additional,
      states,
      areas,
      locations,
      units,
      today: getToday(),
      validatePersonalUpdates: canEdit("personal_information"),
      validateChurchUpdates: canEdit("church_information"),
    });
  }

  async function saveDraft(nextStep = step) {
    if (
      savingRef.current ||
      submittingRef.current ||
      uploadingRef.current.size > 0 ||
      (submission && !correctionMode)
    ) {
      return false;
    }

    savingRef.current = true;
    setSaving(true);
    setError("");
    setMessage("");

    try {
      let result;

      if (correctionMode) {
        const answers = {
          personal_information: personal,
          church_information: church,
          ...additional,
        };

        result = await supabase.rpc(
          "save_ltc_application_corrections",
          {
            p_changes: Object.fromEntries(
              requestedSections.map((key) => [
                key,
                answers[key],
              ])
            ),
            p_current_step: nextStep,
            p_expected_updated_at: savedAt,
            p_review_id: reviewStatus.review_id,
          }
        );
      } else {
        result = await supabase
          .from("application_drafts")
          .upsert(
            {
              user_id: userId,

              // Legacy database compatibility.
              // The introductory page is retired.
              reflection_acknowledged: true,

              personal_information: personal,
              church_information: church,
              current_step: nextStep,
              ...additional,
            },
            { onConflict: "user_id" }
          )
          .select("updated_at")
          .single();
      }

      const {
        data,
        error: saveError,
      } = result;

      if (saveError) throw saveError;

      setSavedAt(data.updated_at);
      setDirty(false);

      setMessage(
        correctionMode
          ? "Your corrections have been saved. Review and resubmit them to Admissions when ready."
          : "Your draft has been saved. Your application has not been submitted."
      );

      return true;
    } catch (err) {
      setError(
        err.message ||
          "Unable to save. Your changes are still on this page; please try again."
      );

      return false;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function handleContinue(event) {
    event.preventDefault();

    if (uploadingRef.current.size > 0) return;

    const contactIssue = step === 1
      ? validatePersonalContactDetails(personal)
      : step === 2
        ? validateChurchContacts(church)
        : "";

    if (contactIssue) {
      setError(contactIssue);
      return;
    }

    const currentBirthDateIssue =
      getBirthDateIssue(personal.date_of_birth);

    if (currentBirthDateIssue) {
      if (canEditStep(1)) setStep(1);
      setError(currentBirthDateIssue);

      window.scrollTo({
        top: 0,
        behavior: "auto",
      });

      return;
    }

    if (
      step === 1 &&
      (
        !personal.full_name.trim() ||
        !personal.whatsapp.trim()
      )
    ) {
      setError(
        "Enter your full name and WhatsApp number."
      );
      return;
    }

    if (step === 2 && !selectedUnit) {
      setError(
        "Select a valid stake/district and ward/branch from the directory."
      );
      return;
    }

    const validationError = validateAdditionalStep(
      step,
      additional,
      today
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    if (
      step === STEP_TITLES.length ||
      (
        correctionMode &&
        step === editableSteps[editableSteps.length - 1]
      ) ||
      editingFromReview
    ) {
      const issues = getIssues();

      if (issues.length) {
        if (canEditStep(issues[0].step)) {
          setStep(issues[0].step);
        }

        setError(issues[0].message);

        window.scrollTo({
          top: 0,
          behavior: "auto",
        });

        return;
      }
    }

    const nextStep = editingFromReview
      ? REVIEW_STEP
      : correctionMode
        ? editableSteps.find(
            (value) => value > step
          ) || REVIEW_STEP
        : Math.min(step + 1, REVIEW_STEP);

    if (await saveDraft(nextStep)) {
      setStep(nextStep);
      setEditingFromReview(false);

      window.scrollTo({
        top: 0,
        behavior: "auto",
      });
    }
  }

  async function submitApplication() {
    if (
      submittingRef.current ||
      savingRef.current ||
      uploadingRef.current.size > 0 ||
      (submission && !correctionMode)
    ) {
      return;
    }

    if (
      correctionMode &&
      !correctionDeclared
    ) {
      setError(
        "Please confirm your updated application before resubmitting."
      );
      return;
    }

    const issues = getIssues();

    if (issues.length) {
      if (canEditStep(issues[0].step)) {
        setStep(issues[0].step);
      }

      setError(issues[0].message);
      return;
    }

    if (dirty || !savedAt) {
      setError(
        "Please save and review your latest answers before submitting."
      );
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const {
        data: photoStatus,
        error: photoError,
      } = await supabase.rpc(
        "get_my_submission_photo_status"
      );

      if (photoError) throw photoError;

      if (!photoStatus?.avatar_url) {
        throw new Error(
          "Please upload your profile photo before submitting."
        );
      }

      setProfile((current) =>
        current?.id === userId
          ? {
              ...current,
              avatar_url: photoStatus.avatar_url,
            }
          : current
      );

      const {
        data,
        error: submitError,
      } = await supabase.rpc(
        correctionMode
          ? "resubmit_ltc_application"
          : "submit_ltc_application",
        {
          p_declaration: true,
          p_expected_updated_at: savedAt,
          ...(correctionMode
            ? {
                p_review_id: reviewStatus.review_id,
              }
            : {}),
        }
      );

      if (submitError) throw submitError;

      if (!data?.id || !data?.submitted_at) {
        throw new Error(
          "Submission could not be confirmed. Please try again."
        );
      }

      setSubmission({
        ...data,
        answers: {
          personal_information: personal,
          church_information: church,
          ...additional,
          form_version: 2,
          reflection_acknowledged: true,
        },
      });

      setReviewStatus(null);
      setCorrectionDeclared(false);
      setDirty(false);

      if (correctionMode) {
        setSearchParams(
          { view: "submitted" },
          { replace: true }
        );
      }

      window.scrollTo({
        top: 0,
        behavior: "auto",
      });
    } catch (err) {
      setError(
        err.message ||
          "We could not confirm submission. Please retry; duplicate applications will not be created."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  function editSection(nextStep) {
    if (!canEditStep(nextStep)) return;

    setEditingFromReview(true);
    setStep(nextStep);
    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  if (
    loading ||
    (!loadError && profile?.id !== userId)
  ) {
    return (
      <div
        role="status"
        className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-600"
      >
        Preparing your application...
      </div>
    );
  }

  if (loadError) {
    return (
      <main className="mx-auto max-w-lg px-6 py-20">
        <h1 className="text-xl font-semibold text-green-900">
          We couldn’t load your application
        </h1>

        <p
          role="alert"
          className="mt-3 text-sm text-red-700"
        >
          {loadError}
        </p>

        <button
          type="button"
          onClick={() =>
            setRetryCount((count) => count + 1)
          }
          className={`mt-5 ${primaryClass}`}
        >
          Try Again
        </button>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-800">
      <a
        href="#application-content"
        className="sr-only z-50 rounded-lg bg-white p-3 text-green-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to application content
      </a>

      <UserHeader
        profile={profile}
        photoButtonId="application-profile-photo"
        photoDisabled={saving || submitting}
        onPhotoBusyChange={(busy) =>
          handleUploadBusyChange("profile_photo", busy)
        }
        onPhotoSaved={(updatedProfile) => {
          setProfile((current) =>
            current?.id === updatedProfile.id
              ? {
                  ...current,
                  avatar_url: updatedProfile.avatar_url,
                }
              : current
          );
        }}
      />

      {(!submission || correctionMode) && (
        <div
          role="progressbar"
          aria-label="Application step progress"
          aria-valuemin={0}
          aria-valuemax={REVIEW_STEP}
          aria-valuenow={step}
          aria-valuetext={`Step ${step} of ${REVIEW_STEP}: ${
            step === REVIEW_STEP
              ? "Review & submit"
              : STEP_TITLES[step - 1]
          }`}
          className="h-1.5 w-full overflow-hidden bg-slate-200"
        >
          <div
            className="h-full bg-green-900 transition-[width] duration-300 motion-reduce:transition-none"
            style={{
              width: `${(step / REVIEW_STEP) * 100}%`,
            }}
          />
        </div>
      )}

      <div className="flex flex-1 flex-col lg:flex-row">
        <CandidateSidebar />

        <main
          id="application-content"
          className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-12"
        >
          <div className="mx-auto max-w-4xl">
            <Link
              to="/candidate/dashboard"
              onClick={(event) => {
                if (
                  (
                    dirty ||
                    saving ||
                    submitting ||
                    uploading
                  ) &&
                  !window.confirm(
                    "Leave this page? Unsaved changes and unfinished uploads may be lost."
                  )
                ) {
                  event.preventDefault();
                }
              }}
              className="mb-7 inline-flex rounded text-sm font-semibold text-green-800 underline-offset-4 hover:underline"
            >
              ← Application Status
            </Link>

            <div role="alert">
              {error && (
                <p className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </p>
              )}
            </div>

            <div role="status" aria-live="polite">
              {message && (
                <p className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                  {message}
                </p>
              )}

              {saving && (
                <p className="mb-5 text-sm text-slate-600">
                  Saving your draft...
                </p>
              )}
            </div>

            {submission && !correctionMode ? (
              <>
                {canCorrect && (
                  <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                    <h2 className="font-semibold text-green-900">
                      Admissions requested updates
                    </h2>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7">
                      {reviewStatus.candidate_message}
                    </p>

                    <Link
                      to="/candidate/application?mode=update"
                      className={`${primaryClass} mt-4 inline-flex`}
                    >
                      Update Application →
                    </Link>
                  </div>
                )}

                <ApplicationConfirmation
                  submission={submission}
                  headingRef={headingRef}
                />

                <details className="mb-8 rounded-2xl border border-slate-200 bg-white p-5">
                  <summary className="cursor-pointer text-sm font-semibold text-green-900">
                    View your submitted answers
                  </summary>

                  <div className="mt-6">
                    <ApplicationReview
                      submissionId={submission.id}
                      applicationVersion={
                        submission.answers?.form_version
                      }
                      personal={personal}
                      church={church}
                      additional={additional}
                      states={states}
                      areas={areas}
                      units={units}
                      readOnly
                    />
                  </div>
                </details>
              </>
            ) : (
              <>
                {correctionMode && (
                  <section className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                    <h2 className="font-semibold text-green-900">
                      Update your application
                    </h2>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7">
                      {reviewStatus.candidate_message}
                    </p>

                    <p className="mt-3 text-sm leading-7">
                      Only the requested sections are open for
                      editing. Save your changes, review the
                      summary, and resubmit.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {editableSteps.map((value) => (
                        <button
                          key={value}
                          type="button"
                          disabled={
                            saving ||
                            submitting ||
                            uploading
                          }
                          onClick={() => {
                            setStep(value);
                            setEditingFromReview(false);
                            setError("");
                          }}
                          className={secondaryClass}
                        >
                          {STEP_TITLES[value - 1]}
                        </button>
                      ))}

                      <button
                        type="button"
                        disabled={
                          saving ||
                          submitting ||
                          uploading
                        }
                        onClick={async () => {
                          if (await saveDraft(REVIEW_STEP)) {
                            setStep(REVIEW_STEP);
                            setEditingFromReview(false);
                          }
                        }}
                        className={secondaryClass}
                      >
                        Review corrections
                      </button>
                    </div>
                  </section>
                )}

                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
                      Step {step} of {REVIEW_STEP}
                      {" "}·{" "}
                      {correctionMode
                        ? "Application corrections"
                        : "Application draft"}
                    </p>

                    <h1
                      ref={headingRef}
                      tabIndex={-1}
                      className="mt-3 font-serif text-3xl font-bold text-green-900 focus:outline-none"
                    >
                      {step === REVIEW_STEP
                        ? correctionMode
                          ? "Review & resubmit"
                          : "Review & submit"
                        : STEP_TITLES[step - 1]}
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      Required fields are marked *.
                      Save your draft before leaving.
                    </p>
                  </div>
                </div>

                {!submission || correctionMode ? (
                  <section
                    className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5"
                    aria-labelledby="required-profile-photo-title"
                  >
                    <h2
                      id="required-profile-photo-title"
                      className="font-semibold text-green-900"
                    >
                      Profile photo requirements
                    </h2>

                    <p className="mt-2 text-sm leading-7 text-slate-700">
                      Your profile photo must be an actual
                      photograph of yourself. AI-generated
                      images, computer-generated portraits,
                      avatars, and photographs of another
                      person are not accepted.
                    </p>

                    <p className="mt-3 text-sm font-semibold text-green-900">
                      Please follow these photo guidelines:
                    </p>

                    <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700">
                      <li>
                        Use a clear, recent photograph of
                        yourself.
                      </li>
                      <li>
                        Frame the photograph from your head
                        to your chest or upper torso.
                      </li>
                      <li>
                        Face the camera directly, with your
                        face clearly visible and in focus.
                      </li>
                      <li>
                        Take the photograph in a well-lit
                        environment. Avoid dark or blurry
                        images.
                      </li>
                      <li>
                        Use a simple, uncluttered background
                        that does not distract from your face.
                      </li>
                      <li>
                        Maintain a natural and professional
                        appearance, similar to a passport-style
                        photograph.
                      </li>
                      <li>
                        Do not use heavy filters, face-altering
                        effects, or edited images that change
                        your actual appearance.
                      </li>
                    </ul>

                    <p className="mt-3 text-sm leading-7 text-slate-700">
                      Upload a JPG, PNG, or WebP image no
                      larger than 2 MB. You can continue
                      completing and saving your draft without
                      a photo, but a profile photo is required
                      before you can submit your application.
                    </p>

                    {!profile.avatar_url && (
                      <button
                        type="button"
                        disabled={
                          saving ||
                          submitting ||
                          uploading
                        }
                        onClick={() =>
                          document
                            .getElementById(
                              "application-profile-photo"
                            )
                            ?.click()
                        }
                        className={secondaryClass + " mt-4"}
                      >
                        {uploading
                          ? "Wait for uploads to finish..."
                          : "Upload profile photo"}
                      </button>
                    )}

                    {profile.avatar_url && (
                      <p className="mt-4 text-sm font-semibold text-green-800">
                        A profile photo has been uploaded.
                      </p>
                    )}
                  </section>
                ) : null}

                {step === REVIEW_STEP ? (
                  correctionMode ? (
                    <div className="space-y-6">
                      <ApplicationReview
                        submissionId={submission.id}
                        applicationVersion={2}
                        personal={personal}
                        church={church}
                        additional={additional}
                        states={states}
                        areas={areas}
                        units={units}
                        readOnly
                      />

                      <form
                        onSubmit={(event) => {
                          event.preventDefault();

                          if (correctionDeclared) {
                            submitApplication();
                          }
                        }}
                        className="rounded-2xl border border-green-200 bg-white p-6"
                        aria-busy={submitting}
                      >
                        <fieldset
                          disabled={
                            saving ||
                            uploading ||
                            submitting
                          }
                        >
                          <legend className="font-semibold text-green-900">
                            Confirm your updated application
                          </legend>

                          <label className="mt-4 flex items-start gap-3 text-sm leading-7">
                            <input
                              type="checkbox"
                              required
                              checked={correctionDeclared}
                              onChange={(event) =>
                                setCorrectionDeclared(
                                  event.target.checked
                                )
                              }
                              className="mt-1.5 h-5 w-5 shrink-0 accent-green-900"
                            />

                            <span>
                              I confirm that my updated answers
                              are accurate and complete, and my
                              personal responses are written in
                              my own words. I understand that
                              resubmitting does not guarantee
                              admission.
                            </span>
                          </label>

                          <div className="mt-6 flex flex-wrap justify-between gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                editSection(editableSteps[0])
                              }
                              className={secondaryClass}
                            >
                              ← Edit corrections
                            </button>

                            <button
                              type="submit"
                              disabled={
                                !correctionDeclared ||
                                dirty ||
                                submitting
                              }
                              className={primaryClass}
                            >
                              {submitting
                                ? "Resubmitting..."
                                : "Resubmit Application"}
                            </button>
                          </div>
                        </fieldset>
                      </form>
                    </div>
                  ) : (
                    <ApplicationReview
                      key={savedAt}
                      personal={personal}
                      church={church}
                      additional={additional}
                      states={states}
                      areas={areas}
                      units={units}
                      onEdit={editSection}
                      onSubmit={submitApplication}
                      busy={
                        submitting ||
                        saving ||
                        uploading
                      }
                    />
                  )
                ) : (
                  <form
                    onSubmit={handleContinue}
                    aria-busy={saving || uploading}
                    className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                  >
                    <fieldset disabled={saving || uploading}>
                      <legend className="sr-only">
                        {STEP_TITLES[step - 1]}
                      </legend>

                      {step === 1 ? (
                        <div className="grid gap-5 sm:grid-cols-2">
                          <Field
                            label="Full name"
                            required
                            autoComplete="name"
                            maxLength={160}
                            {...personalProps("full_name")}
                          />

                          <Field
                            label="Gender"
                            required
                            options={[
                              {
                                value: "male",
                                label: "Male",
                              },
                              {
                                value: "female",
                                label: "Female",
                              },
                            ]}
                            {...personalProps("gender")}
                          />

                          <div>
                            <Field
                              id="application-date-of-birth"
                              label="Date of birth"
                              required
                              type="date"
                              autoComplete="bday"
                              max={today}
                              aria-invalid={
                                Boolean(birthDateIssue)
                              }
                              aria-describedby="birth-date-guidance"
                              {...personalProps(
                                "date_of_birth"
                              )}
                            />

                            <div
                              id="birth-date-guidance"
                              aria-live="polite"
                            >
                              {birthDateIssue ? (
                                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950">
                                  <p className="font-semibold">
                                    {overAgeLimit
                                      ? "Age eligibility requirement"
                                      : "Check your date of birth"}
                                  </p>

                                  <p className="mt-2">
                                    {birthDateIssue}
                                  </p>

                                  {overAgeLimit && (
                                    <Link
                                      to="/support"
                                      className="mt-3 inline-block rounded font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800"
                                    >
                                      Contact Admissions
                                    </Link>
                                  )}
                                </div>
                              ) : (
                                <p className="mt-2 text-xs leading-6 text-slate-500">
                                  Applicants must be aged 30
                                  or younger when submitting
                                  their application.
                                </p>
                              )}
                            </div>
                          </div>

                          <Field
                            label="Email address"
                            required
                            type="email"
                            autoComplete="email"
                            maxLength={254}
                            {...personalProps("email")}
                          />

                          <Field
                            label="WhatsApp number"
                            required
                            type="tel"
                            autoComplete="tel"
                            placeholder="e.g. +234 801 234 5678"
                            maxLength={40}
                            {...personalProps("whatsapp")}
                          />

                          <Field
                            label="Other phone contacts (optional)"
                            type="tel"
                            maxLength={120}
                            {...personalProps("other_phones")}
                          />

                          <Field
                            label="State of origin (optional)"
                            options={stateOptions}
                            {...personalProps(
                              "state_of_origin"
                            )}
                          />

                          <div className="sm:col-span-2">
                            <Field
                              label="Do you have any relatives, or know anyone, currently working at Nigeria Light Training Center?"
                              required
                              options={[
                                { value: "yes", label: "Yes" },
                                { value: "no", label: "No" },
                              ]}
                              {...personalProps(
                                "has_ltc_connection"
                              )}
                            />
                          </div>

                          {personal.has_ltc_connection === "yes" && (
                            <div className="sm:col-span-2">
                              <Field
                                label="Please provide their full names"
                                required
                                maxLength={500}
                                placeholder="Separate names with commas"
                                {...personalProps(
                                  "ltc_connection_names"
                                )}
                              />
                            </div>
                          )}
                        </div>
                      ) : step === 2 ? (
                        <div className="space-y-8">
                          <section
                            aria-labelledby="church-location-title"
                          >
                            <h2
                              id="church-location-title"
                              className="text-lg font-semibold text-green-900"
                            >
                              Your Church unit
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-600">
                              Choose the state grouping for your
                              Church unit. This is separate from
                              your state of origin. Some stakes
                              serve more than one state.
                            </p>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                              <Field
                                label="Church location state / FCT"
                                required
                                options={stateOptions}
                                {...churchProps("state_code")}
                              />

                              <Field
                                label="Stake or district"
                                required
                                disabled={!church.state_code}
                                options={[
                                  {
                                    value: "stake",
                                    label: "Stake",
                                  },
                                  {
                                    value: "district",
                                    label: "District",
                                  },
                                ]}
                                {...churchProps("area_type")}
                              />

                              <Field
                                label="Stake / District name"
                                required
                                disabled={
                                  !church.area_type ||
                                  !availableAreas.length
                                }
                                options={availableAreas.map(
                                  (area) => ({
                                    value: area.id,
                                    label: area.name,
                                  })
                                )}
                                {...churchProps("area_id")}
                              />

                              <Field
                                label={
                                  church.area_type === "district"
                                    ? "Branch name"
                                    : "Ward / Branch name"
                                }
                                required
                                disabled={
                                  !church.area_id ||
                                  !availableUnits.length
                                }
                                options={availableUnits.map(
                                  (unit) => ({
                                    value: unit.id,
                                    label: unit.name,
                                  })
                                )}
                                {...churchProps("unit_id")}
                              />
                            </div>

                            {church.state_code &&
                              church.area_type &&
                              !availableAreas.length && (
                                <p
                                  role="status"
                                  className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900"
                                >
                                  No matching stakes or districts
                                  are recorded for this state yet.
                                  Please contact Admissions to
                                  have your unit added; do not
                                  select an unrelated unit.
                                </p>
                              )}

                            {church.area_id &&
                              !availableUnits.length && (
                                <p
                                  role="status"
                                  className="mt-4 text-sm text-amber-900"
                                >
                                  No matching congregations are
                                  recorded. Please contact
                                  Admissions for assistance.
                                </p>
                              )}
                          </section>

                          <section
                            aria-labelledby="president-title"
                            className="border-t border-slate-200 pt-6"
                          >
                            <h2
                              id="president-title"
                              className="text-lg font-semibold text-green-900"
                            >
                              {presidentTitle}
                            </h2>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                              <Field
                                label="Full name (optional)"
                                maxLength={160}
                                {...churchProps(
                                  "president_name"
                                )}
                              />

                              <Field
                                label="WhatsApp / other phone contacts (optional)"
                                type="tel"
                                maxLength={120}
                                {...churchProps(
                                  "president_phone"
                                )}
                              />

                              <Field
                                label="Email address"
                                required
                                type="email"
                                maxLength={254}
                                {...churchProps(
                                  "president_email"
                                )}
                              />
                            </div>
                          </section>

                          <section
                            aria-labelledby="bishop-branch-president-title"
                            className="border-t border-slate-200 pt-6"
                          >
                            <h2
                              id="bishop-branch-president-title"
                              className="text-lg font-semibold text-green-900"
                            >
                              {leaderTitle}
                            </h2>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                              <Field
                                label={`${leaderTitle}’s name (optional)`}
                                maxLength={160}
                                {...churchProps(
                                  "local_leader_name"
                                )}
                              />

                              <Field
                                label={`${leaderTitle}’s WhatsApp / other phone contacts (optional)`}
                                type="tel"
                                maxLength={120}
                                {...churchProps(
                                  "local_leader_phone"
                                )}
                              />

                              <Field
                                label={`${leaderTitle}’s email address`}
                                required
                                type="email"
                                maxLength={254}
                                {...churchProps(
                                  "local_leader_email"
                                )}
                              />
                            </div>
                          </section>
                        </div>
                      ) : (
                        <ApplicationAdditionalSteps
                          step={step}
                          answers={additional}
                          onChange={changeAdditional}
                          today={today}
                          onUploadBusyChange={
                            handleUploadBusyChange
                          }
                          editableSections={
                            correctionMode
                              ? requestedSections
                              : null
                          }
                        />
                      )}

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">
                        <div className="flex flex-wrap gap-3">
                          {(
                            correctionMode
                              ? editableSteps.indexOf(step) > 0
                              : step > 1
                          ) && (
                            <button
                              type="button"
                              onClick={() => {
                                setStep((current) =>
                                  correctionMode
                                    ? editableSteps[
                                        editableSteps.indexOf(
                                          current
                                        ) - 1
                                      ]
                                    : current - 1
                                );

                                setMessage("");
                                setError("");
                              }}
                              className={secondaryClass}
                            >
                              ← Back
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => saveDraft()}
                            className={secondaryClass}
                          >
                            {correctionMode
                              ? "Save corrections"
                              : "Save draft"}
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={overAgeLimit}
                          className={primaryClass}
                        >
                          {saving
                            ? "Saving..."
                            : editingFromReview
                              ? "Save & Return to Summary →"
                              : step < STEP_TITLES.length
                                ? "Save & Continue →"
                                : "Save & Review Application →"}
                        </button>
                      </div>
                    </fieldset>

                    <p className="mt-4 text-xs leading-6 text-slate-500">
                      {dirty
                        ? "You have unsaved changes."
                        : savedAt
                          ? `Last saved: ${new Date(
                              savedAt
                            ).toLocaleString()}`
                          : "Your draft has not been saved yet."}
                    </p>
                  </form>
                )}

                <p className="mt-5 text-center text-xs leading-6 text-slate-500">
                  {correctionMode
                    ? "Saving corrections does not resubmit your application. Review the summary, confirm the declaration, and select Resubmit Application."
                    : "Saving a draft does not submit your application. Review your answers, confirm the declaration, and select Submit Application."}
                </p>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
