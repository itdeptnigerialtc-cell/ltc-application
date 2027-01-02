import { useId, useState } from "react";
import { NavLink } from "react-router-dom";

const navigation = [
  { label: "Overview", icon: "overview" },
  {
    label: "Applications",
    icon: "applications",
    to: "/admin/dashboard",
  },
  {
    label: "Interviews",
    icon: "interviews",
    to: "/admin/interviews",
  },
  {
    label: "Admitted Candidates",
    icon: "admitted",
    to: "/admin/admitted",
  },
  { label: "Endorsements", icon: "endorsements" },
   {
    label: "Church Directory",
    icon: "directory",
    to: "/admin/church-directory",
  },
  { label: "Admission History", icon: "history" },
];

function MenuIcon({ name }) {
  const paths = {
    directory:
      "M3 21h18 M5 21V7l7-4 7 4v14 M9 21v-6h6v6 M9 9h.01 M15 9h.01",
    overview:
      "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    applications:
      "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h5",
    interviews:
      "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2 M8 15h3 M8 18h6",
    admitted:
      "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M16 11l2 2 4-4",
    endorsements:
      "M12 3l8 4v5c0 5-8 9-8 9s-8-4-8-9V7z M8 12l3 3 5-6",
    history:
      "M3 11a9 9 0 1 1 2 7 M3 4v7h7 M12 7v5l3 2",
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 shrink-0"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export default function AdmissionsSidebar({ canManageDirectory = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  return (
    <aside className="shrink-0 border-b border-slate-200 bg-white lg:w-72 lg:border-b-0 lg:border-r">
      <div className="px-4 py-4 lg:sticky lg:top-0 lg:px-5 lg:py-8">
        <div className="flex items-center justify-between gap-3 px-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-green-700">
              Admissions department
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Application management
            </p>
          </div>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() =>
              setMenuOpen((value) => !value)
            }
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 lg:hidden"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        <nav
          id={menuId}
          aria-label="Admissions navigation"
          className={`${
            menuOpen ? "block" : "hidden"
          } mt-6 lg:block`}
        >
          <ul className="space-y-2">
            {navigation.filter((item) => item.icon !== "directory" || canManageDirectory).map((item) => (
              <li key={item.label}>
                {item.to ? (
                  <NavLink
                    to={item.to}
                    end
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl border px-3 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 ${
                        isActive
                          ? "border-green-200 bg-green-50 text-green-900"
                          : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-green-900"
                      }`
                    }
                  >
                    <MenuIcon name={item.icon} />
                    <span>{item.label}</span>
                  </NavLink>
                ) : (
                  <span
                    aria-disabled="true"
                    className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-sm text-slate-400"
                  >
                    <MenuIcon name={item.icon} />

                    <span className="min-w-0 flex-1">
                      {item.label}
                    </span>

                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
                      Coming soon
                    </span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}