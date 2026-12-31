import alexPhoto from "../assets/images/alex.webp";
import { Link } from "react-router-dom";
import PublicHeader from "../components/layout/PublicHeader";
import classroom from "../assets/images/image2.png";
import miraclePhoto from "../assets/images/miracle.jpeg";
import jenniferPhoto from "../assets/images/jennifer.jpeg";
import inioluwaPhoto from "../assets/images/inioluwa.jpeg";
import practicalP from "../assets/images/practicalP.jpg";
import SpiritualDevelopment from "../assets/images/conference.jpeg";
import couching from "../assets/images/couching.jpeg";
import service from "../assets/images/service.jpeg";

const campusHighlights = [
  {
    value: "135 acres",
    title: "Room to grow",
    description: "In Ogun State, approximately 30 minutes south of Abeokuta.",
  },
  {
    value: "50+ buildings",
    title: "A residential campus",
    description:
      "Dormitories, classrooms, training halls, chapel, sick bay, and cafeteria.",
  },
  {
    value: "500 students",
    title: "Our full-capacity vision",
    description: "A nine-month residential scholarship programme.",
  },
  {
    value: "Tuition, housing & meals",
    title: "Scholarship support",
    description: "These essentials are covered for participating students.",
  },
];

const experiences = [
  {
    image: practicalP,
    imageAlt: "",
    title: "Practical Vocational Training",
    description:
      "Hands-on, entry-level skill development paired with scheduled classroom instruction to prepare you for work and self-reliance.",
  },
  {
    image: SpiritualDevelopment,
    imageAlt: "",
    title: "Spiritual & Gospel Development",
    description:
      "Gospel-centred devotionals, personal study, and a Christ-centred environment designed to help you carry forward the spirit of your mission.",
  },
  {
    image: couching,
    imageAlt: "",
    title: "Leadership & Couching",
    description:
      "Professional development workshops, one-to-one mentoring, guided feedback, and opportunities for personal reflection.",
  },
  {
    image: service,
    imageAlt: "",
    title: "Service & Community Life",
    description:
      "Shared residential responsibilities and two hours of daily campus service, Monday–Friday, that build teamwork, stewardship, and lifelong friendships.",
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

const testimonials = [
  {
    name: "Miracle J. Idowu",
    image: miraclePhoto,
    objectPosition: "center center",
    quote:
      "Coming home from a mission can feel overwhelming, and the Nigeria Light Training Center gives you a safe, uplifting environment where you can learn hands-on skills, build good habits, and grow alongside people who genuinely care about your success.",
  },
  {
    name: "Jennifer Faniyan",
    image: jenniferPhoto,
    objectPosition: "center 20%",
    quote:
      "I know that the LTC has great plans for returned missionaries, and it's something that can set them up for life, so I will definitely recommend the LTC to anyone.",
  },
  {
    name: "Alex Alfred",
    image: alexPhoto,
    objectPosition: "center 18%",
    quote:
      "It provides a supportive environment where returned missionaries can continue to grow spiritually, develop practical life skills, and prepare for education, work, and future responsibilities.",
  },
  {
    name: "Inioluwa Odukoya",
    image: inioluwaPhoto,
    objectPosition: "center 10%",
    quote:
      "LTC has had a positive impact on my personal, spiritual, and professional growth. I appreciate the support, relationships, and opportunities to learn and serve. I would love to remain connected and give back by contributing to the growth of future cohorts.",
  },
];

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-4";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <a
        href="#about-content"
        className="sr-only z-[60] rounded-lg bg-white p-3 text-green-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <PublicHeader />

      <main id="about-content">
        {/* Page hero */}
        <section
          aria-labelledby="about-page-title"
          className="relative isolate overflow-hidden bg-green-950 px-6 pb-16 pt-40 sm:pb-20 lg:px-8 lg:pt-44"
        >
          <div
            aria-hidden="true"
            className="absolute -right-24 top-32 -z-10 h-80 w-80 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-40 -left-20 -z-10 h-96 w-96 rounded-full border border-white/10"
          />

          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-200">
              About The Nigeria LTC
            </p>

            <h1
              id="about-page-title"
              className="mt-6 max-w-4xl font-serif text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              Equipping YSA returned missionaries to lead lives of faith, skill, and
              self-reliance.
            </h1>

            <p className="mt-7 max-w-3xl text-base leading-8 text-green-50/85 sm:text-lg">
              The Nigeria Light Training Center (LTC) is a Christ-centred
              residential campus in Ogun State created to help Young Single
              Adult returned missionaries bridge the gap between missionary
              service and purposeful adulthood.
            </p>

            <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold tracking-wide text-green-100">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-green-300"
              />
              Discover · Grow · Share
            </div>
          </div>
        </section>

        {/* Story and mission */}
        <section
          aria-labelledby="story-title"
          className="px-6 py-14 lg:px-8 lg:py-20"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <Eyebrow>Who we are</Eyebrow>

              <h2 id="story-title" className={headingClass}>
                Discover your light.
                <span className="mt-2 block">
                  Grow wholeness through Christ. Lead the way.
                </span>
              </h2>

              <p className="mt-6 text-base leading-8 text-slate-600">
                The Nigeria Light Training Center (LTC), is founded by the{" "}
                <strong className="font-semibold text-slate-800">
                  Every Good Gift (EGG) Foundation
                </strong>
                , an independent nonprofit organization based in the United
                States.
              </p>

              <p className="mt-4 text-base leading-8 text-slate-600">
                The months after a full-time mission are a defining window. The Nigeria LTC
                walks alongside YSA returned missionaries in a spirit-led
                environment—helping them discover their God-given light, become
                self-reliant, lead with purpose, and fulfil their divine
                purposes as true disciples of Jesus Christ.
              </p>

              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm leading-7 text-slate-600">
                  EGG is not affiliated with The Church of Jesus Christ of
                  Latter-day Saints. The Nigeria LTC is guided by principles consistent with
                  the teachings of the Church.
                </p>
              </div>
            </div>

            <figure className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
              <img
                src={classroom}
                alt="Students and a facilitator learning together in an LTC classroom"
                width={960}
                height={720}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />

              <figcaption className="border-t border-slate-200 px-6 py-5">
                <p className="font-semibold text-green-900">
                  Faith, learning, and service—together.
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  A community that supports your next chapter.
                </p>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Campus and vision */}
        <section
          aria-labelledby="campus-title"
          className="border-y border-slate-200 bg-slate-50 px-6 py-14 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <Eyebrow>Our campus & vision</Eyebrow>

            <h2 id="campus-title" className={headingClass}>
              A place to belong. A vision for the future.
            </h2>

            <dl className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {campusHighlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <dt className="text-sm font-semibold text-slate-600">
                    {item.title}
                  </dt>

                  <dd className="mt-3">
                    <span className="block font-serif text-2xl font-bold leading-tight text-green-900">
                      {item.value}
                    </span>
                    <span className="mt-3 block text-sm leading-7 text-slate-500">
                      {item.description}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-8 max-w-4xl text-base leading-8 text-slate-600">
              Our vision is to host up to 500 Young Single Adult (YSA) returned
              missionaries in a full nine-month residential scholarship
              programme covering tuition, housing, and meals.
            </p>

            {/* Current programme is distinct from the long-term vision. */}
            <div className="mt-8 rounded-3xl border border-green-900/15 bg-white p-6 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
                    Upcoming interim cohort
                  </p>

                  <h3 className="mt-3 font-serif text-2xl font-bold text-green-900">
                    Three months. A foundation for growth.
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    While campus construction continues toward full capacity,
                    our interim three-month residential scholarship cohort
                    welcomes 50 students—25 men and 25 women—for foundational
                    training in:
                  </p>

                  <ul className="mt-5 space-y-3">
                    {[
                      "Unisex Hair Beauty Services",
                      "Smart Installation",
                      "Fashion Designing / Tailoring",
                    ].map((course) => (
                      <li
                        key={course}
                        className="flex items-start gap-3 text-sm font-medium text-green-900"
                      >
                        <CheckIcon />
                        <span>{course}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-green-50 p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">
                    Cohort dates
                  </p>

                  <p className="mt-3 text-lg font-bold leading-7 text-green-900">
                    <time dateTime="2027-02-11">February 11</time>
                    {" – "}
                    <time dateTime="2027-05-11">May 11, 2027</time>
                  </p>

                  <div className="mt-5 border-t border-green-900/10 pt-5">
                    <p className="text-sm text-slate-600">
                      Application deadline
                    </p>
                    <p className="mt-2 font-semibold text-green-900">
                      <time dateTime="2027-01-18">January 22, 2027</time>
                    </p>
                  </div>

                  <Link
                    to="/signup"
                    className={`mt-6 inline-flex items-center justify-center rounded-full bg-green-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 ${focusClass}`}
                  >
                    Apply Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Whole-person development */}
        <section
          aria-labelledby="experience-title"
          className="px-6 py-14 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <Eyebrow>How we grow</Eyebrow>

              <h2 id="experience-title" className={headingClass}>
                A structured community built for whole-person growth.
              </h2>

              <p className="mt-5 text-base leading-8 text-slate-600">
                Learning at the Nigeria LTC reaches beyond the classroom, supporting
                spiritual, intellectual, social, and physical development.
              </p>
            </div>

            <div className="mt-9 grid gap-6 xl:grid-cols-2">
              {experiences.map((item) => (
                <article
                  key={item.title}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="grid h-full sm:grid-cols-[minmax(0,1fr)_42%]">
                    {/* Text on the left */}
                    <div className="flex flex-col justify-center p-6 sm:p-8">
                      <h3 className="text-xl font-semibold leading-7 text-green-900">
                        {item.title}
                      </h3>

                      <p className="mt-4 text-sm leading-7 text-slate-600">
                        {item.description}
                      </p>
                    </div>

                    {/* Image or placeholder on the right */}
                    <div className="relative min-h-52 border-t border-green-100 bg-green-50 sm:min-h-64 sm:border-l sm:border-t-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.imageAlt || item.title}
                          width={640}
                          height={720}
                          loading="lazy"
                          decoding="async"
                          className="h-52 w-full object-cover sm:absolute sm:inset-0 sm:h-full"
                        />
                      ) : (
                        <div className="flex h-full min-h-52 flex-col items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 px-5 py-8 text-center sm:min-h-64">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-10 w-10 text-green-700/60"
                          >
                            <rect
                              x="3"
                              y="3"
                              width="18"
                              height="18"
                              rx="3"
                            />
                            <circle
                              cx="8.5"
                              cy="8.5"
                              r="1.5"
                            />
                            <path d="m21 15-5-5L6 21" />
                            <path d="m11 16-3-3-5 5" />
                          </svg>

                          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-green-800">
                            Photo coming soon
                          </p>

                          <p className="mt-2 max-w-44 text-sm leading-6 text-green-900/70">
                            {item.title}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Values */}
        <section
          aria-labelledby="values-title"
          className="border-y border-slate-200 bg-green-50/50 px-6 py-14 lg:px-8"
        >
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
            <div>
              <Eyebrow>Our foundation</Eyebrow>

              <h2 id="values-title" className={headingClass}>
                Values we practise every day.
              </h2>

              <p className="mt-5 text-sm leading-8 text-slate-600">
                These values guide how we learn, serve, work, and care for one
                another.
              </p>
            </div>

            <ul className="grid gap-4 rounded-2xl border border-green-900/15 bg-white p-6 sm:grid-cols-2 sm:p-8">
              {values.map((value) => (
                <li
                  key={value}
                  className="flex items-start gap-3 text-sm font-medium leading-6 text-green-900"
                >
                  <CheckIcon />
                  <span>{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="testimonials-title"
          className="bg-slate-50/60 px-6 py-16 lg:px-8 lg:py-24"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <Eyebrow>Testimonials</Eyebrow>

              <h2 id="testimonials-title" className={headingClass}>
                Hear from our community.
              </h2>

              <p className="mt-5 text-base leading-8 text-slate-600">
                Discover what our students have to say about their experiences
                and growth at the Nigeria Light Training Center.
              </p>
            </div>

            <div className="mt-12 grid items-stretch gap-7 sm:grid-cols-2 lg:gap-8">
              {testimonials.map((item) => (
                <figure
                  key={item.name}
                  className="group flex h-full flex-col items-center rounded-3xl border border-slate-200 bg-white px-6 py-9 text-center shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:border-green-300 hover:shadow-xl motion-reduce:transform-none motion-reduce:transition-none sm:px-9 sm:py-11"
                >
                  {/* Student photograph */}
                  <div className="relative mb-7">
                    <img
                      src={item.image}
                      alt={`Portrait of ${item.name}`}
                      loading="lazy"
                      decoding="async"
                      width={144}
                      height={144}
                      style={{ objectPosition: item.objectPosition }}
                      className="h-32 w-32 rounded-full border-4 border-white object-cover shadow-md ring-2 ring-green-100 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none sm:h-36 sm:w-36"
                    />
                  </div>

                  {/* Decorative quotation mark */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="mb-4 h-9 w-9 text-green-200 transition-colors duration-300 group-hover:text-green-500 motion-reduce:transition-none"
                  >
                    <path d="M5 4a4 4 0 0 0-4 4v6h6v-4H4V8a1 1 0 0 1 1-1h2V4H5Zm12 0a4 4 0 0 0-4 4v6h6v-4h-3V8a1 1 0 0 1 1-1h2V4h-2Z" />
                  </svg>

                  {/* Testimonial quotation */}
                  <blockquote className="flex flex-1 items-center">
                    <p className="font-serif text-base italic leading-8 text-slate-600 sm:text-lg">
                      “{item.quote}”
                    </p>
                  </blockquote>

                  {/* Full student name */}
                  <figcaption className="mt-8 w-full border-t border-slate-100 pt-5">
                    <p className="text-base font-bold tracking-wide text-green-900">
                      {item.name}
                    </p>

                    <p className="mt-1 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
                      Nigeria LTC Pioneer Student
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Final invitation */}
        <section
          aria-labelledby="about-cta-title"
          className="px-6 pb-14 lg:px-8 lg:pb-20"
        >
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 rounded-3xl bg-green-950 p-7 sm:p-10 lg:flex-row lg:items-center">
            <div>
              <h2
                id="about-cta-title"
                className="font-serif text-3xl font-bold text-white sm:text-4xl"
              >
                Ready to take your next step?
              </h2>

              <p className="mt-6 max-w-xl text-sm leading-7 text-green-50/80">
                Explore our scholarship requirements and see how to apply for
                the upcoming cohort.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <a
                href="/#process"
                className={`rounded-full border border-white/40 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10 ${focusClass}`}
              >
                How to Apply
              </a>

              <Link
                to="/signup"
                className={`rounded-full bg-white px-6 py-3 text-center text-sm font-semibold text-green-950 transition hover:bg-green-100 ${focusClass}`}
              >
                Apply Now
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-6 py-7 text-xs leading-6 text-slate-500 sm:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} Nigeria Light Training Center</p>
          <p className="font-semibold text-green-900">
            Discover · Grow · Share
          </p>
        </div>
      </footer>
    </div>
  );
}

const headingClass =
  "mt-4 font-serif text-3xl font-bold leading-tight tracking-tight text-green-900 sm:text-4xl";

function Eyebrow({ children }) {
  return (
    <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
      {children}
    </p>
  );
}

function CheckIcon() {
  return (
    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5"
      >
        <path d="m5 12 4 4L19 6" />
      </svg>
    </span>
  );
}
