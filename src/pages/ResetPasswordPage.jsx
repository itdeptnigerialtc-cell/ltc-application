import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout";
import PasswordInput from "../components/ui/PasswordInput";
import useAuth from "../hooks/useAuth";
import { supabase } from "../lib/supabase";

export default function ResetPasswordPage() {
  const {
    user,
    loading: authLoading,
    isPasswordRecovery,
    finishPasswordRecovery,
  } = useAuth();

  const submittingRef = useRef(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (submittingRef.current) return;

    setError("");

    if (!user || !isPasswordRecovery) {
      setError("Please open a valid password reset link from your email.");
      return;
    }

    if (password.length < 8) {
      setError("Use at least 8 characters for your new password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) throw updateError;

      setPassword("");
      setConfirmPassword("");
      setUpdated(true);
      finishPasswordRecovery();
    } catch (err) {
      setError(err?.message || "Unable to update your password.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Set a new password"
      description="Choose a strong password you haven’t used elsewhere."
    >
      {updated ? (
        <div className="mt-7">
          <p
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-900"
          >
            Your password has been updated successfully.
          </p>

          <Link
            to="/candidate/dashboard"
            className="mt-6 block rounded-full bg-green-900 px-6 py-3 text-center text-sm font-semibold text-white hover:bg-green-800"
          >
            Continue to Dashboard
          </Link>
        </div>
      ) : authLoading ? (
        <p role="status" className="mt-7 text-sm text-slate-600">
          Checking your recovery link...
        </p>
      ) : !user || !isPasswordRecovery ? (
        <div className="mt-7">
          <p role="status" className="text-sm leading-7 text-slate-600">
            Open the password reset link from your email. If the link has expired
            or this page was refreshed, request a new link.
          </p>

          <Link
            to="/forgot-password"
            className="mt-5 inline-block font-semibold text-green-800 underline underline-offset-4"
          >
            Request a new reset link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} aria-busy={loading} className="mt-7">
          {error && (
            <p role="alert" className="mb-5 text-sm leading-6 text-red-700">
              {error}
            </p>
          )}

          <fieldset disabled={loading} className="space-y-5">
            <legend className="sr-only">New password</legend>

            <PasswordInput
              id="reset-password"
              label="New password"
              autoComplete="new-password"
              minLength={8}
              hint="Use at least 8 characters."
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <PasswordInput
              id="reset-confirm-password"
              label="Confirm new password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </fieldset>
        </form>
      )}
    </AuthLayout>
  );
}