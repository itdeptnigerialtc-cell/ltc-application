import ChurchDirectoryPage from "../pages/ChurchDirectoryPage";

import { Link, Route, Routes } from "react-router-dom";

import LandingPage from "../pages/LandingPage";
import SignUpPage from "../pages/SignUpPage";
import SignInPage from "../pages/SignInPage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import CandidateDashboard from "../pages/CandidateDashboard";
import CandidateApplication from "../pages/CandidateApplication";
import CandidateNotifications from "../pages/CandidateNotifications";
import AboutPage from "../pages/AboutPage";
import HelpSupportPage from "../pages/HelpSupportPage";
import AdminDashboard from "../pages/AdminDashboard";
import ActivitiesPage from "../pages/ActivitiesPage";
import FaqPage from "../pages/FaqPage";

import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/signup" element={<SignUpPage />} />
      <Route path="/signin" element={<SignInPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/support" element={<HelpSupportPage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/activities" element={<ActivitiesPage />} />

      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />

      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["ltc_admin"]} />}>
          <Route
            path="/admin/church-directory"
            element={<ChurchDirectoryPage />}
          />
        </Route>
        <Route
          element={
            <RoleRoute allowedRoles={["candidate"]} />
          }
        >
          <Route
            path="/candidate/dashboard"
            element={<CandidateDashboard />}
          />

          <Route
            path="/candidate/application"
            element={<CandidateApplication />}
          />

          <Route
            path="/candidate/notifications"
            element={<CandidateNotifications />}
          />
        </Route>

        <Route
          element={
            <RoleRoute
              allowedRoles={["ltc_admin", "super_admin"]}
            />
          }
        >
          <Route
            path="/admin/dashboard"
            element={
              <AdminDashboard section="applications" />
            }
          />

          <Route
            path="/admin/interviews"
            element={
              <AdminDashboard section="interviews" />
            }
          />

          <Route
            path="/admin/admitted"
            element={
              <AdminDashboard section="admitted" />
            }
          />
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
