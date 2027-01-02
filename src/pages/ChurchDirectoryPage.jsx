import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdmissionsSidebar from "../components/layout/AdmissionsSidebar";
import useAuth from "../hooks/useAuth";
import { supabase } from "../lib/supabase";
import logo from "../assets/images/ltc-logo.jpeg";

const buttonClass =
  "rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-green-900 hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-700 disabled:bg-slate-100";

const PAGE_SIZE = 20;

const tabs = [
  ["areas", "Stakes & Districts"],
  ["units", "Wards & Branches"],
  ["history", "Change History"],
];

function todayWAT() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type) =>
    parts.find((part) => part.type === type)?.value;

  return `${get("year")}-${get("month")}-${get("day")}`;
}

async function readAll(table, columns, orderColumns) {
  let rows = [];
  let total = null;

  while (total === null || rows.length < total) {
    let query = supabase
      .from(table)
      .select(
        columns,
        total === null ? { count: "exact" } : {}
      );

    for (const column of orderColumns) {
      query = query.order(column);
    }

    const { data, error, count } = await query.range(
      rows.length,
      rows.length + 249
    );

    if (error) throw error;

    if (total === null) {
      if (count === null) {
        throw new Error(`Unable to count ${table}.`);
      }

      total = count;
    }

    if (!data?.length) {
      if (rows.length < total) {
        throw new Error(
          "Directory changed while loading. Please refresh."
        );
      }

      break;
    }

    rows = rows.concat(data);
  }

  return rows;
}

function Field({ label, children }) {
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}
      {children}
    </label>
  );
}

export default function ChurchDirectoryPage() {
  const { user } = useAuth();

  return (
    <DirectoryWorkspace
      key={user?.id || "signed-out"}
      userId={user?.id}
    />
  );
}

