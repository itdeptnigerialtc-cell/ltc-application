
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/layout/PublicHeader";

import groupPhoto from "../assets/images/group1.jpg";
import devotionalPhoto from "../assets/images/devotion-2.png";
import gamesPhoto from "../assets/images/games6.jpg";
import fellowshipPhoto from "../assets/images/games7.png";
import dancingPhoto from "../assets/images/dancing.png";
import dramaPhoto from "../assets/images/drama.png";
import footballPhoto from "../assets/images/foothball.png";
import musicPhoto from "../assets/images/music.png";

// Add more activity photos here as they become available.
const PHOTOS = [
  {
    id: "group",
    category: "Campus Community",
    title: "Growing Together",
    caption:
      "A community of YSA returned missionaries learning, serving, and building friendships together.",
    alt: "Nigeria LTC campus community",
    src: groupPhoto,
  },
  {
    id: "devotional",
    category: "Spiritual & Devotionals",
    title: "Faith & Fellowship",
    caption:
      "Gospel-centred gatherings create opportunities to strengthen faith and encourage one another.",
    alt: "Nigeria LTC devotional gathering",
    src: devotionalPhoto,
  },
  {
    id: "games",
    category: "Games & Fellowship",
    title: "Time to Connect",
    caption:
      "Shared games and activities give students space to recharge, connect, and enjoy campus life.",
    alt: "Nigeria LTC games and fellowship activity",
    src: gamesPhoto,
  },
  {
    id: "fellowship",
    category: "Games & Fellowship",
    title: "Friendship in Every Moment",
    caption:
      "Community activities bring students together through participation, laughter, and teamwork.",
    alt: "Nigeria LTC community games activity",
    src: fellowshipPhoto,
  },
  {
    id: "dancing",
    category: "Culture & Creativity",
    title: "Heritage in Motion",
    caption:
      "Dance and cultural activities celebrate heritage, creativity, and community.",
    alt: "Nigeria LTC dance activity",
    src: dancingPhoto,
  },
  {
    id: "drama",
    category: "Culture & Creativity",
    title: "Stories That Bring Us Together",
    caption:
      "Drama creates opportunities for creative expression, teamwork, and shared learning.",
    alt: "Nigeria LTC drama activity",
    src: dramaPhoto,
  },
  {
    id: "football",
    category: "Sports & Recreation",
    title: "Teamwork on the Pitch",
    caption:
      "Friendly matches on the campus field give students a chance to stay active, blow off steam, and build brotherhood through healthy competition.",
    alt: "Nigeria LTC campus football match",
    src: footballPhoto,
  },
  {
    id: "music",
    category: "Music & Fellowship",
    title: "Together in Harmony",
    caption:
      "Music brings students together through shared participation, encouragement, and connection.",
    alt: "Nigeria LTC music activity",
    src: musicPhoto,
  },
];

const photo = (id) => PHOTOS.find((item) => item.id === id);

const HIGHLIGHTS = PHOTOS;

const CATEGORIES = [
  "All",
  ...new Set(PHOTOS.map((item) => item.category)),
];

const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-4";

