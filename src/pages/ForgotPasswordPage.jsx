import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout";
import { supabase } from "../lib/supabase";

export default function ForgotPasswordPage() {
  const submittingRef = useRef(false);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (submittingRef.current) return;

    submittingRef.current = true;
    setLoading(true);
    setError("");

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });

      if (resetError) throw resetError;

      setSent(true);
    } catch (err) {
      setError(err?.message || "Unable to send the email. Please try again.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Forgot your password?"
      description="Enter your account email address to request a password reset link."
    >
      {sent ? (
        <p
          role="status"
          className="mt-7 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-900"
        >
          If an account exists for this email, you’ll receive a password reset
          link. Check your inbox and spam folder.
        </p>
      ) : (
        <form onSubmit={handleSubmit} aria-busy={loading} className="mt-7">
          {error && (
            <p role="alert" className="mb-5 text-sm leading-6 text-red-700">
              {error}
            </p>
          )}

          <fieldset disabled={loading}>
            <legend className="sr-only">Recovery email</legend>

            <label
              htmlFor="recovery-email"
              className="text-sm font-semibold text-slate-700"
            >
              Email address
            </label>

            <input
              id="recovery-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-2 focus:ring-green-800/15"
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </fieldset>
        </form>
      )}

      <Link
        to="/signin"
        className="mt-6 inline-block text-sm font-semibold text-green-800 underline underline-offset-4"
      >
        Back to Sign In
      </Link>
    </AuthLayout>
  );
}