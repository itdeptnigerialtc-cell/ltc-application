import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/layout/PublicHeader";
import {
  documentChecklist,
  faqCategories,
  faqs,
  supportConfig,
} from "../data/supportData";

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2";

export default function HelpSupportPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [openQuestions, setOpenQuestions] = useState([]);
  const [checkedItems, setCheckedItems] = useState([]);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const filteredFaqs = useMemo(() => {
    const search = query.trim().toLowerCase();

    return faqs.filter((faq) => {
      const matchesCategory =
        category === "all" || faq.category === category;

      const searchableText = [
        faq.question,
        ...(faq.paragraphs || []),
        ...(faq.bullets || []),
        ...(faq.steps || []),
      ]
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchableText.includes(search);
    });
  }, [query, category]);

  const allVisibleOpen =
    filteredFaqs.length > 0 &&
    filteredFaqs.every((faq) => openQuestions.includes(faq.id));

  const completion = Math.round(
    (checkedItems.length / documentChecklist.length) * 100
  );

  const whatsappDigits = supportConfig.whatsappNumber.replace(/\D/g, "");

  const emailLink = supportConfig.email
    ? `mailto:${supportConfig.email}?subject=${encodeURIComponent(
        "LTC application support"
      )}`
    : null;

  const whatsappLink = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        "Hello LTC Admissions, I need assistance with my application."
      )}`
    : null;

  function toggleQuestion(id) {
    setOpenQuestions((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleVisibleQuestions() {
    const visibleIds = filteredFaqs.map((faq) => faq.id);

    setOpenQuestions((current) =>
      allVisibleOpen
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])]
    );
  }

  function toggleChecklist(id) {
    setCheckedItems((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  async function copySupportTemplate() {
    setCopied(false);
    setCopyError("");

    try {
      await navigator.clipboard.writeText(
        [
          "Hello LTC Admissions,",
          "",
          "Full name:",
          "Stake / District:",
          "Ward / Branch:",
          "Application section:",
          "What I need help with:",
        ].join("\n")
      );

      setCopied(true);
    } catch {
      setCopyError("Copy is unavailable. Use the details listed above.");
    }
  }

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <a
        href="#support-content"
        className="sr-only z-[60] rounded-lg bg-white p-3 text-green-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to support content
      </a>

      <PublicHeader />

      <main id="support-content">
        {/* Hero and live search */}
        <section className="bg-green-950 px-6 pb-14 pt-40 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-200">
              Help & Support
            </p>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl">
              Your next step, made clearer.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-green-50/85">
              Find answers about eligibility, documents, and the application
              process—or connect with our Admissions team.
            </p>

            <div className="relative mx-auto mt-8 max-w-2xl">
              <label htmlFor="faq-search" className="sr-only">
                Search frequently asked questions
              </label>

              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              >
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 5 5" />
              </svg>

              <input
                id="faq-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search eligibility, certificates, leader input..."
                className="w-full rounded-2xl border border-white/20 bg-white py-4 pl-14 pr-5 text-sm text-slate-900 shadow-sm outline-none focus:ring-4 focus:ring-green-300/40"
              />
            </div>

            <a
              href="#faq"
              className={`mt-5 inline-block rounded text-sm font-semibold text-green-100 underline underline-offset-4 ${focusClass}`}
            >
              Browse answers
            </a>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          {/* Contact options */}
          <section aria-labelledby="contact-title">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
              Talk to Admissions
            </p>

            <h2
              id="contact-title"
              className="mt-3 font-serif text-3xl font-bold text-green-900"
            >
              Need assistance with your application?
            </h2>

            <p className="mt-4 max-w-3xl text-sm leading-8 text-slate-600">
              Our Admissions team can guide you through checking your
              eligibility, submitting your application, and coordinating
              priesthood leader input.
            </p>

            <div className="mt-7 grid gap-4 md:grid-cols-3">
              <ContactCard
                title="Email Admissions"
                description="For general questions and application support."
                detail={supportConfig.email}
                href={emailLink}
                action="Send an email"
              />

              <ContactCard
                title="WhatsApp Support"
                description="Ask a question about a specific application step."
                detail={supportConfig.whatsappNumber}
                href={whatsappLink}
                action="Open WhatsApp"
                external
              />

              <ContactCard
                title="Phone Support"
                description={
                  supportConfig.officeHours ||
                  "Contact hours will be published here once confirmed."
                }
                detail={supportConfig.phoneNumber}
                href={
                  supportConfig.phoneNumber
                    ? `tel:${supportConfig.phoneNumber.replace(/[^\d+]/g, "")}`
                    : null
                }
                action="Call Admissions"
              />
            </div>

            <div className="mt-5 flex flex-col justify-between gap-5 rounded-2xl border border-green-900/10 bg-green-50/60 p-6 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <h3 className="font-semibold text-green-900">
                  Help us assist you faster
                </h3>

                <p className="mt-2 text-sm leading-7 text-slate-600">
                  Include your full name, stake or district, ward or branch,
                  and the application section you need help with.
                </p>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Never include your password or email verification code.
                </p>

                <p role="status" className="mt-2 text-xs text-green-800">
                  {copied ? "Support message template copied." : ""}
                </p>

                {copyError && (
                  <p role="alert" className="text-xs text-red-700">
                    {copyError}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={copySupportTemplate}
                className={`shrink-0 self-start rounded-full border border-green-900/20 bg-white px-5 py-3 text-sm font-semibold text-green-900 hover:bg-green-50 sm:self-auto ${focusClass}`}
              >
                {copied ? "Copy Again" : "Copy Message Template"}
              </button>
            </div>
          </section>

          <div className="mt-14 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            {/* Searchable FAQ */}
            <section
              id="faq"
              aria-labelledby="faq-title"
              className="min-w-0 scroll-mt-32"
            >
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
                Find an answer
              </p>

              <h2
                id="faq-title"
                className="mt-3 font-serif text-3xl font-bold text-green-900"
              >
                Frequently asked questions
              </h2>

              <div
                role="group"
                aria-label="Filter questions by category"
                className="mt-6 flex flex-wrap gap-2"
              >
                {faqCategories.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={category === item.id}
                    onClick={() => setCategory(item.id)}
                    className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${focusClass} ${
                      category === item.id
                        ? "border-green-900 bg-green-900 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-green-300 hover:text-green-900"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <p role="status" className="text-sm text-slate-500">
                  {filteredFaqs.length}{" "}
                  {filteredFaqs.length === 1 ? "question" : "questions"}
                  {query.trim() ? ` matching “${query.trim()}”` : ""}
                </p>

                {filteredFaqs.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleVisibleQuestions}
                    className={`rounded text-xs font-semibold text-green-800 underline underline-offset-4 ${focusClass}`}
                  >
                    {allVisibleOpen ? "Collapse all" : "Expand all"}
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-3">
                {filteredFaqs.map((faq) => {
                  const isOpen = openQuestions.includes(faq.id);

                  return (
                    <article
                      key={faq.id}
                      className={`overflow-hidden rounded-2xl border ${
                        isOpen ? "border-green-900/25" : "border-slate-200"
                      }`}
                    >
                      <h3>
                        <button
                          id={`question-${faq.id}`}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`answer-${faq.id}`}
                          onClick={() => toggleQuestion(faq.id)}
                          className={`flex w-full items-center justify-between gap-5 px-5 py-5 text-left text-sm font-semibold text-green-900 hover:bg-green-50/50 ${focusClass}`}
                        >
                          <span>{faq.question}</span>

                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            className="h-4 w-4 shrink-0"
                          >
                            <path d="M5 12h14" />
                            {!isOpen && <path d="M12 5v14" />}
                          </svg>
                        </button>
                      </h3>

                      <div
                        id={`answer-${faq.id}`}
                        aria-labelledby={`question-${faq.id}`}
                        hidden={!isOpen}
                        className="border-t border-slate-100 px-5 pb-5 pt-4 text-sm leading-7 text-slate-600"
                      >
                        {faq.paragraphs?.map((paragraph) => (
                          <p key={paragraph} className="mb-3 last:mb-0">
                            {paragraph}
                          </p>
                        ))}

                        {faq.bullets && (
                          <ul className="list-disc space-y-2 pl-5">
                            {faq.bullets.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        )}

                        {faq.steps && (
                          <ol className="list-decimal space-y-2 pl-5">
                            {faq.steps.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ol>
                        )}
                      </div>
                    </article>
                  );
                })}

                {filteredFaqs.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                    <h3 className="font-semibold text-green-900">
                      No matching questions
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      Try another keyword or view all categories.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setCategory("all");
                      }}
                      className={`mt-5 rounded-full bg-green-900 px-5 py-3 text-sm font-semibold text-white ${focusClass}`}
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Interactive preparation checklist */}
            <aside className="space-y-5">
              <section
                aria-labelledby="checklist-title"
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">
                  Before you apply
                </p>

                <h2
                  id="checklist-title"
                  className="mt-3 text-xl font-bold text-green-900"
                >
                  Your preparation checklist
                </h2>

                <p className="mt-3 text-xs leading-6 text-slate-500">
                  Tick each item as you prepare it. This checklist is for
                  your guidance and does not submit or verify documents.
                  Selections reset when you leave this page.
                </p>

                <div className="mt-5">
                  <label
                    htmlFor="preparation-progress"
                    className="flex justify-between gap-3 text-xs font-semibold text-slate-600"
                  >
                    <span>
                      {checkedItems.length} of {documentChecklist.length} ready
                    </span>
                    <span>{completion}%</span>
                  </label>

                  <progress
                    id="preparation-progress"
                    value={checkedItems.length}
                    max={documentChecklist.length}
                    className="mt-2 h-2 w-full overflow-hidden rounded-full accent-green-800"
                  />
                </div>

                <ul className="mt-5 space-y-5">
                  {documentChecklist.map((item) => (
                    <li key={item.id}>
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checkedItems.includes(item.id)}
                          onChange={() => toggleChecklist(item.id)}
                          className="mt-1 h-4 w-4 shrink-0 accent-green-900"
                        />

                        <span>
                          <span className="block text-sm font-semibold text-slate-800">
                            {item.label}
                          </span>
                          <span className="mt-1 block text-xs leading-6 text-slate-500">
                            {item.description}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>

                {checkedItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedItems([])}
                    className={`mt-5 rounded text-xs font-semibold text-green-800 underline underline-offset-4 ${focusClass}`}
                  >
                    Reset Checklist
                  </button>
                )}
              </section>

              <section
                aria-labelledby="cohorts-title"
                className="rounded-2xl border border-green-900/15 bg-green-50 p-6"
              >
                <h2
                  id="cohorts-title"
                  className="text-lg font-bold text-green-900"
                >
                  Cohort information
                </h2>

                {supportConfig.scheduleConfirmed ? (
                  <ul className="mt-4 divide-y divide-green-900/10">
                    {supportConfig.cohorts.map((cohort) => (
                      <li key={cohort.name} className="py-3 first:pt-0">
                        <p className="text-sm font-semibold text-green-900">
                          {cohort.name}
                        </p>
                        <time
                          dateTime={cohort.startDate}
                          className="mt-1 block text-sm text-slate-600"
                        >
                          {new Intl.DateTimeFormat("en-GB", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            timeZone: "UTC",
                          }).format(
                            new Date(`${cohort.startDate}T00:00:00Z`)
                          )}
                        </time>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Please confirm upcoming cohort dates and programme
                    duration with Admissions.
                  </p>
                )}
              </section>
            </aside>
          </div>

          {/* Final call to action */}
          <section
            aria-labelledby="support-cta-title"
            className="mt-14 flex flex-col justify-between gap-6 rounded-3xl bg-green-950 p-7 sm:p-9 lg:flex-row lg:items-center"
          >
            <div>
              <h2
                id="support-cta-title"
                className="font-serif text-3xl font-bold text-white"
              >
                Ready for your next step?
              </h2>
              <p className="mt-3 text-sm leading-7 text-green-50/80">
                Create an account to begin, or sign in to continue.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/signup"
                className={`rounded-full bg-white px-6 py-3 text-sm font-semibold text-green-950 hover:bg-green-100 ${focusClass}`}
              >
                Create an Account
              </Link>

              <Link
                to="/signin"
                className={`rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 ${focusClass}`}
              >
                Sign In
              </Link>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-6 py-7 text-xs text-slate-500 sm:flex-row lg:px-8">
          <p>
            © {new Date().getFullYear()} Light Training Centre, Nigeria
          </p>
          <p className="font-semibold text-green-900">
            Discover · Grow · Share
          </p>
        </div>
      </footer>
    </div>
  );
}

function ContactCard({
  title,
  description,
  detail,
  href,
  action,
  external = false,
}) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-green-900">{title}</h3>

      <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
        {description}
      </p>

      {detail && (
        <p className="mt-4 break-words text-sm font-semibold text-slate-800">
          {detail}
        </p>
      )}

      {href ? (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className={`mt-5 self-start rounded-full border border-green-900/20 px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50 ${focusClass}`}
        >
          {action}
          {external && <span className="sr-only"> (opens a new tab)</span>}
        </a>
      ) : (
        <p className="mt-5 text-xs leading-6 text-slate-500">
          Contact details will be published here.
        </p>
      )}
    </article>
  );
}