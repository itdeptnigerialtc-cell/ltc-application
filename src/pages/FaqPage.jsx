import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/layout/PublicHeader";

const categories = [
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
    answer:
      "The YSA Returned Missionary Scholarship Program runs for 3 months, starting on February 11, 2027, and ending on May 11, 2027.",
  },
  {
    id: "campus-travel",
    category: "campus",
    question: "How will I get to the LTC campus if accepted?",
    answer:
      "Students are to handle their travel to and from the campus located south of Abeokuta, Ogun State.",
  },
  {
    id: "campus-security",
    category: "campus",
    question: "How safe is the campus for me?",
    answer:
      "The campus has 24/7 security personnel who are actively engaged in monitoring the day-to-day activities on the campus. We also have armed vigilantes and a functioning police station located next to the LTC campus.",
  },
  {
    id: "visits-and-visitors",
    category: "campus",
    question:
      "Can I visit friends and family while on site, or receive visitors during my stay on campus?",
    answer:
      "No, there will be no personal or unauthorized exit or entry during the three-month program. Please note there are no provisions for receiving visitors during this period so that you can remain fully focused on your spiritual and skill development.",
  },
  {
    id: "study-commitments",
    category: "eligibility",
    question:
      "I am enrolled in BYU-Pathway or another school, and the timing is not good for me. Can I apply for a future opportunity?",
    answer:
      "Participants are required to pause registration for BYU-Pathway Blocks 1 and 2 of 2027 to ensure full focus on the program activities. If you cannot pause your studies in BYU-Pathway or any other institution, please apply for a future cohort.",
  },
  {
    id: "outside-employment",
    category: "eligibility",
    question:
      "I have a remote or local job. Can I work remotely on some days and still attend LTC?",
    answer:
      "No, outside employment or remote work is not permitted during your time in the program. We enforce a strict policy on outside work so participants can fully dedicate themselves to campus learning and activities.",
  },
  {
    id: "health-requirements",
    category: "eligibility",
    question:
      "Will pre-existing medical conditions, ongoing treatments, or special dietary requirements affect my eligibility for admission?",
    answer:
      "We require all applicants to be physically fit to participate fully in vocational skill learning and campus service, and to manage daily activities independently. Please do not apply if you are currently managing significant health challenges or have recently undergone surgery. You are welcome to apply for a future cohort when your health has improved.",
  },
  {
    id: "group-applications",
    category: "applications",
    question: "Can I apply with my friends and come as a group?",
    answer:
      "We expect more than 200 to apply for the 50 positions, so we will not accept people based on groups or pairings. Please only apply if you are willing to come on your own without a friend or former mission companion. One of our goals will be for the 49 others accepted to become future friends for each accepted student.",
  },
  {
    id: "application-follow-up",
    category: "applications",
    question:
      "What happens next with the application process? Will I hear a response soon?",
    answer:
      "We anticipate reaching back to certain candidates within 2–3 weeks after they submit their application for follow-up interviews; some will be on a video call. If we do not feel this is a fit for both parties, we will let you know through email.",
  },
  {
    id: "completion-certificates",
    category: "programme",
    question:
      "Will I receive a certificate or formal recognition for completing the three-month program?",
    answer:
      "We do not have plans to produce a certificate for completing the three months. Future cohorts might provide more specific certificates for certain training and trades.",
  },
  {
    id: "conduct-and-standards",
    category: "campus",
    question:
      "What are the expectations regarding personal conduct and standards?",
    answer:
      "You will be expected to maintain high standards of personal conduct, respect others, follow campus policy, and contribute to a safe and Christ-centred environment. Serious or repeated violations of LTC policies may result in removal from the program through the Student Disciplinary Committee. All participants will be expected to sign and live by the campus Honor Code.",
    link: {
      label: "Read the campus Honor Code",
      href: "https://docs.google.com/document/d/17M0Znf2Cx7BFYWMGbu-234xnKZue-4SOLmcjKnjEW-w/edit?usp=sharing",
    },
  },
];

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2";

