
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/layout/PublicHeader";

import {
  documentChecklist,
  supportConfig,
} from "../data/supportData";

const faqCategories = [
  { id: "all", label: "All questions" },
  { id: "programme", label: "Programme & dates" },
  { id: "campus", label: "Campus & travel" },
  { id: "eligibility", label: "Eligibility & commitments" },
  { id: "applications", label: "Applications & interviews" },
];

const faqs = [
  {
    id: "programme-dates",
    category: "programme",
    question: "When would this begin?",
    paragraphs: [
      "The YSA Returned Missionary Scholarship Program runs for 3 months, starting on February 11, 2027, and ending on May 11, 2027.",
    ],
  },
  {
    id: "campus-travel",
    category: "campus",
    question: "How will I get to the Nigeria LTC campus if accepted?",
    paragraphs: [
      "Students are to handle their travel to and from the campus located south of Abeokuta, Ogun State.",
    ],
  },
  {
    id: "campus-security",
    category: "campus",
    question: "How safe is the campus for me?",
    paragraphs: [
      "The campus has 24/7 security personnel who are actively engaged in monitoring the day-to-day activities on the campus. We also have armed vigilantes and a functioning police station located next to the Nigeria LTC campus.",
    ],
  },
  {
    id: "visits-and-visitors",
    category: "campus",
    question:
      "Can I visit friends and family while on site, or receive visitors during my stay on campus?",
    paragraphs: [
      "No, there will be no personal or unauthorized exit or entry during the three-month program. Please note there are no provisions for receiving visitors during this period so that you can remain fully focused on your spiritual and skill development.",
    ],
  },
  {
    id: "study-commitments",
    category: "eligibility",
    question:
      "I am enrolled in BYU-Pathway or another school, and the timing is not good for me. Can I apply for a future opportunity?",
    paragraphs: [
      "Participants are required to pause registration for BYU-Pathway Blocks 1 and 2 of 2027 to ensure full focus on the program activities. If you cannot pause your studies in BYU-Pathway or any other institution, please apply for a future cohort.",
    ],
  },
  {
    id: "outside-employment",
    category: "eligibility",
    question:
      "I have a remote or local job. Can I work remotely on some days and still attend Nigeria LTC?",
    paragraphs: [
      "No, outside employment or remote work is not permitted during your time in the program. We enforce a strict policy on outside work so participants can fully dedicate themselves to campus learning and activities.",
    ],
  },
  {
    id: "health-requirements",
    category: "eligibility",
    question:
      "Will pre-existing medical conditions, ongoing treatments, or special dietary requirements affect my eligibility for admission?",
    paragraphs: [
      "We require all applicants to be physically fit to participate fully in vocational skill learning and campus service, and to manage daily activities independently. Please do not apply if you are currently managing significant health challenges or have recently undergone surgery. You are welcome to apply for a future cohort when your health has improved.",
    ],
  },
  {
    id: "group-applications",
    category: "applications",
    question: "Can I apply with my friends and come as a group?",
    paragraphs: [
      "We expect more than 200 to apply for the 50 positions, so we will not accept people based on groups or pairings. Please only apply if you are willing to come on your own without a friend or former mission companion. One of our goals will be for the 49 others accepted to become future friends for each accepted student.",
    ],
  },
  {
    id: "application-follow-up",
    category: "applications",
    question:
      "What happens next with the application process? Will I hear a response soon?",
    paragraphs: [
      "We anticipate reaching back to certain candidates within 2–3 weeks after they submit their application for follow-up interviews; some will be on a video call. If we do not feel this is a fit for both parties, we will let you know through your email.",
    ],
  },
  {
    id: "completion-certificates",
    category: "programme",
    question:
      "Will I receive a certificate or formal recognition for completing the three-month program?",
    paragraphs: [
      "We do not have plans to produce a certificate for completing the three months. Future cohorts might provide more specific certificates for certain training and trades.",
    ],
  },
  {
    id: "conduct-and-standards",
    category: "campus",
    question:
      "What are the expectations regarding personal conduct and standards?",
    paragraphs: [
      "You will be expected to maintain high standards of personal conduct, respect others, follow campus policy, and contribute to a safe and Christ-centred environment. Serious or repeated violations of Nigeria LTC policies may result in removal from the program through the Student Disciplinary Committee.",
    ],
  },
];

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

      return (
        matchesCategory &&
        searchableText.includes(search)
      );
    });
  }, [query, category]);

  const allVisibleOpen =
    filteredFaqs.length > 0 &&
    filteredFaqs.every((faq) =>
      openQuestions.includes(faq.id)
    );

  const completion = documentChecklist.length
    ? Math.round(
        (checkedItems.length / documentChecklist.length) * 100
      )
    : 0;

  const whatsappDigits = (
    supportConfig.whatsappNumber || ""
  ).replace(/\D/g, "");

  const emailLink = supportConfig.email
    ? `mailto:${supportConfig.email}?subject=${encodeURIComponent(
        "Nigeria LTC application support"
      )}`
    : null;

  const whatsappLink = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        "Hello Nigeria LTC Admissions, I need assistance with my application."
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
          "Hello Nigeria LTC Admissions,",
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
      setCopyError(
        "Copy is unavailable. Use the details listed above."
      );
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
        <section className="bg-green-950 px-6 pb-14 pt-40 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-200">
              Help & Support
            </p>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl">
              Your next step, made clearer.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-green-50/85">
              Find answers about the three-month scholarship
              programme, campus life, eligibility, and the
              application process.
            </p>

            <div className="relative mx-auto mt-8 max-w-2xl">
              <label
                htmlFor="faq-search"
                className="sr-only"
              >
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
                onChange={(event) =>
                  setQuery(event.target.value)
                }
                placeholder="Search dates, travel, BYU-Pathway, work, visitors..."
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
              Our Admissions team can guide you through
              checking your eligibility, submitting your
              application, and coordinating priesthood
              leader input.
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
                    ? `tel:${supportConfig.phoneNumber.replace(
                        /[^\d+]/g,
                        ""
                      )}`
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
                  Include your full name, stake or district,
                  ward or branch, and the application section
                  you need help with.
                </p>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Never include your password or email
                  verification code.
                </p>

                <p
                  role="status"
                  className="mt-2 text-xs text-green-800"
                >
                  {copied
                    ? "Support message template copied."
                    : ""}
                </p>

                {copyError && (
                  <p
                    role="alert"
                    className="text-xs text-red-700"
                  >
                    {copyError}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={copySupportTemplate}
                className={`shrink-0 self-start rounded-full border border-green-900/20 bg-white px-5 py-3 text-sm font-semibold text-green-900 hover:bg-green-50 sm:self-auto ${focusClass}`}
              >
                {copied
                  ? "Copy Again"
                  : "Copy Message Template"}
              </button>
            </div>
          </section>

          <div className="mt-14 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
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
                <p
                  role="status"
                  className="text-sm text-slate-500"
                >
                  {filteredFaqs.length}{" "}
                  {filteredFaqs.length === 1
                    ? "question"
                    : "questions"}
                  {query.trim()
                    ? ` matching “${query.trim()}”`
                    : ""}
                </p>

                {filteredFaqs.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleVisibleQuestions}
                    className={`rounded text-xs font-semibold text-green-800 underline underline-offset-4 ${focusClass}`}
                  >
                    {allVisibleOpen
                      ? "Collapse all"
                      : "Expand all"}
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-3">
                {filteredFaqs.map((faq) => {
                  const isOpen =
                    openQuestions.includes(faq.id);

                  return (
                    <article
                      key={faq.id}
                      className={`overflow-hidden rounded-2xl border ${
                        isOpen
                          ? "border-green-900/25"
                          : "border-slate-200"
                      }`}
                    >
                      <h3>
                        <button
                          id={`question-${faq.id}`}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`answer-${faq.id}`}
                          onClick={() =>
                            toggleQuestion(faq.id)
                          }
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
                            {!isOpen && (
                              <path d="M12 5v14" />
                            )}
                          </svg>
                        </button>
                      </h3>

                      <div
                        id={`answer-${faq.id}`}
                        aria-labelledby={`question-${faq.id}`}
                        hidden={!isOpen}
                        className="border-t border-slate-100 px-5 pb-5 pt-4 text-sm leading-7 text-slate-600"
                      >
                        {faq.paragraphs?.map(
                          (paragraph) => (
                            <p
                              key={paragraph}
                              className="mb-3 last:mb-0"
                            >
                              {paragraph}
                            </p>
                          )
                        )}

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
                      Try another keyword or view all
                      categories.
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
                  Tick each item as you prepare it. This
                  checklist is for your guidance and does
                  not submit or verify documents. Selections
                  reset when you leave this page.
                </p>

                <div className="mt-5">
                  <label
                    htmlFor="preparation-progress"
                    className="flex justify-between gap-3 text-xs font-semibold text-slate-600"
                  >
                    <span>
                      {checkedItems.length} of{" "}
                      {documentChecklist.length} ready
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
                          checked={checkedItems.includes(
                            item.id
                          )}
                          onChange={() =>
                            toggleChecklist(item.id)
                          }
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

                <p className="mt-3 text-sm font-semibold leading-7 text-green-900">
                  YSA Returned Missionary Scholarship Program
                </p>

                <dl className="mt-4 space-y-4 text-sm">
                  <div>
                    <dt className="text-slate-500">
                      Starts
                    </dt>

                    <dd className="mt-1 font-semibold text-green-900">
                      <time dateTime="2027-02-11">
                        11 February 2027
                      </time>
                    </dd>
                  </div>

                  <div>
                    <dt className="text-slate-500">
                      Ends
                    </dt>

                    <dd className="mt-1 font-semibold text-green-900">
                      <time dateTime="2027-05-11">
                        11 May 2027
                      </time>
                    </dd>
                  </div>

                  <div>
                    <dt className="text-slate-500">
                      Duration
                    </dt>

                    <dd className="mt-1 font-semibold text-green-900">
                      3 months
                    </dd>
                  </div>

                  <div>
                    <dt className="text-slate-500">
                      Campus
                    </dt>

                    <dd className="mt-1 leading-7 text-slate-700">
                      South of Abeokuta, Ogun State
                    </dd>
                  </div>
                </dl>
              </section>
            </aside>
          </div>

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
                Create an account to begin, or sign in
                to continue.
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
            © {new Date().getFullYear()} Light Training
            Centre, Nigeria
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
      <h3 className="text-lg font-semibold text-green-900">
        {title}
      </h3>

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
          rel={
            external
              ? "noopener noreferrer"
              : undefined
          }
          className={`mt-5 self-start rounded-full border border-green-900/20 px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-50 ${focusClass}`}
        >
          {action}

          {external && (
            <span className="sr-only">
              {" "}
              (opens a new tab)
            </span>
          )}
        </a>
      ) : (
        <p className="mt-5 text-xs leading-6 text-slate-500">
          Contact details will be published here.
        </p>
      )}
    </article>
  );
}
