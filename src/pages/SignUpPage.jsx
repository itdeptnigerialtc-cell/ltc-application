import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout";
import PasswordInput from "../components/ui/PasswordInput";
import { supabase } from "../lib/supabase";

export default function SignUpPage() {
  const submittingRef = useRef(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (submittingRef.current) return;

    setError("");

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (signUpError) throw signUpError;

      setSuccess(
        data.session
          ? "Your account is ready. Continue to sign in."
          : "Your registration request was received. Check your inbox and spam folder for a confirmation email. If you already have an account, sign in instead."
      );

      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err?.message || "Unable to register. Please try again.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Begin your next chapter"
      title="Create your account"
      description="Register to begin your application to the Nigeria Light Training Center."
    >
      {success ? (
        <div className="mt-7">
          <p
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-900"
          >
            {success}
          </p>

          <Link
            to="/signin"
            className="mt-6 block rounded-full bg-green-900 px-6 py-3 text-center text-sm font-semibold text-white hover:bg-green-800"
          >
            Continue to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} aria-busy={loading} className="mt-7">
          {error && (
            <p
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
            >
              {error}
            </p>
          )}

          <fieldset disabled={loading} className="space-y-5">
            <legend className="sr-only">Registration details</legend>

            <div>
              <label
                htmlFor="signup-name"
                className="text-sm font-semibold text-slate-700"
              >
                Full name
              </label>

              <input
                id="signup-name"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={150}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-2 focus:ring-green-800/15"
              />
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-2 focus:ring-green-800/15"
              />
            </div>

            <PasswordInput
              id="signup-password"
              autoComplete="new-password"
              minLength={8}
              hint="Use at least 8 characters. Choose a long, unique password."
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <PasswordInput
              id="signup-confirm-password"
              label="Confirm password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </fieldset>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          to="/signin"
          className="font-semibold text-green-800 underline underline-offset-4"
        >
          Sign In
        </Link>
      </p>

      <p className="mt-5 text-center text-xs leading-6 text-slate-500">
        Creating an account does not guarantee admission.
      </p>
    </AuthLayout>
  );
}