export default function FaqPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [openQuestions, setOpenQuestions] = useState([]);

  const filteredFaqs = useMemo(() => {
    const search = query.trim().toLowerCase();

    return faqs.filter((faq) => {
      const matchesCategory = category === "all" || faq.category === category;

      const text = [faq.question, faq.answer, faq.link?.label || ""]
        .join(" ")
        .toLowerCase();

      return matchesCategory && text.includes(search);
    });
  }, [query, category]);

  const allVisibleOpen =
    filteredFaqs.length > 0 &&
    filteredFaqs.every((faq) => openQuestions.includes(faq.id));

  function toggleQuestion(id) {
    setOpenQuestions((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function toggleVisibleQuestions() {
    const visibleIds = filteredFaqs.map((faq) => faq.id);

    setOpenQuestions((current) =>
      allVisibleOpen
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])],
    );
  }

  function clearFilters() {
    setQuery("");
    setCategory("all");
  }

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <a
        href="#faq-content"
        className="sr-only z-[60] rounded-lg bg-white p-3 text-green-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to frequently asked questions
      </a>

      <PublicHeader />

      <main id="faq-content">
        <section className="bg-green-950 px-6 pb-14 pt-40 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-200">
              Frequently asked questions
            </p>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-white sm:text-5xl">
              Questions before you apply?
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-green-50/85">
              Find answers about the three-month scholarship program, campus
              life, eligibility, and the application process.
            </p>

            <div className="mx-auto mt-8 max-w-2xl">
              <label htmlFor="faq-search" className="sr-only">
                Search frequently asked questions
              </label>

              <input
                id="faq-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search dates, travel, studies, work..."
                className="w-full rounded-2xl border border-white/20 bg-white px-5 py-4 text-sm text-slate-900 shadow-sm outline-none focus:ring-4 focus:ring-green-300/40"
              />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-6 py-12 lg:px-8">
          <section aria-labelledby="faq-title">
            <h2
              id="faq-title"
              className="font-serif text-3xl font-bold text-green-900"
            >
              Possible questions you may have as an applicant
            </h2>

            <div
              role="group"
              aria-label="Filter questions by category"
              className="mt-6 flex flex-wrap gap-2"
            >
              {categories.map((item) => (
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
                  className={`rounded text-sm font-semibold text-green-800 underline underline-offset-4 ${focusClass}`}
                >
                  {allVisibleOpen ? "Collapse all" : "Expand all"}
                </button>
              )}
            </div>

            <div className="mt-5 space-y-4">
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
                        className={`flex w-full items-center justify-between gap-5 px-5 py-5 text-left text-sm font-semibold leading-7 text-green-900 hover:bg-green-50/50 ${focusClass}`}
                      >
                        <span>{faq.question}</span>

                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          className="h-5 w-5 shrink-0"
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
                      className="border-t border-slate-100 px-5 pb-6 pt-4 text-sm leading-8 text-slate-600"
                    >
                      <p>{faq.answer}</p>

                      {faq.link && (
                        <a
                          href={faq.link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`mt-4 inline-block rounded font-semibold text-green-800 underline underline-offset-4 ${focusClass}`}
                        >
                          {faq.link.label}
                          <span className="sr-only"> (opens a new tab)</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}

              {filteredFaqs.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                  <h3 className="font-semibold text-green-900">
                    No matching questions
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    Try another search or view all categories.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className={`mt-5 rounded-full bg-green-900 px-5 py-3 text-sm font-semibold text-white ${focusClass}`}
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="mt-12 rounded-3xl bg-green-50 p-7 sm:p-9">
            <h2 className="font-serif text-2xl font-bold text-green-900">
              Still need assistance?
            </h2>

            <p className="mt-3 text-sm leading-8 text-slate-600">
              Visit Help &amp; Support for Admissions contact details and your
              application preparation checklist.
            </p>

            <Link
              to="/support"
              className={`mt-5 inline-block rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 ${focusClass}`}
            >
              Contact Admissions
            </Link>
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-6 py-7 text-xs text-slate-500 sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} Nigeria Light Training Center</p>

          <p className="font-semibold text-green-900">
            Discover · Grow · Share
          </p>
        </div>
      </footer>
    </div>
  );
}