function Photo({
  item,
  className = "",
  eager = false,
  contained = false,
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-green-100 ${className}`}
    >
      {failed ? (
        <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-green-900">
          <span>
            {item.alt}

            <span className="mt-2 block text-xs text-green-800">
              Photo coming soon
            </span>
          </span>
        </div>
      ) : (
        <img
          src={item.src}
          alt={item.alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className={`h-full w-full object-center ${
            contained
              ? "object-contain"
              : "object-cover transition duration-500 motion-safe:group-hover:scale-105 motion-reduce:transition-none"
          }`}
        />
      )}
    </div>
  );
}

export default function ActivitiesPage() {
  const [activePhoto, setActivePhoto] = useState(null);
  const [category, setCategory] = useState("All");

  const [edges, setEdges] = useState({
    start: true,
    end: false,
  });

  const sliderRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const openerRef = useRef(null);

  const visible = PHOTOS.filter(
    (item) => category === "All" || item.category === category
  );

  useEffect(() => {
    const slider = sliderRef.current;

    const update = () =>
      setEdges({
        start: slider.scrollLeft <= 2,
        end:
          slider.scrollLeft + slider.clientWidth >=
          slider.scrollWidth - 2,
      });

    update();

    slider.addEventListener("scroll", update, {
      passive: true,
    });

    window.addEventListener("resize", update);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(update)
        : null;

    observer?.observe(slider);

    return () => {
      slider.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, []);

  const isOpen = activePhoto !== null;

  useEffect(() => {
    if (!isOpen) return;

    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    if (!dialog.open) {
      dialog.showModal();
    }

    closeRef.current?.focus();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;

      if (openerRef.current?.isConnected) {
        openerRef.current.focus();
      }
    };
  }, [isOpen]);

  function openPhoto(item, event) {
    openerRef.current = event.currentTarget;
    setActivePhoto(item);
  }

  function movePhoto(direction) {
    const index = PHOTOS.findIndex(
      (item) => item.id === activePhoto.id
    );

    setActivePhoto(
      PHOTOS[
        (index + direction + PHOTOS.length) % PHOTOS.length
      ]
    );
  }

  function scrollHighlights(direction) {
    const slider = sliderRef.current;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    slider.scrollBy({
      left: direction * slider.clientWidth * 0.9,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  function photoButton(item, className) {
    return (
      <button
        type="button"
        onClick={(event) => openPhoto(item, event)}
        aria-label={`Enlarge photo: ${item.alt}`}
        aria-haspopup="dialog"
        className={`group block w-full overflow-hidden rounded-2xl text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-700 focus-visible:ring-offset-4 ${
          className || ""
        }`}
      >
        <Photo
          item={item}
          className="aspect-[4/3] w-full"
        />
      </button>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800">
      <a
        href="#activities-content"
        className="sr-only z-50 bg-white p-3 text-green-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to activities
      </a>

      <PublicHeader />

      <main id="activities-content" className="pt-24">
        {/* Hero */}
        <section
          aria-labelledby="activities-title"
          className="relative isolate flex min-h-[28rem] items-center overflow-hidden bg-green-950"
        >
          <div className="absolute inset-0 -z-20">
            <Photo
              item={photo("group")}
              eager
              className="h-full w-full"
            />
          </div>

          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-green-950/90 via-green-950/65 to-green-950/45" />

          <div className="mx-auto max-w-4xl px-6 py-24 text-center text-white">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-200">
              Discover • Grow • Share
            </p>

            <h1
              id="activities-title"
              className="mt-5 font-serif text-2xl font-bold sm:text-3xl"
            >
              Student Activities
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8">
              Where YSA returned missionaries learn together,
              serve together, and build lifelong friendships.
            </p>

            <a
              href="#photo-highlights"
              className="mt-8 inline-block rounded-full border border-white/70 px-6 py-3 text-sm font-semibold hover:bg-white hover:text-green-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Explore campus life ↓
            </a>
          </div>
        </section>

        {/* Featured spotlight */}
        <section
          aria-labelledby="spotlight-title"
          className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-700">
              Belong. Participate. Grow.
            </p>

            <h2
              id="spotlight-title"
              className="mt-4 font-serif text-3xl font-bold leading-tight text-green-900 sm:text-5xl"
            >
              Life Beyond the Classroom
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-600">
              From devotionals and music to cultural
              activities, games, and football, campus life
              offers opportunities to recharge, connect, and
              carry forward the spirit of your mission.
            </p>

            <Link
              to="/support"
              className={`${buttonClass} mt-7`}
            >
              Explore How to Apply
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <figure>
            {photoButton(photo("dancing"))}

            <figcaption className="mt-3 text-sm text-slate-500">
              Building friendship through shared experiences.
            </figcaption>
          </figure>
        </section>

        {/* Photo highlights carousel */}
        <section
          id="photo-highlights"
          aria-labelledby="highlights-title"
          className="scroll-mt-28 bg-[#F1F6F3] py-16"
        >
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-700">
                  Moments that connect us
                </p>

                <h2
                  id="highlights-title"
                  className="mt-3 font-serif text-3xl font-bold text-green-900"
                >
                  Photo Highlights
                </h2>

                <p className="mt-3 text-sm text-slate-600">
                  A glimpse of service, faith, and friendship
                  at Nigeria LTC.
                </p>
              </div>

              <div className="flex gap-3">
                {[-1, 1].map((direction) => (
                  <button
                    key={direction}
                    type="button"
                    onClick={() =>
                      scrollHighlights(direction)
                    }
                    disabled={
                      direction < 0
                        ? edges.start
                        : edges.end
                    }
                    aria-label={
                      direction < 0
                        ? "Previous highlights"
                        : "Next highlights"
                    }
                    aria-controls="highlights-slider"
                    className="grid h-12 w-12 place-items-center rounded-full border border-green-900/25 bg-white text-xl text-green-900 hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-800 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    {direction < 0 ? "←" : "→"}
                  </button>
                ))}
              </div>
            </div>

            <div
              id="highlights-slider"
              ref={sliderRef}
              tabIndex={0}
              role="region"
              aria-label="Campus photo highlights, scroll to explore"
              className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-6 pt-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-800"
            >
              {HIGHLIGHTS.map((item) => (
                <article
                  key={item.id}
                  className="w-[85%] shrink-0 snap-start overflow-hidden rounded-2xl border border-green-900/10 bg-white sm:w-[46%] lg:w-[31%]"
                >
                  {photoButton(item, "rounded-none")}

                  <div className="p-6">
                    <p className="text-xs font-bold uppercase tracking-wider text-green-700">
                      {item.category}
                    </p>

                    <h3 className="mt-3 text-xl font-semibold text-green-950">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {item.caption}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Activity cards */}
        <section
          aria-labelledby="categories-title"
          className="mx-auto max-w-7xl px-6 py-16 lg:py-24"
        >
          <h2
            id="categories-title"
            className="font-serif text-3xl font-bold text-green-900"
          >
            Discover Your Campus Life
          </h2>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PHOTOS.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl bg-green-900 text-white"
              >
                {photoButton(item, "rounded-none")}

                <div className="p-6">
                  <h3 className="text-lg font-semibold">
                    {item.category}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-green-50">
                    {item.caption}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Filterable gallery */}
        <section
          aria-labelledby="gallery-title"
          className="mx-auto max-w-7xl px-6 pb-16"
        >
          <h2
            id="gallery-title"
            className="font-serif text-3xl font-bold text-green-900"
          >
            Campus in Pictures
          </h2>

          <div
            role="group"
            aria-label="Filter campus photographs"
            className="my-7 flex flex-wrap gap-2"
          >
            {CATEGORIES.map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={category === label}
                onClick={() => setCategory(label)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 ${
                  category === label
                    ? "border-green-900 bg-green-900 text-white"
                    : "border-slate-300 bg-white text-green-900 hover:bg-green-50"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <p
            role="status"
            className="mb-5 text-sm text-slate-500"
          >
            {visible.length}{" "}
            {visible.length === 1 ? "photo" : "photos"} ·
            Select a photo to view it in full.
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <figure key={item.id}>
                {photoButton(item)}

                <figcaption className="mt-3">
                  <p className="font-semibold text-green-900">
                    {item.title}
                  </p>

                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Quick information */}
        <section
          aria-labelledby="essentials-title"
          className="bg-[#F1F6F3] px-6 py-16"
        >
          <div className="mx-auto max-w-7xl">
            <h2
              id="essentials-title"
              className="font-serif text-3xl font-bold text-green-900"
            >
              Plan Your Next Step
            </h2>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {[
                [
                  "Program Essentials",
                  "Explore vocational training, whole-person growth, and campus service.",
                  "/about",
                  "About Nigeria LTC",
                ],
                [
                  "Campus Living",
                  "Ask about housing, meals, campus expectations, and the daily routine.",
                  "/support",
                  "Help & Support",
                ],
                [
                  "Admissions",
                  "Learn about eligibility, scholarship coverage, and how to apply.",
                  "/support",
                  "Application guidance",
                ],
              ].map(([title, body, href, label]) => (
                <article
                  key={title}
                  className="rounded-2xl border border-green-900/10 bg-white p-7"
                >
                  <h3 className="text-xl font-semibold text-green-900">
                    {title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {body}
                  </p>

                  <Link
                    to={href}
                    className="mt-5 inline-block rounded font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800"
                  >
                    {label} →
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom call to action */}
        <section
          aria-labelledby="next-step-title"
          className="mx-auto grid max-w-7xl items-center px-6 py-16 lg:grid-cols-2 lg:py-24"
        >
          <div className="relative z-10 lg:-mr-10">
            {photoButton(photo("group"), "shadow-lg")}
          </div>

          <div className="rounded-2xl bg-green-900 px-7 py-12 text-white lg:py-16 lg:pl-20 lg:pr-10">
            <h2
              id="next-step-title"
              className="font-serif text-3xl font-bold sm:text-4xl"
            >
              Picture Yourself at Nigeria LTC
            </h2>

            <p className="mt-5 leading-8 text-green-50">
              Have questions about housing, daily schedules,
              or applying for the next cohort?
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/support"
                className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-green-900 hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-green-900"
              >
                Read the FAQ →
              </Link>

              <Link
                to="/signup"
                className="rounded-full border border-white/70 px-6 py-3 text-sm font-semibold hover:bg-green-800 focus-visible:ring-2 focus-visible:ring-white"
              >
                Apply Now →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 px-6 py-8 text-center text-sm text-slate-500">
        Nigeria Light Training Center · Discover. Grow.
        Share.
      </footer>

      {/* Photo lightbox */}
      <dialog
        ref={dialogRef}
        aria-labelledby="activity-photo-title"
        aria-describedby="activity-photo-caption"
        onCancel={(event) => {
          event.preventDefault();
          setActivePhoto(null);
        }}
        className="m-auto max-h-[95dvh] w-[95vw] max-w-5xl overflow-y-auto rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-black/80"
      >
        {activePhoto && (
          <>
            <div className="flex items-center justify-between gap-4 p-4">
              <h2
                id="activity-photo-title"
                className="font-semibold text-green-900"
                aria-live="polite"
              >
                {activePhoto.title}
              </h2>

              <button
                ref={closeRef}
                type="button"
                onClick={() => setActivePhoto(null)}
                className="shrink-0 rounded-full border px-4 py-2 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-green-800"
              >
                Close ✕
              </button>
            </div>

            <Photo
              key={activePhoto.src}
              item={activePhoto}
              contained
              eager
              className="h-[60dvh] w-full bg-slate-100"
            />

            <div className="p-5">
              <p
                id="activity-photo-caption"
                className="text-sm leading-7 text-slate-600"
              >
                {activePhoto.caption}
              </p>

              <div className="mt-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => movePhoto(-1)}
                  className="rounded-full border px-4 py-2 text-sm font-semibold text-green-900 focus-visible:ring-2 focus-visible:ring-green-800"
                >
                  ← Previous
                </button>

                <span className="text-xs text-slate-500">
                  {PHOTOS.findIndex(
                    (item) => item.id === activePhoto.id
                  ) + 1}{" "}
                  / {PHOTOS.length}
                </span>

                <button
                  type="button"
                  onClick={() => movePhoto(1)}
                  className="rounded-full border px-4 py-2 text-sm font-semibold text-green-900 focus-visible:ring-2 focus-visible:ring-green-800"
                >
                  Next →
                </button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
