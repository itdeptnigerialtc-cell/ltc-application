import { Link } from "react-router-dom";

export default function ApplicationConfirmation({
  submission,
  headingRef,
}) {
  return (
    <section className="mx-auto max-w-2xl py-10 sm:py-16">
      <div
        aria-hidden="true"
        className="h-2 w-14 rounded-full bg-green-900"
      />

      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-8 text-3xl font-bold leading-tight tracking-tight text-slate-950 focus:outline-none sm:text-4xl"
      >
        Thanks for submitting
        <br className="hidden sm:block" /> your application!
      </h1>

      <div className="mt-7 space-y-5 text-base leading-8 text-slate-600 sm:text-lg">
        <p>
          Your application to the Nigeria Light Training Centre
          has been received. Our Admissions team will review
          your information and contact you if further information
          or next steps are required.
        </p>

        <p>
          Thank you for your patience during the review process.
          Please check your email, including your spam or junk
          folder, for updates.
        </p>

        <p>
          You can return to your applicant dashboard to check
          your application status. Submitting an application
          does not guarantee admission.
        </p>
      </div>

      <dl className="mt-8 space-y-4 border-t border-slate-200 pt-6 text-sm">
        <div>
          <dt className="font-medium text-slate-500">
            Application reference
          </dt>

          <dd className="mt-1 break-all font-semibold text-green-900">
            {submission.id}
          </dd>
        </div>

        <div>
          <dt className="font-medium text-slate-500">
            Submitted
          </dt>

          <dd className="mt-1 text-slate-700">
            {new Date(
              submission.submitted_at
            ).toLocaleString()}
          </dd>
        </div>
      </dl>

      <Link
        to="/candidate/dashboard"
        className="mt-8 inline-flex items-center justify-center rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-4"
      >
        View Application Status
        <span aria-hidden="true" className="ml-2">
          →
        </span>
      </Link>
    </section>
  );
}