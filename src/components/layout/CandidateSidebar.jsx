
import { NavLink } from "react-router-dom";
import { useNotifications } from "../../context/NotificationProvider";

export default function CandidateSidebar() {
  const { unreadCount } = useNotifications();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 ${
      isActive
        ? "bg-green-50 text-green-900"
        : "text-slate-600 hover:bg-slate-50 hover:text-green-900"
    }`;

  return (
    <aside className="border-b border-slate-200 bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="px-5 py-6">
        <p className="px-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
          Applicant Portal
        </p>

        <nav aria-label="Candidate navigation" className="mt-5 space-y-2">
          <NavLink
            to="/candidate/dashboard"
            end
            className={linkClass}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 shrink-0"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
              <path d="M14 2v6h6M8 12h8M8 16h5" />
            </svg>

            Application Status
          </NavLink>

          <NavLink
            to="/candidate/notifications"
            className={linkClass}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 shrink-0"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>

            <span className="flex-1">Notifications</span>

            {unreadCount > 0 && (
              <span className="flex min-w-6 h-6 items-center justify-center rounded-full bg-green-700 px-2 text-xs font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </NavLink>
        </nav>
      </div>
    </aside>
  );
}
