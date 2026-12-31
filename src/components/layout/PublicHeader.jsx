import { useRef, useState } from "react";
import logo from "../../assets/images/ltc-logo.jpeg";


const navigation = [
  { label: "About Nigeria LTC", href: "/about" },
  { label: "Home", href: "/#process" },
  { label: "Help & Support", href: "/support" },
  { label: "Student Activities", href: "/activities" },
  { label: "Contact -US", href: "/support" },
   { label: "FAQ", href: "/faq" },
];

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ltc-gold focus-visible:ring-offset-4";

export default function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const menuButtonRef = useRef(null);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" && menuOpen) {
      closeMenu();
      menuButtonRef.current?.focus();
    }
  }

  return (
    <header
      onKeyDown={handleKeyDown}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-5 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[1600px] rounded-3xl border border-white/40 bg-white/95 p-3 shadow-lg backdrop-blur-md lg:rounded-full lg:px-6">
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          {/* Logo and centre name */}
          <a
            href="/"
            onClick={closeMenu}
            aria-label="Nigeria Light Training Center home"
            className={`flex min-w-0 items-center gap-2 rounded-xl sm:gap-3 ${focusClass}`}
          >
            {!logoFailed ? (
              <img
                src={logo}
                alt=""
                width={56}
                height={48}
                className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-14"
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <span
                aria-hidden="true"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-green-900 font-serif text-sm font-bold text-white sm:h-12 sm:w-12"
              >
                NLTC
              </span>
            )}

            <span className="min-w-0">
              <span className="block text-xs font-bold leading-snug text-ltc-green sm:text-base">
                Nigeria Light Training Center
              </span>

              <span className="mt-1 block text-[8px] font-semibold uppercase tracking-[0.12em] text-slate-600 sm:text-[10px] sm:tracking-[0.18em]">
                Discover · Grow · Share
              </span>
            </span>
          </a>

          {/* Desktop navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 xl:flex"
          >
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-4 py-3 text-sm font-medium text-ltc-green transition-colors hover:bg-green-50 ${focusClass}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden shrink-0 items-center gap-3 xl:flex">
            <a
              href="/signin"
              className={`rounded-full border border-ltc-green/30 px-6 py-3 text-sm font-semibold text-ltc-green transition-colors hover:bg-green-50 ${focusClass}`}
            >
              Sign In
            </a>

            <a
              href="/signup"
              className={`inline-flex items-center gap-2 rounded-full border border-green-900/30 bg-green-50 px-6 py-3 text-sm font-semibold text-green-900 transition-colors hover:bg-green-900 hover:text-white active:bg-green-950 active:text-white ${focusClass}`}
            >
              Apply Now
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M7 17 17 7M7 7h10v10" />
              </svg>
            </a>
          </div>

          {/* Mobile menu button */}
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-navigation"
            onClick={() => setMenuOpen((current) => !current)}
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-green-900/20 text-ltc-green transition-colors hover:bg-green-50 xl:hidden ${focusClass}`}
          >
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              {menuOpen ? (
                <path d="m6 6 12 12M6 18 18 6" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile navigation */}
        <nav
          id="public-mobile-navigation"
          aria-label="Mobile navigation"
          hidden={!menuOpen}
          className="mt-4 max-h-[70dvh] overflow-y-auto border-t border-slate-200 pt-4 xl:hidden"
        >
          <div className="grid gap-2">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={`rounded-xl px-4 py-3 text-sm font-semibold text-ltc-green transition-colors hover:bg-green-50 ${focusClass}`}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 px-2 pb-2 pt-4">
            <a
              href="/signin"
              onClick={closeMenu}
              className={`rounded-full border border-ltc-green/30 px-4 py-3 text-center text-sm font-semibold text-ltc-green transition-colors hover:bg-green-50 ${focusClass}`}
            >
              Sign In
            </a>

            <a
              href="/signup"
              onClick={closeMenu}
              className={`rounded-full bg-ltc-green px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-green-900 ${focusClass}`}
            >
              Apply Now
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