function DirectoryWorkspace({ userId }) {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [tab, setTab] = useState("areas");
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(0);

  const [form, setForm] = useState(null);
  const [review, setReview] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [history, setHistory] = useState({
    rows: [],
    count: 0,
  });

  const [historyLoading, setHistoryLoading] =
    useState(false);

  const [historyError, setHistoryError] = useState("");

  const busyRef = useRef(false);
  const editorRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    async function load() {
      try {
        if (!userId) {
          throw new Error("Please sign in to Admissions.");
        }

        const {
          data: profile,
          error: profileError,
        } = await supabase
          .from("profiles")
          .select("id, full_name, role")
          .eq("id", userId)
          .single();

        if (profileError) throw profileError;

        if (profile.role !== "ltc_admin") {
          throw new Error(
            "Only Admissions staff can manage this directory."
          );
        }

        const results = await Promise.allSettled([
          readAll(
            "nigerian_states",
            "code, name",
            ["code"]
          ),
          readAll(
            "ecclesiastical_areas",
            "id, name, area_type, headquarters_state_code, is_active, revision",
            ["id"]
          ),
          readAll(
            "ecclesiastical_area_states",
            "area_id, state_code",
            ["area_id", "state_code"]
          ),
          readAll(
            "local_units",
            "id, name, area_id, area_type, state_code, unit_type, is_active, revision",
            ["id"]
          ),
        ]);

        const failed = results.find(
          (result) => result.status === "rejected"
        );

        if (failed) throw failed.reason;

        const [states, areas, coverage, units] =
          results.map((result) => result.value);

        states.sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        areas.sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        units.sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        if (!cancelled) {
          setData({
            profile,
            states,
            areas,
            coverage,
            units,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setData(null);
          setError(
            err?.message ||
              "Unable to load the directory."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [userId, refresh]);

  useEffect(() => {
    if (tab !== "history" || !data) return;

    let cancelled = false;

    setHistoryLoading(true);
    setHistoryError("");

    async function loadHistory() {
      try {
        const {
          data: rows,
          count,
          error: queryError,
        } = await supabase
          .from("church_directory_changes")
          .select("*", { count: "exact" })
          .order("recorded_at", { ascending: false })
          .order("id", { ascending: false })
          .range(
            page * PAGE_SIZE,
            (page + 1) * PAGE_SIZE - 1
          );

        if (queryError) throw queryError;

        if (!cancelled) {
          setHistory({
            rows: rows || [],
            count: count || 0,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setHistoryError(
            err?.message || "Unable to load history."
          );
        }
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, [tab, page, data]);

  useEffect(() => {
    if (form) editorRef.current?.focus();
  }, [form?.id, form?.kind]);

  const areas = data?.areas || [];

  const stateName = (code) =>
    data?.states.find((state) => state.code === code)
      ?.name ||
    code ||
    "Not set";

  const areaName = (id) =>
    areas.find((area) => area.id === id)?.name ||
    "Parent unavailable";

  const coverageFor = (id) =>
    (data?.coverage || [])
      .filter((row) => row.area_id === id)
      .map((row) => row.state_code);

  const filtered = useMemo(() => {
    if (!data) return [];

    const rows =
      tab === "areas" ? data.areas : data.units;

    const needle = search.trim().toLowerCase();

    return rows.filter((row) => {
      const codes =
        tab === "areas"
          ? data.coverage
              .filter((item) => item.area_id === row.id)
              .map((item) => item.state_code)
          : [row.state_code];

      const parent =
        tab === "units"
          ? data.areas.find(
              (area) => area.id === row.area_id
            )?.name
          : "";

      const searchable = [
        row.name,
        row.area_type,
        row.unit_type,
        parent,
        ...codes.map(
          (code) =>
            data.states.find(
              (state) => state.code === code
            )?.name || code
        ),
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!stateFilter || codes.includes(stateFilter)) &&
        (statusFilter === "all" ||
          row.is_active ===
            (statusFilter === "active")) &&
        searchable.includes(needle)
      );
    });
  }, [data, tab, search, stateFilter, statusFilter]);

  const total =
    tab === "history" ? history.count : filtered.length;

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  );

  const visible = filtered.slice(
    page * PAGE_SIZE,
    (page + 1) * PAGE_SIZE
  );

  const ready = !loading && !!data;

  useEffect(() => {
    if (
      ready &&
      tab !== "history" &&
      page >= totalPages
    ) {
      setPage(totalPages - 1);
    }
  }, [ready, tab, page, totalPages]);

  function openEditor(kind, row = null) {
    setForm({
      kind,
      id: row?.id || null,
      revision: row?.revision ?? null,
      name: row?.name || "",
      type: row
        ? kind === "area"
          ? row.area_type
          : row.unit_type
        : kind === "area"
          ? "stake"
          : "ward",
      headquarters:
        row?.headquarters_state_code || "",
      stateCodes:
        row && kind === "area"
          ? coverageFor(row.id)
          : [],
      state: row?.state_code || "",
      parent: row?.area_id || "",
      active: row?.is_active ?? true,
      reason: "",
      source: "",
      date: todayWAT(),
      previous: row
        ? {
            ...row,
            stateCodes:
              kind === "area"
                ? coverageFor(row.id)
                : [],
          }
        : null,
    });

    setReview(false);
    setFormError("");
    setNotice("");
  }

  function updateForm(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setReview(false);
  }

  function prepareSave(event) {
    event.preventDefault();
    setFormError("");

    if (
      form.reason.trim().length < 5 ||
      form.source.trim().length < 3
    ) {
      setFormError(
        "Enter a reason of at least 5 characters and a confirmation source of at least 3 characters."
      );
      return;
    }

    if (form.kind === "area" && form.stateCodes.length === 0) {
      setFormError(
        "Select at least one state or FCT covered by this stake/district."
      );
      return;
    }

    setReview(true);
  }

  async function save() {
    if (busyRef.current || !form || !review) return;

    busyRef.current = true;
    setSaving(true);
    setFormError("");

    try {
      const common = {
        p_id: form.id,
        p_expected_revision: form.revision,
        p_name: form.name.trim(),
        p_is_active: form.active,
        p_reason: form.reason.trim(),
        p_source: form.source.trim(),
        p_effective_date: form.date,
      };

      const args =
        form.kind === "area"
          ? {
              ...common,
              p_area_type: form.type,
              p_headquarters_state_code: null,
              p_state_codes: form.stateCodes,
            }
          : {
              ...common,
              p_unit_type: form.type,
              p_area_id: form.parent,
              p_state_code: form.state,
            };

      const { error: saveError } = await supabase.rpc(
        form.kind === "area"
          ? "ltc_save_directory_area"
          : "ltc_save_directory_unit",
        args
      );

      if (saveError) throw saveError;

      setNotice(
        `${form.name.trim()} saved. Directory history records the change. Existing application answers were not changed.`
      );

      setForm(null);
      setReview(false);
      setRefresh((value) => value + 1);
    } catch (err) {
      setFormError(
        err?.message ||
          "Save could not be confirmed. Refresh and check the directory/history before retrying."
      );

      setReview(false);
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  }

  async function logout() {
    if (busyRef.current) return;

    if (
      form &&
      !window.confirm(
        "Leave this page and discard the unsaved form?"
      )
    ) {
      return;
    }

    busyRef.current = true;
    setLoggingOut(true);

    try {
      const { error: signOutError } =
        await supabase.auth.signOut({
          scope: "local",
        });

      if (signOutError) throw signOutError;

      navigate("/signin", { replace: true });
    } catch (err) {
      setError(
        err?.message || "Unable to log out."
      );
    } finally {
      busyRef.current = false;
      setLoggingOut(false);
    }
  }

  const allowedParents = areas.filter(
    (area) =>
      coverageFor(area.id).includes(form?.state) &&
      (area.is_active || area.id === form?.parent) &&
      (form?.type === "branch" ||
        area.area_type === "stake")
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-3 rounded-lg focus-visible:ring-2 focus-visible:ring-green-800"
          >
            <img
              src={logo}
              alt=""
              className="h-12 w-12 object-contain"
            />

            <span>
              <span className="block font-bold text-green-900">
                Nigeria Light Training Center
              </span>
              <span className="text-xs text-slate-500">
                Admissions Portal
              </span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold">
              {data?.profile.full_name ||
                "Admissions Staff"}
            </span>

            <button
              type="button"
              disabled={saving || loggingOut}
              onClick={logout}
              className={buttonClass}
            >
              {loggingOut
                ? "Logging out..."
                : "Log Out"}
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100dvh-88px)] flex-col lg:flex-row">
        <AdmissionsSidebar
          canManageDirectory={ready}
        />

        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-green-700">
                Admissions department
              </p>

              <h1 className="mt-3 font-serif text-3xl font-bold text-green-900">
                Church Directory
              </h1>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                Manage Nigerian stakes, districts,
                wards and branches. Verify changes
                with Church leadership before saving.
              </p>
            </div>

            <button
              type="button"
              className={buttonClass}
              disabled={loading || saving}
              onClick={() =>
                setRefresh((value) => value + 1)
              }
            >
              Refresh directory
            </button>
          </div>

          {notice && (
            <p
              role="status"
              className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-900"
            >
              {notice}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          {loading && (
            <p role="status" className="mt-8">
              Loading directory...
            </p>
          )}

          {ready && (
            <>
              <nav
                aria-label="Directory sections"
                className="mt-7 flex flex-wrap gap-3"
              >
                {tabs.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-current={
                      tab === key ? "page" : undefined
                    }
                    disabled={saving || !!form}
                    onClick={() => {
                      setTab(key);
                      setPage(0);
                    }}
                    className={`${buttonClass} ${
                      tab === key
                        ? "border-green-700 bg-green-100"
                        : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </nav>

              {tab !== "history" && !form && (
                <div className="mt-6 flex flex-wrap items-end gap-4">
                  <div className="min-w-48 flex-1">
                    <Field label="Search directory">
                      <input
                        className={inputClass}
                        value={search}
                        onChange={(event) => {
                          setSearch(event.target.value);
                          setPage(0);
                        }}
                        placeholder="Name, parent or state"
                      />
                    </Field>
                  </div>

                  <Field label="State / FCT">
                    <select
                      className={inputClass}
                      value={stateFilter}
                      onChange={(event) => {
                        setStateFilter(
                          event.target.value
                        );
                        setPage(0);
                      }}
                    >
                      <option value="">
                        All states
                      </option>

                      {data.states.map((state) => (
                        <option
                          key={state.code}
                          value={state.code}
                        >
                          {state.name}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Status">
                    <select
                      className={inputClass}
                      value={statusFilter}
                      onChange={(event) => {
                        setStatusFilter(
                          event.target.value
                        );
                        setPage(0);
                      }}
                    >
                      <option value="all">All</option>
                      <option value="active">
                        Active
                      </option>
                      <option value="inactive">
                        Inactive
                      </option>
                    </select>
                  </Field>

                  <button
                    type="button"
                    className={buttonClass}
                    onClick={() =>
                      openEditor(
                        tab === "areas"
                          ? "area"
                          : "unit"
                      )
                    }
                  >
                    Add{" "}
                    {tab === "areas"
                      ? "Stake / District"
                      : "Ward / Branch"}
                  </button>
                </div>
              )}

              {form && (
                <section
                  ref={editorRef}
                  tabIndex={-1}
                  aria-labelledby="directory-editor-title"
                  className="mt-7 rounded-2xl border border-green-200 bg-white p-6 sm:p-8"
                >
                  <h2
                    id="directory-editor-title"
                    className="text-xl font-bold text-green-900"
                  >
                    {form.id ? "Edit" : "Add"}{" "}
                    {form.kind === "area"
                      ? "Stake / District"
                      : "Ward / Branch"}
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Existing application snapshots
                    remain unchanged. Review any
                    affected applications or leader
                    assignments separately.
                  </p>

                  <form
                    onSubmit={prepareSave}
                    className="mt-6"
                  >
                    <fieldset
                      disabled={saving || review}
                      className="grid gap-5 sm:grid-cols-2"
                    >
                      <Field label="Official name">
                        <input
                          required
                          minLength={3}
                          maxLength={200}
                          className={inputClass}
                          value={form.name}
                          onChange={(event) =>
                            updateForm(
                              "name",
                              event.target.value
                            )
                          }
                        />
                      </Field>

                      <Field label="Type">
                        <select
                          className={inputClass}
                          value={form.type}
                          onChange={(event) => {
                            const type =
                              event.target.value;

                            setForm((current) => ({
                              ...current,
                              type,
                              parent:
                                current.kind === "unit"
                                  ? ""
                                  : current.parent,
                            }));
                          }}
                        >
                          <option
                            value={
                              form.kind === "area"
                                ? "stake"
                                : "ward"
                            }
                          >
                            {form.kind === "area"
                              ? "Stake"
                              : "Ward"}
                          </option>

                          <option
                            value={
                              form.kind === "area"
                                ? "district"
                                : "branch"
                            }
                          >
                            {form.kind === "area"
                              ? "District"
                              : "Branch"}
                          </option>
                        </select>
                      </Field>

                      {form.kind === "area" ? (
                        <>
                          

                          <fieldset className="rounded-xl border border-slate-200 p-4">
                            <legend className="px-2 text-sm font-semibold">
                              States covered
                            </legend>

                            <p className="mb-3 text-xs text-slate-500">
                              Select every state or FCT covered by this stake/district. At least one selection is required.
                            </p>

                            <div className="grid max-h-56 gap-3 overflow-y-auto">
                              {data.states.map(
                                (state) => (
                                  <label
                                    key={state.code}
                                    className="flex items-center gap-3 text-sm"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={form.stateCodes.includes(
                                        state.code
                                      )}
                                      
                                      onChange={(
                                        event
                                      ) =>
                                        updateForm(
                                          "stateCodes",
                                          event.target
                                            .checked
                                            ? [
                                                ...form.stateCodes,
                                                state.code,
                                              ]
                                            : form.stateCodes.filter(
                                                (
                                                  code
                                                ) =>
                                                  code !==
                                                  state.code
                                              )
                                        )
                                      }
                                    />
                                    {state.name}
                                  </label>
                                )
                              )}
                            </div>
                          </fieldset>
                        </>
                      ) : (
                        <>
                          <Field label="State / FCT">
                            <select
                              required
                              className={inputClass}
                              value={form.state}
                              onChange={(event) =>
                                setForm((current) => ({
                                  ...current,
                                  state:
                                    event.target.value,
                                  parent: "",
                                }))
                              }
                            >
                              <option value="">
                                Select state / FCT
                              </option>

                              {data.states.map(
                                (state) => (
                                  <option
                                    key={state.code}
                                    value={state.code}
                                  >
                                    {state.name}
                                  </option>
                                )
                              )}
                            </select>
                          </Field>

                          <Field label="Parent stake / district">
                            <select
                              required
                              disabled={!form.state}
                              className={inputClass}
                              value={form.parent}
                              onChange={(event) =>
                                updateForm(
                                  "parent",
                                  event.target.value
                                )
                              }
                            >
                              <option value="">
                                Select parent
                              </option>

                              {allowedParents.map(
                                (area) => (
                                  <option
                                    key={area.id}
                                    value={area.id}
                                  >
                                    {area.name}
                                    {area.is_active
                                      ? ""
                                      : " (inactive)"}
                                  </option>
                                )
                              )}
                            </select>

                            <span className="mt-2 block text-xs font-normal text-slate-500">
                              Only parents covering
                              the selected state are
                              listed. Wards require
                              a stake.
                            </span>
                          </Field>
                        </>
                      )}

                      <Field label="Status">
                        <select
                          className={inputClass}
                          value={
                            form.active
                              ? "active"
                              : "inactive"
                          }
                          onChange={(event) =>
                            updateForm(
                              "active",
                              event.target.value ===
                                "active"
                            )
                          }
                        >
                          <option value="active">
                            Active
                          </option>
                          <option value="inactive">
                            Inactive
                          </option>
                        </select>
                      </Field>

                      <Field label="Effective date">
                        <input
                          required
                          type="date"
                          max={todayWAT()}
                          className={inputClass}
                          value={form.date}
                          onChange={(event) =>
                            updateForm(
                              "date",
                              event.target.value
                            )
                          }
                        />

                        <span className="mt-2 block text-xs font-normal text-slate-500">
                          Saving applies the change
                          now. Future scheduling is
                          not available.
                        </span>
                      </Field>

                      <Field label="Reason for change">
                        <textarea
                          required
                          minLength={5}
                          maxLength={1000}
                          rows={3}
                          className={inputClass}
                          value={form.reason}
                          onChange={(event) =>
                            updateForm(
                              "reason",
                              event.target.value
                            )
                          }
                        />
                      </Field>

                      <Field label="Confirmation source">
                        <textarea
                          required
                          minLength={3}
                          maxLength={1000}
                          rows={3}
                          className={inputClass}
                          placeholder="For example: confirmation from stake leadership"
                          value={form.source}
                          onChange={(event) =>
                            updateForm(
                              "source",
                              event.target.value
                            )
                          }
                        />
                      </Field>
                    </fieldset>

                    {formError && (
                      <p
                        role="alert"
                        className="mt-5 text-sm text-red-700"
                      >
                        {formError}
                      </p>
                    )}

                    {review && (
                      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-950">
                        <h3 className="font-bold">
                          Confirm directory change
                        </h3>

                        <p>
                          Name:{" "}
                          {form.previous?.name ||
                            "New entry"}{" "}
                          → {form.name}
                        </p>

                        <p>
                          Type:{" "}
                          {(form.previous?.area_type &&
                          form.kind === "area"
                            ? form.previous.area_type
                            : form.previous
                                ?.unit_type) || "New"}{" "}
                          → {form.type}
                        </p>

                        {form.kind === "unit" ? (
                          <>
                            <p>
                              Parent:{" "}
                              {form.previous
                                ? areaName(
                                    form.previous
                                      .area_id
                                  )
                                : "New"}{" "}
                              → {areaName(form.parent)}
                            </p>

                            <p>
                              State:{" "}
                              {form.previous
                                ? stateName(
                                    form.previous
                                      .state_code
                                  )
                                : "New"}{" "}
                              → {stateName(form.state)}
                            </p>
                          </>
                        ) : (
                          <>
                            

                            <p>
                              Previous coverage:{" "}
                              {form.previous?.stateCodes
                                .map(stateName)
                                .join(", ") ||
                                "New entry"}
                            </p>

                            <p>
                              New coverage:{" "}
                              {form.stateCodes
                                .map(stateName)
                                .join(", ")}
                            </p>
                          </>
                        )}

                        <p>
                          Status:{" "}
                          {form.previous
                            ? form.previous.is_active
                              ? "Active"
                              : "Inactive"
                            : "New"}{" "}
                          →{" "}
                          {form.active
                            ? "Active"
                            : "Inactive"}
                        </p>

                        {form.kind === "area" &&
                          !form.active && (
                            <p className="mt-3 font-semibold">
                              Deactivating a parent
                              also hides its
                              wards/branches from
                              applicant dropdowns.
                            </p>
                          )}

                        <p>
                          Effective date: {form.date}
                        </p>
                        <p>Reason: {form.reason}</p>
                        <p>Source: {form.source}</p>
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap gap-3">
                      {review ? (
                        <>
                          <button
                            type="button"
                            disabled={saving}
                            className={buttonClass}
                            onClick={save}
                          >
                            {saving
                              ? "Saving..."
                              : "Confirm and save"}
                          </button>

                          <button
                            type="button"
                            disabled={saving}
                            className={buttonClass}
                            onClick={() =>
                              setReview(false)
                            }
                          >
                            Back to edit
                          </button>
                        </>
                      ) : (
                        <button
                          type="submit"
                          className={buttonClass}
                        >
                          Review change
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={saving}
                        className={buttonClass}
                        onClick={() => {
                          if (
                            window.confirm(
                              "Discard this unsaved form?"
                            )
                          ) {
                            setForm(null);
                            setReview(false);
                          }
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {!form && tab !== "history" && (
                <>
                  <p
                    role="status"
                    className="mt-6 text-sm text-slate-500"
                  >
                    {total} matching entries
                  </p>

                  <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-green-50 text-green-900">
                        <tr>
                          {[
                            "Name",
                            "Type",
                            tab === "areas"
                              ? "State coverage"
                              : "Parent / State",
                            "Status",
                            "Action",
                          ].map((label) => (
                            <th
                              key={label}
                              scope="col"
                              className="px-5 py-4"
                            >
                              {label}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {visible.map((row) => (
                          <tr
                            key={row.id}
                            className="border-t border-slate-100"
                          >
                            <td className="px-5 py-4 font-semibold">
                              {row.name}
                            </td>

                            <td className="px-5 py-4 capitalize">
                              {tab === "areas"
                                ? row.area_type
                                : row.unit_type}
                            </td>

                            <td className="px-5 py-4">
                              {tab === "areas" ? (
                                <>
                                  {coverageFor(row.id)
                                    .map(stateName)
                                    .join(", ")}

                                  
                                </>
                              ) : (
                                <>
                                  {areaName(row.area_id)}

                                  <span className="mt-1 block text-xs text-slate-500">
                                    {stateName(
                                      row.state_code
                                    )}
                                  </span>

                                  {!areas.find(
                                    (area) =>
                                      area.id ===
                                      row.area_id
                                  )?.is_active && (
                                    <span className="block text-xs text-amber-800">
                                      Parent inactive
                                    </span>
                                  )}
                                </>
                              )}
                            </td>

                            <td className="px-5 py-4">
                              {row.is_active
                                ? "Active"
                                : "Inactive"}
                            </td>

                            <td className="px-5 py-4">
                              <button
                                type="button"
                                className={buttonClass}
                                aria-label={`Edit ${row.name}`}
                                onClick={() =>
                                  openEditor(
                                    tab === "areas"
                                      ? "area"
                                      : "unit",
                                    row
                                  )
                                }
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))}

                        {!visible.length && (
                          <tr>
                            <td
                              colSpan={5}
                              className="p-8 text-center text-slate-500"
                            >
                              No matching entries.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {!form && tab === "history" && (
                <section
                  className="mt-6 space-y-4"
                  aria-label="Directory change history"
                >
                  <p className="text-sm text-slate-600">
                    History starts when the foundation
                    was installed. Times are shown in
                    WAT. SQL Editor changes may have
                    no signed-in user ID.
                  </p>

                  {historyLoading ? (
                    <p role="status">
                      Loading history...
                    </p>
                  ) : historyError ? (
                    <p
                      role="alert"
                      className="text-red-700"
                    >
                      {historyError}
                    </p>
                  ) : (
                    <>
                      {history.rows.map((entry) => (
                        <article
                          key={entry.id}
                          className="rounded-2xl border border-slate-200 bg-white p-5"
                        >
                          <h2 className="font-semibold text-green-900">
                            {entry.after_values?.name ||
                              entry.before_values
                                ?.name ||
                              entry.entity_key}{" "}
                            — {entry.operation}
                          </h2>

                          <p className="mt-2 text-sm">
                            {entry.reason}
                          </p>

                          <p className="mt-2 text-xs text-slate-500">
                            {new Intl.DateTimeFormat(
                              "en-NG",
                              {
                                dateStyle: "medium",
                                timeStyle: "short",
                                timeZone:
                                  "Africa/Lagos",
                              }
                            ).format(
                              new Date(
                                entry.recorded_at
                              )
                            )}{" "}
                            WAT · Effective:{" "}
                            {entry.effective_date}
                          </p>

                          <p className="mt-2 break-all text-xs text-slate-500">
                            Changed by:{" "}
                            {entry.changed_by ||
                              "Database maintenance"}{" "}
                            · Source:{" "}
                            {entry.confirmation_source ||
                              "Not supplied"}
                          </p>

                          <details className="mt-3">
                            <summary className="cursor-pointer text-sm font-semibold text-green-800">
                              View before and after
                            </summary>

                            <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-xl bg-slate-50 p-4 text-xs">
                              {JSON.stringify(
                                {
                                  before:
                                    entry.before_values,
                                  after:
                                    entry.after_values,
                                },
                                null,
                                2
                              )}
                            </pre>
                          </details>
                        </article>
                      ))}

                      {history.rows.length === 0 && (
                        <p className="rounded-xl bg-white p-6">
                          No directory changes
                          recorded yet.
                        </p>
                      )}
                    </>
                  )}
                </section>
              )}

              {!form &&
                !(
                  tab === "history" &&
                  (historyLoading || historyError)
                ) && (
                  <nav
                    aria-label="Directory pagination"
                    className="mt-6 flex items-center justify-between gap-3"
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
                      Previous
                    </button>

                    <span className="text-sm">
                      Page {page + 1} of {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={
                        page + 1 >= totalPages
                      }
                      onClick={() =>
                        setPage((value) => value + 1)
                      }
                      className={buttonClass}
                    >
                      Next
                    </button>
                  </nav>
                )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}