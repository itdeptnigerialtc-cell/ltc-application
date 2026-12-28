import { useEffect, useState } from "react";
import { Link, Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

export default function RoleRoute({ allowedRoles }) {
  const { user } = useAuth();
  const userId = user?.id;

  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;
    setResult(null);

    async function loadRole() {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", userId)
          .single();

        if (error) throw error;

        if (!cancelled) {
          setResult({ userId, role: data.role });
        }
      } catch {
        if (!cancelled) {
          setResult({ userId, error: true });
        }
      }
    }

    loadRole();

    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  if (!userId) {
    return <Navigate to="/signin" replace />;
  }

  if (!result || result.userId !== userId) {
    return (
      <p role="status" className="p-8 text-sm text-slate-600">
        Checking account access...
      </p>
    );
  }

  if (result.error) {
    return (
      <main className="mx-auto max-w-lg px-6 py-20">
        <h1 className="text-xl font-semibold text-green-900">
          Unable to check your access
        </h1>

        <p role="alert" className="mt-3 text-sm text-slate-600">
          We could not load your account role. Please try again.
        </p>

        <button
          type="button"
          onClick={() => setAttempt((value) => value + 1)}
          className="mt-5 rounded-full bg-green-900 px-5 py-3 text-sm font-semibold text-white"
        >
          Try Again
        </button>
      </main>
    );
  }

  if (!allowedRoles.includes(result.role)) {
    const home = ["ltc_admin", "super_admin"].includes(result.role)
      ? "/admin/dashboard"
      : result.role === "candidate"
        ? "/candidate/dashboard"
        : "/";

    return (
      <main className="mx-auto max-w-lg px-6 py-20">
        <h1 className="text-2xl font-bold text-green-900">
          Access restricted
        </h1>

        <p role="alert" className="mt-3 text-sm text-slate-600">
          Your account does not have permission to open this page.
        </p>

        <Link
          to={home}
          className="mt-5 inline-block font-semibold text-green-800 underline"
        >
          Return to your dashboard
        </Link>
      </main>
    );
  }

  return <Outlet />;
}