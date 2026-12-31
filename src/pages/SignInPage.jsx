
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout";
import PasswordInput from "../components/ui/PasswordInput";
import { supabase } from "../lib/supabase";

const DASHBOARD_BY_ROLE = {
  candidate: "/candidate/dashboard",
  ltc_admin: "/admin/dashboard",
  super_admin: "/admin/dashboard",
};

export default function SignInPage() {
  const navigate = useNavigate();
  const submittingRef = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (submittingRef.current) return;

    submittingRef.current = true;
    setLoading(true);
    setError("");

    try {
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError) throw signInError;

      if (!data.user?.id || !data.session) {
        throw new Error(
          "Your sign-in could not be completed. Please try again."
        );
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

      if (profileError) {
        throw new Error(
          "You signed in, but we could not load your account role. Please try signing in again."
        );
      }

      const destination = Object.hasOwn(
        DASHBOARD_BY_ROLE,
        profile?.role
      )
        ? DASHBOARD_BY_ROLE[profile.role]
        : null;

      if (!destination) {
        throw new Error(
          "A dashboard is not available for your account role yet. Please contact Nigeria LTC Admissions."
        );
      }

      navigate(destination, { replace: true });
    } catch (err) {
      setError(
        err?.message || "Unable to sign in. Please try again."
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to your account"
      description="Continue your journey with the Nigeria Light Training Center."
    >
      <form
        onSubmit={handleSubmit}
        aria-busy={loading}
        className="mt-7"
      >
        {error && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
          >
            {error}
          </p>
        )}

        <fieldset disabled={loading} className="space-y-5">
          <legend className="sr-only">
            Sign-in details
          </legend>

          <div>
            <label
              htmlFor="signin-email"
              className="text-sm font-semibold text-slate-700"
            >
              Email address
            </label>

            <input
              id="signin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-2 focus:ring-green-800/15"
            />
          </div>

          <PasswordInput
            id="signin-password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </fieldset>
      </form>

      <div className="mt-5 text-right">
        <Link
          to="/forgot-password"
          className="text-sm font-semibold text-green-800 underline underline-offset-4"
        >
          Forgot password?
        </Link>
      </div>

      <p className="mt-6 border-t border-slate-100 pt-6 text-center text-sm text-slate-600">
        Get started with Nigeria LTC?{" "}
        <Link
          to="/signup"
          className="font-semibold text-green-800 underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
