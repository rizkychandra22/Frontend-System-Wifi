import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes, Navigate, Outlet } from "react-router-dom";
import { AppLayout } from "./layouts/app";
import { WebLayout } from "./layouts/web";
import { PageLoader } from "@/components/common/page-loader";
import { ErrorBoundary } from "@/components/common/error-boundary";
import { Toaster } from "@/components/ui/sonner";
import { getUserData } from "@/lib/auth-utils";
import "./App.css";

// Lazy Load (Public Web, Auth, Dashboard, Admin, Employee, Customer)
const HomePage = lazy(() => import("@/pages/web/home-page"));
const AboutPage = lazy(() => import("@/pages/web/about-page"));
const ActivityPage = lazy(() => import("@/pages/web/activity-page"));
const ContactPage = lazy(() => import("@/pages/web/contact-page"));
const LoginPage = lazy(() => import("@/pages/app/auth/login-page"));
const DashboardPage = lazy(() => import("@/pages/app/dashboard-page"));
const UserPage = lazy(() => import("@/pages/app/user-page"));
const WifiPackagesPage = lazy(() => import("@/pages/app/wifi-package-page"));
const PaymentPage = lazy(() => import("@/pages/app/payment-page"));
const AttendancePage = lazy(() => import("@/pages/app/attendance-page"));
const OvertimePage = lazy(() => import("@/pages/app/overtime-page"));
const AllowancePage = lazy(() => import("@/pages/app/allowance-page"));
const PayrollPage = lazy(() => import("@/pages/app/payroll-page"));
const PaymentReportPage = lazy(() => import("@/pages/app/payment-report-page"));
const AttendanceReportPage = lazy(() => import("@/pages/app/attendance-report-page"));
const SubscriptionPage = lazy(() => import("@/pages/app/subscription-page"));
const AccountPage = lazy(() => import("@/pages/app/mobile/account-page"));

// Protected Route Guard
const ProtectedRouteGroup = ({ allowedRoles }: { allowedRoles: string[] }) => {
  const user = getUserData();
  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
};

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Web Routes */}
          <Route
            element={
              <Suspense fallback={<PageLoader variant="web" />}>
                <ErrorBoundary variant="web">
                  <WebLayout />
                </ErrorBoundary>
              </Suspense>
            }
          >
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/subscription" element={<SubscriptionPage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Auth Route */}
          <Route
            path="/login"
            element={
              <ErrorBoundary variant="app">
                <LoginPage />
              </ErrorBoundary>
            }
          />

          {/* Protected Routes */}
          <Route
            element={
              <Suspense fallback={<PageLoader variant="dashboard" />}>
                <ErrorBoundary variant="app">
                  <AppLayout />
                </ErrorBoundary>
              </Suspense>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />

            {/* Admin Routes */}
            <Route element={<ProtectedRouteGroup allowedRoles={["admin"]} />}>
              <Route path="/dashboard/users" element={<UserPage />} />
              <Route path="/dashboard/wifi-packages" element={<WifiPackagesPage />} />
              <Route path="/dashboard/payments" element={<PaymentPage />} />
              <Route path="/dashboard/attendance" element={<AttendancePage />} />
              <Route path="/dashboard/overtime" element={<OvertimePage />} />
              <Route path="/dashboard/allowances" element={<AllowancePage />} />
              <Route path="/dashboard/payroll-slip" element={<PayrollPage />} />
              <Route path="/dashboard/payments/report" element={<PaymentReportPage />} />
              <Route path="/dashboard/attendance/report" element={<AttendanceReportPage />} />
            </Route>

            {/* Employee Routes */}
            <Route element={<ProtectedRouteGroup allowedRoles={["employee"]} />}>
              <Route path="/attendance/record" element={<AttendancePage />} />
              <Route
                path="/attendance/history"
                element={<Navigate to="/attendance/record" replace />}
              />
              <Route path="/employee/payments" element={<PaymentPage />} />
              <Route path="/employee/add-customers" element={<UserPage />} />
              <Route path="/employee/overtime" element={<OvertimePage />} />
              <Route path="/employee/allowances" element={<AllowancePage />} />
              <Route path="/employee/payroll-slip" element={<PayrollPage />} />
            </Route>

            {/* Customer Routes */}
            <Route element={<ProtectedRouteGroup allowedRoles={["customer"]} />}>
              <Route path="/subscriptions" element={<SubscriptionPage />} />
              <Route path="/billing-history" element={<PaymentPage />} />
              <Route path="/account" element={<AccountPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
