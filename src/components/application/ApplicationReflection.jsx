import { useState } from "react";

export default function ApplicationReflection({ onContinue }) {
  const [acknowledged, setAcknowledged] = useState(false);
  const [largerText, setLargerText] = useState(false);

  const readingClass = largerText
    ? "text-lg leading-9"
    : "text-base leading-8";

  return (
    <div className="mx-auto max-w-4xl">
      {/* Preparation progress */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
          Before you apply
        </p>

        <span className="rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800">
          Read & Reflect
        </span>
      </div>

      <h1 className="mt-5 max-w-3xl font-serif text-3xl font-bold leading-tight tracking-tight text-green-900 sm:text-4xl lg:text-5xl">
        Prepare the way.
        <span className="mt-2 block">Build for those who follow.</span>
      </h1>

      <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600">
        Please read this short message carefully before filling out your
        application. We invite you to prayerfully consider the spirit of
        sacrifice and service described here as you prepare your responses.
      </p>

      {/* Reading controls */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-4">
        <span className="inline-flex items-center gap-2 text-sm text-slate-500">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M12 7v14M3 3h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v16h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3Z" />
          </svg>

          Nigeria LTC Application
        </span>

        <button
          type="button"
          aria-pressed={largerText}
          onClick={() => setLargerText((current) => !current)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800"
        >
          {largerText ? "Use standard text" : "Use larger text"}
        </button>
      </div>

      {/* Complete reflection */}
      <article
        aria-labelledby="reflection-title"
        className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white"
      >
        <div className="border-b border-green-900/10 bg-green-50/60 px-6 py-6 sm:px-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
            A spirit of sacrifice and service
          </p>

          <h2
            id="reflection-title"
            className="mt-3 font-serif text-2xl font-bold text-green-900 sm:text-3xl"
          >
            A new generation of pioneers
          </h2>
        </div>

        <div className={`space-y-6 px-6 py-7 text-slate-600 sm:px-9 ${readingClass}`}>
          <p>
            In 1847 the first company of Latter-day Saint Pioneers set out
            from Winter Quarters on a journey westward. They were an
            advance company, going ahead of thousands of Saints who would
            follow. Their journey was not simply about finding a new home
            for themselves; they were preparing a place for others to
            come and grow.
          </p>

          <p>
            Along the way, they faced difficult terrain, uncertainty, and
            demanding work. They built roads and bridges, established
            settlements, planted crops, and prepared the land. Their
            sacrifices created foundations that made it possible for
            those who followed to find a place to live, work, worship,
            and build their future.
          </p>

          <blockquote className="rounded-r-2xl border-l-4 border-green-800 bg-green-50/70 px-5 py-5 sm:px-6">
            <p className="font-serif text-xl font-medium leading-8 text-green-900">
              The Pioneers went before so others could follow and both
              groups enjoyed a benefit from this shared experience, even
              as their labor came at different times and seasons.
            </p>
          </blockquote>

          <p>
            The Nigeria Light Training Center campus is calling for a new
            generation of pioneers. As part of the first cohort (group),
            you will have the opportunity to help prepare and complete a
            campus that will serve YSA returned missionaries.
          </p>

          <p>
            Your hard work and service for others will help create the
            environment in which future participants will{" "}
            <strong className="font-semibold text-green-900">
              learn, grow, serve, and fulfill their divine purposes.
            </strong>
          </p>

          <p>
            This is more than a service opportunity. It is an opportunity
            to go before, prepare the way, and build for those who come
            after you.
          </p>
        </div>

        <figure className="border-t border-green-900/10 bg-green-950 px-6 py-8 sm:px-9">
          <blockquote>
            <p className="max-w-2xl font-serif text-xl leading-9 text-white sm:text-2xl">
              “Prepare ye the way of the Lord, make straight in the desert
              a highway for our God.”
            </p>
          </blockquote>

          <figcaption className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-green-200">
            Isaiah 40:3
          </figcaption>
        </figure>
      </article>

      {/* Private reflection prompts — no answers collected here */}
      <section
        aria-labelledby="consider-title"
        className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8"
      >
        <h2
          id="consider-title"
          className="text-lg font-semibold text-green-900"
        >
          Take a moment to consider
        </h2>

        <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
          {[
            "What does preparing the way for others mean to you?",
            "How willing are you to contribute through hard work and service?",
            "How could this experience help you grow as a disciple of Jesus Christ?",
          ].map((question) => (
            <li key={question} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-700"
              />
              <span>{question}</span>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs leading-6 text-slate-500">
          These prompts are for personal reflection. You do not need to
          write answers on this screen.
        </p>
      </section>

      {/* Acknowledgement */}
      <form
        onSubmit={(event) => {
          event.preventDefault();

          if (acknowledged) {
            onContinue();
          }
        }}
        className="mt-7"
      >
        <div
          className={`rounded-2xl border p-5 transition-colors sm:p-6 ${
            acknowledged
              ? "border-green-300 bg-green-50"
              : "border-slate-200 bg-white"
          }`}
        >
          <label className="flex cursor-pointer items-start gap-4">
            <input
              type="checkbox"
              required
              checked={acknowledged}
              onChange={(event) => setAcknowledged(event.target.checked)}
              aria-describedby="reflection-acknowledgement-help"
              className="mt-1 h-5 w-5 shrink-0 accent-green-900"
            />

            <span className="text-sm font-semibold leading-7 text-slate-800">
              I have read this message and prayerfully considered the
              spirit of sacrifice and service described.
            </span>
          </label>

          <p
            id="reflection-acknowledgement-help"
            className="mt-3 text-xs leading-6 text-slate-500"
          >
            Acknowledging this reflection does not submit your
            application or guarantee admission.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-sm text-xs leading-6 text-slate-500">
            Please prepare your personal reflection and commitment
            responses sincerely, in your own words, without AI assistance.
          </p>

          <button
            type="submit"
            disabled={!acknowledged}
            className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-green-900 px-7 py-4 text-sm font-semibold text-white transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-4 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            Continue

            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}