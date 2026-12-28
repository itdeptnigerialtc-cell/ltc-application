import { Link, Route, Routes } from "react-router-dom";

import LandingPage from "../pages/LandingPage";
import SignUpPage from "../pages/SignUpPage";
import SignInPage from "../pages/SignInPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import CandidateDashboard from "../pages/CandidateDashboard";
import CandidateApplication from "../pages/CandidateApplication";
import AboutPage from "../pages/AboutPage";
import HelpSupportPage from "../pages/HelpSupportPage";
import AdminDashboard from "../pages/AdminDashboard";
import ActivitiesPage from "../pages/ActivitiesPage";

import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

// Temporary screen until we add the Admissions application queue.
function AdmissionsSetupPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16">
      <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 sm:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
          LTC Admissions
        </p>

        <h1 className="mt-4 font-serif text-3xl font-bold text-green-900">
          Admissions dashboard setup
        </h1>

        <p className="mt-5 text-sm leading-7 text-slate-600">
          Your staff account has access to this route. The application queue
          will be added in the next development step.
        </p>

        <Link
          to="/"
          className="mt-6 inline-block font-semibold text-green-800 underline"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route path="/signin" element={<SignInPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/support" element={<HelpSupportPage />} />
      <Route path="/activities" element={<ActivitiesPage />} />

      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["candidate"]} />}>
          <Route path="/candidate/dashboard" element={<CandidateDashboard />} />

          <Route
            path="/candidate/application"
            element={<CandidateApplication />}
          />
        </Route>

        <Route
          element={<RoleRoute allowedRoles={["ltc_admin", "super_admin"]} />}
        >
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={
          <main className="px-6 py-20 text-center">
            <h1 className="text-2xl font-bold text-green-900">
              Page not found
            </h1>

            <Link
              to="/"
              className="mt-5 inline-block font-semibold text-green-800 underline"
            >
              Return home
            </Link>
          </main>
        }
      />
    </Routes>
  );
}
