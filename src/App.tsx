import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import LandingPage from "./pages/LandingPage";
import DashboardLayout from "@/components/DashboardLayout";
import PublicLayout from "@/components/PublicLayout";
import ErrorBoundary from "@/components/ErrorBoundary";
import Sidebar from "@/components/Sidebar";
import Share from "./pages/Share";

// Lazy load dashboard components for faster initial load
const MyTwin = lazy(() => import("./pages/dashboard/MyTwin"));
import TwinCourses from "./pages/dashboard/TwinCourses";
const CourseDetail = lazy(() => import("./pages/dashboard/CourseDetail"));
const CourseContent = lazy(() => import("./pages/dashboard/CourseContent"));
const Milestones = lazy(() => import("./pages/dashboard/Milestones"));
const Analytics = lazy(() => import("./pages/dashboard/Analytics"));
const CompletedTasks = lazy(() => import("./pages/dashboard/CompletedTasks"));
const Settings = lazy(() => import("./pages/dashboard/Settings"));
const TestPage = lazy(() => import("./pages/dashboard/TestPage"));

// Import all original marketing pages
import Index from "./pages/Index";
import StudentTwin from "./pages/StudentTwin";
import AboutUs from "./pages/AboutUs";
import TrainYourTwin from "./pages/TrainYourTwin";
import VisionMission from "./pages/VisionMission";
import AdultTwin from "./pages/AdultTwin";
import ProfessionalTwin from "./pages/ProfessionalTwin";
import TwinWorkbench from "./pages/TwinWorkbench";
import EducationSystem from "./pages/EducationSystem";
import StudentProgram from "./pages/StudentProgram";
import AdultFastTrack from "./pages/AdultFastTrack";
import ContactUs from "./pages/ContactUs";
import BlogAdmin from "./pages/BlogAdmin";
import TwinShowcase from "./pages/TwinShowcase";
import Verification from "./pages/Verification";
import PlaceholderPage from "./pages/PlaceholderPage";
import NotFound from "./pages/NotFound";
import EnterpriseWaitingList from "@/components/EnterpriseWaitingList";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import PaymentResponse from "./pages/PaymentResponse";

const queryClient = new QueryClient();

// Helper to wrap pages with PublicLayout for marketing routes
const withPublicLayout = (Component: React.ComponentType<any>) => (
  <PublicLayout>
    <Component />
  </PublicLayout>
);

const AppRoutes = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-logo-teal border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Consolidated routes for both authenticated and non-authenticated users
  return (
    <Routes>
      {/* Marketing routes wrapped with PublicLayout */}
      <Route path="/" element={withPublicLayout(Index)} />

      {/* Authentication pages */}
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Share page for shared twin content */}
      <Route path="/share/:token" element={<Share />} />
      <Route path="/user-reflection/user/twin/:token" element={<Share />} />

      {/* Payment response page for payment gateway redirects */}
      <Route path="/payment/response" element={<PaymentResponse />} />

      {/* Legacy login route redirects to signin for backward compatibility */}
      <Route path="/login" element={<Navigate to="/signin" replace />} />

      {/* Dashboard redirect for compatibility */}
      <Route path="/dashboard" element={<Navigate to="/train-your-twin-app" replace />} />
      <Route path="/dashboard/*" element={<Navigate to="/train-your-twin-app" replace />} />

      {/* Train Your Twin app - conditional access based on authentication */}
      {user ? (
        <Route
          path="/train-your-twin-app/*"
          element={
            <DashboardLayout>
              <ErrorBoundary>
              <Suspense fallback={
                <div className="flex items-center justify-center min-h-[50vh]">
                  <div className="w-8 h-8 border-2 border-logo-teal border-t-transparent rounded-full animate-spin"></div>
                </div>
              }>
                <Routes>
                  <Route path="/" element={<MyTwin />} />
                  <Route path="courses" element={<TwinCourses />} />
                  <Route path="courses/:courseId" element={<CourseDetail />} />
                  <Route path="courses/:courseId/content" element={<CourseContent />} />
                  <Route path="milestones" element={<Milestones />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="completed-tasks" element={<CompletedTasks />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="test" element={<TestPage />} />
                </Routes>
              </Suspense>
              </ErrorBoundary>
            </DashboardLayout>
          }
        />
      ) : (
        <Route path="/train-your-twin-app" element={<Navigate to="/signin" replace />} />
      )}

      {/* Marketing routes - accessible to all users */}
      <Route path="/marketing" element={withPublicLayout(Index)} />
      <Route path="/products/student-twin" element={withPublicLayout(StudentTwin)} />
      <Route path="/products/adult-twin" element={withPublicLayout(AdultTwin)} />
      <Route path="/products/enterprise-twin" element={withPublicLayout(ProfessionalTwin)} />
      <Route path="/products/twin-workbench" element={withPublicLayout(TwinWorkbench)} />
      <Route path="/education" element={withPublicLayout(EducationSystem)} />
      <Route path="/education/student-program" element={withPublicLayout(StudentProgram)} />
      <Route path="/education/adult-program" element={withPublicLayout(AdultFastTrack)} />
      <Route path="/company/about" element={withPublicLayout(AboutUs)} />
      <Route path="/company/vision" element={withPublicLayout(VisionMission)} />
      <Route path="/contact" element={withPublicLayout(ContactUs)} />
      <Route path="/train-your-twin" element={withPublicLayout(TrainYourTwin)} />
      <Route path="/twin-showcase" element={withPublicLayout(TwinShowcase)} />
      <Route path="/verification" element={withPublicLayout(Verification)} />
      <Route path="/enterprise-waiting-list" element={<PublicLayout><EnterpriseWaitingList /></PublicLayout>} />

      {/* Blog Pages */}
      <Route
        path="/blog/future-of-personal-ai"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="The Future of Personal AI"
              description="Why owning your AI Twin matters more than renting AI tools from big tech companies."
            />
          </PublicLayout>
        }
      />
      <Route
        path="/blog/education-revolution"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="Education Revolution"
              description="How AI Twins are transforming classrooms and making learning truly personalized."
            />
          </PublicLayout>
        }
      />
      <Route
        path="/blog/enterprise-intelligence"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="Enterprise Intelligence"
              description="How organizations can embody their vision and culture through AI Twins."
            />
          </PublicLayout>
        }
      />

      {/* Legal Pages */}
      <Route
        path="/terms"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="Terms of Service"
              description="Legal terms for using AnansiAI Twin training services."
            />
          </PublicLayout>
        }
      />
      <Route
        path="/privacy"
        element={
          <PublicLayout>
            <PlaceholderPage
              title="Privacy Policy"
              description="How we protect and handle your personal and Twin training data."
            />
          </PublicLayout>
        }
      />

      {/* Admin Pages */}
      <Route path="/admin/blog" element={withPublicLayout(BlogAdmin)} />

      {/* Catch-all */}
      <Route path="*" element={withPublicLayout(NotFound)} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
