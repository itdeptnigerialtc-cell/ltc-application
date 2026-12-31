
import PublicHeader from "../components/layout/PublicHeader";
import amirpic from "../assets/images/amirpic.jpeg";
import applyImg from "../assets/images/application_img.png";
import classroom from "../assets/images/image.png";
import whatsappQr from "../assets/images/ltc-whatsapp-qr.png";

const admissionSteps = [
  {
    number: 1,
    label: "Your story",
    image: applyImg,
    title: "Introduce yourself",
    description:
      "Complete your application in your own words and share a 2-minute video introducing yourself and why you feel called to join Nigeria LTC.",
  },
  {
    number: 2,
    label: "Your conversation",
    image: classroom,
    title: "Meet with our team",
    description:
      "Meet with our Admissions Committee for a 20-minute virtual Zoom conversation while we gather input from your priesthood leaders.",
  },
  {
    number: 3,
    label: "Your next chapter",
    image: classroom,
    title: "Prepare for your next chapter",
    description:
      "If selected and approved, complete your acceptance requirements, ecclesiastical endorsements and orientation.",
  },
];

const values = [
  "Service",
  "Discipleship / Charity",
  "Accountability",
  "Enthusiasm",
  "Excellence",
  "Humility",
  "Integrity",
  "Hard Work / Diligence",
];

const programmeHighlights = [
  ["9 months", "Residential learning experience"],
  ["Faith & growth", "Christ-centred personal development"],
  ["Learning & service", "Prepare to contribute and lead"],
];

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ltc-gold focus-visible:ring-offset-4";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ltc-cream font-sans text-slate-800">
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-lg bg-white p-3 text-ltc-green focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <PublicHeader />

      <main id="main-content">
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-ltc-green">
          <img
            src={amirpic}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_35%]"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />

          <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/50 via-green-950/65 to-green-950/90" />

          <div className="mx-auto flex min-h-[620px] max-w-5xl flex-col items-center justify-center px-6 pb-24 pt-36 text-center sm:min-h-[680px] lg:pb-32 lg:pt-40">
            <h1 className="mt-8 max-w-4xl text-4xl font-medium leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Your full-time mission has ended.
              <br />
              <span className="text-ltc-gold">
                Your purpose is just beginning.
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-white/85 sm:text-lg">
              A fully funded residential scholarship program—covering tuition,
              housing, and meals—helping <strong>YSA</strong> returned
              missionaries build spiritual strength, practical vocational
              skills, and self-reliance at the Nigeria Light Training Center.
            </p>

            <div className="mt-10 flex w-full flex-col justify-center gap-4 sm:w-auto sm:flex-row">
              <a
                href="/signup"
                className={`rounded-full border border-white/50 bg-white/10 px-8 py-4 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 ${focusClass}`}
              >
                Apply Now
                <span aria-hidden="true" className="ml-3">
                  ↗
                </span>
              </a>
            </div>

            <p className="mt-7 text-xs leading-6 text-white/70">
              Already started?{" "}
              <a
                href="/signin"
                className={`rounded font-semibold text-white underline underline-offset-4 ${focusClass}`}
              >
                Continue your application
              </a>
            </p>
          </div>
        </section>

        {/* Programme highlights */}
        <section
          aria-label="Programme highlights"
          className="bg-ltc-green text-white"
        >
          <div className="mx-auto grid max-w-7xl gap-6 px-6 py-8 text-center sm:grid-cols-3 lg:px-8">
            {programmeHighlights.map(([title, description]) => (
              <div key={title}>
                <p className="text-lg font-semibold text-ltc-gold">{title}</p>
                <p className="mt-2 text-xs leading-6 text-white/75">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Purpose and vision */}
        <section
          id="about"
          aria-labelledby="about-title"
          className="scroll-mt-32 bg-white"
        >
          <div className="mx-auto max-w-7xl px-6 pb-12 pt-4 lg:px-8 lg:pb-16 lg:pt-8">
            <div className="grid items-stretch gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
              <div className="rounded-2xl border border-ltc-green/20 p-6 sm:p-8 lg:p-10">
                <Eyebrow>Our Purpose & Vision</Eyebrow>

                <div
                  aria-hidden="true"
                  className="mt-6 h-1 w-14 rounded-full bg-ltc-gold"
                />

                <h2
                  id="about-title"
                  className="mt-6 max-w-lg font-serif text-3xl font-bold leading-tight tracking-tight text-ltc-green sm:text-4xl lg:text-5xl"
                >
                  Your mission was
                  <br className="hidden sm:block" /> the foundation.
                  <span className="mt-2 block">Keep building.</span>
                </h2>

                <p className="mt-6 max-w-sm text-base leading-7 text-slate-500">
                  Discover your light. Grow wholeness through Christ. Lead the
                  way.
                </p>
              </div>

              <div className="rounded-2xl border border-ltc-green/20 p-6 sm:p-8 lg:p-10">
                <p className="max-w-2xl text-lg leading-8 text-slate-700">
                  The Nigeria Light Training Center (LTC) walks alongside{" "}
                  <strong>YSA</strong> returned missionaries during the pivotal
                  months after their mission.
                </p>

                <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
                  Through dedicated mentoring, hands-on training, and a
                  Christ-centred campus community in Ogun State, students build
                  the spiritual and practical strength to become self-reliant,
                  ready to serve as trusted stewards and lasting forces for good
                  in their families, workplaces, and communities.
                </p>

                <div className="mt-8 rounded-xl border border-ltc-green/20 bg-ltc-green/5 p-5 sm:p-6">
                  <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-ltc-green">
                    The values that guide us
                  </h3>

                  <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    {values.map((value) => (
                      <li
                        key={value}
                        className="flex items-start gap-3 text-sm font-medium leading-6 text-ltc-green"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                          <svg
                            aria-hidden="true"
                            focusable="false"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={3}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3.5 w-3.5"
                          >
                            <path d="m5 12 4 4L19 6" />
                          </svg>
                        </span>

                        {value}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Application process */}
        <section
          id="process"
          aria-labelledby="process-title"
          className="scroll-mt-32 border-y border-slate-200 bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 pb-12 pt-4 lg:px-8 lg:pb-16 lg:pt-8">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div>
                <Eyebrow>How to Apply</Eyebrow>

                <div
                  aria-hidden="true"
                  className="mt-6 h-1 w-14 rounded-full bg-ltc-gold"
                />

                <h2
                  id="process-title"
                  className="mt-6 max-w-lg font-serif text-3xl font-bold leading-tight tracking-tight text-ltc-green sm:text-4xl lg:text-5xl"
                >
                  Start with your story.
                  <span className="mt-2 block">Build your next chapter.</span>
                </h2>

                <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
                  This isn’t just an application, it’s your opportunity to earn
                  a scholarship and invest in your future. Our simple three-step
                  process helps us learn who you are, how you served, and how
                  Nigeria LTC can equip you for self-reliance and meaningful leadership.
                </p>

                <div className="mt-7 inline-flex items-center gap-3 rounded-full border border-ltc-green/15 bg-ltc-green/5 px-4 py-2">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-green-600"
                  />

                  <span className="text-sm font-semibold text-ltc-green">
                    Three steps towards your next chapter
                  </span>
                </div>
              </div>

              <figure className="relative isolate overflow-hidden rounded-3xl border border-ltc-green/15 bg-ltc-cream">
                <img
                  src={classroom}
                  alt="Students learning together at the Nigeria Light Training Center"
                  width={960}
                  height={620}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
                />

                <figcaption className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">
                    Discover. Grow. Share.
                  </p>

                  <p className="mt-3 max-w-sm font-serif text-2xl font-semibold leading-snug text-white sm:text-3xl">
                    A community to grow with. A purpose to grow towards.
                  </p>
                </figcaption>
              </figure>
            </div>

            <ol className="mt-12 grid gap-6 md:grid-cols-3 lg:mt-16 lg:gap-8">
              {admissionSteps.map((step) => (
                <li
                  key={step.number}
                  className="group relative flex h-full flex-col items-center rounded-3xl border border-slate-200 bg-white px-6 py-9 text-center shadow-sm transition duration-300 hover:border-green-800/30 hover:shadow-lg sm:px-8 motion-reduce:transition-none"
                >
                  <div className="relative">
                    <div className="rounded-full border border-green-900/15 bg-green-50 p-2">
                      <div className="h-36 w-36 overflow-hidden rounded-full lg:h-44 lg:w-44">
                        <img
                          src={step.image}
                          alt=""
                          width={352}
                          height={352}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
                        />
                      </div>
                    </div>

                    <span className="absolute bottom-0 right-0 inline-flex items-center justify-center whitespace-nowrap rounded-full border-4 border-white bg-green-900 px-4 py-2 text-xs font-bold text-white shadow-sm">
                      Step {step.number}
                    </span>
                  </div>

                  <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.2em] text-green-700">
                    {step.label}
                  </p>

                  <h3 className="mt-3 text-xl font-semibold leading-7 text-ltc-green">
                    {step.title}
                  </h3>

                  <div
                    aria-hidden="true"
                    className="mt-5 h-1 w-10 rounded-full bg-ltc-gold"
                  />

                  <p className="mt-5 text-sm leading-7 text-slate-600">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            {/* Eligibility */}
            <aside
              aria-labelledby="eligibility-title"
              className="mt-8 rounded-2xl border border-ltc-green/20 bg-ltc-green/5 p-6 sm:p-8"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-green-700">
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="m8 12 3 3 5-6" />
                  </svg>
                </span>

                <div>
                  <h3
                    id="eligibility-title"
                    className="text-base font-bold text-ltc-green"
                  >
                    Is Nigeria LTC the next step for you?
                  </h3>

                  <p className="mt-2 max-w-4xl text-sm leading-7 text-slate-600">
                    For YSA returned missionaries aged 20–30, who are available
                    to live and learn on campus full-time.
                  </p>

                  <p className="mt-3 text-xs font-medium leading-6 text-slate-500">
                    Submitting an application does not guarantee admission.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Help and support */}
       

        <section
          id="support"
          aria-labelledby="support-title"
          className="scroll-mt-32"
        >
          <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
            <div className="grid gap-10 rounded-3xl border border-green-100 bg-green-50 p-8 sm:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
              {/* Contact information */}
              <div>
                <Eyebrow>Here to help</Eyebrow>

                <h2
                  id="support-title"
                  className="mt-4 font-serif text-3xl font-bold text-ltc-green"
                >
                  Have a question before you apply?
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">
                  For questions about eligibility, required documents, or the
                  application process, contact the Nigeria Light Training Center
                  Admissions Team by email, phone, or WhatsApp.
                </p>

                <address className="mt-6 space-y-4 not-italic">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-green-800">
                      Email Admissions
                    </p>

                    <a
                      href="mailto:admission@nigerialtc.org"
                      className={`mt-1 inline-block break-all rounded text-base font-semibold text-green-900 underline decoration-green-900/30 underline-offset-4 hover:decoration-green-900 ${focusClass}`}
                    >
                      admission@nigerialtc.org
                    </a>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-green-800">
                      Call Admissions
                    </p>

                    <a
                      href="tel:+2348031147057"
                      className={`mt-1 inline-block rounded text-base font-semibold text-green-900 underline decoration-green-900/30 underline-offset-4 hover:decoration-green-900 ${focusClass}`}
                    >
                      +234 803 114 7057
                    </a>
                  </div>
                </address>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="mailto:admission@nigerialtc.org"
                    className={`inline-flex items-center justify-center rounded-full bg-ltc-green px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-900 ${focusClass}`}
                  >
                    Email Admissions
                  </a>

                  <a
                    href="https://wa.me/message/7UN7VN7UUIEMF1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center justify-center rounded-full border border-green-800 px-6 py-3 text-sm font-semibold text-green-900 transition-colors hover:bg-white ${focusClass}`}
                  >
                    Chat on WhatsApp
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              </div>

              {/* WhatsApp QR code */}
              <figure className="mx-auto w-full max-w-xs rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm lg:mx-0">
                <p className="text-lg font-bold text-green-900">
                  Connect on WhatsApp
                </p>

                <a
                  href="https://wa.me/message/7UN7VN7UUIEMF1"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open the Nigeria Light Training Center WhatsApp chat in a new tab"
                  className={`mx-auto mt-4 block w-fit rounded-xl ${focusClass}`}
                >
                  <img
                    src={whatsappQr}
                    alt="QR code linking to the Nigeria Light Training Center WhatsApp chat"
                    width={220}
                    height={220}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-52 max-w-full"
                  />
                </a>

                <figcaption className="mt-4 text-sm leading-6 text-slate-600">
                  Scan with your phone’s camera or use the WhatsApp button to
                  start a conversation.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-7 text-xs leading-6 text-slate-500 sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} Nigeria Light Training Center</p>

          <p className="font-medium text-ltc-green">Discover · Grow · Share</p>
        </div>
      </footer>
    </div>
  );
}

function Eyebrow({ children }) {
  return (
    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-green-700">
      {children}
    </p>
  );
}
