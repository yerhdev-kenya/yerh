import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/app/auth-context";
import { AccessibilityProvider } from "@/app/AccessibilityContext";
import { AccessibilityWidget } from "@/components/layout/AccessibilityWidget";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/routing/ProtectedRoute";
import { ScrollRevealProvider } from "@/components/shared/ScrollRevealProvider";

import Landing from "@/pages/Landing";
import AboutUs from "@/pages/AboutUs";
import AuthScreen from "@/pages/AuthScreen";
import ForgotPassword from "@/pages/ForgotPassword";
import Onboarding from "@/pages/Onboarding";
import ContactUs from "@/pages/ContactUs";
import EntrepreneurDashboard from "@/pages/dashboard/EntrepreneurDashboard";
import MentorDashboard from "@/pages/dashboard/MentorDashboard";
import ComplementorDashboard from "@/pages/dashboard/ComplementorDashboard";
import { ScrollToTopButton } from "@/components/yerh/ScrollToTopButton";
import Accelerators from "@/pages/Accelerators";
import PreAccelerator from "@/pages/PreAccelerator";

import Projects from "@/pages/projects/Projects";
import ProjectDetail from "@/pages/projects/ProjectDetail";
import Courses from "@/pages/courses/Courses";
import CourseDetail from "@/pages/courses/CourseDetail";
import CourseQuiz from "@/pages/courses/CourseQuiz";
import Mentorship from "@/pages/mentorship/Mentorship";
import Marketplace from "@/pages/marketplace/Marketplace";
import VentureProfile from "@/pages/marketplace/VentureProfile";
import ProductDetail from "@/pages/marketplace/ProductDetail";
import Events from "@/pages/events/Events";
import PublicEvents from "@/pages/events/PublicEvents";
import MyEvents from "@/pages/events/MyEvents";
import Network from "@/pages/network/Network";
import Resources from "@/pages/resources/Resources";
import MyCertificates from "@/pages/certificates/MyCertificates";
import CertificateView from "@/pages/certificates/CertificateView";
import VerifyCertificate from "@/pages/verify/VerifyCertificate";
import { Toaster } from "@/components/ui/sonner";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminCourses from "@/pages/admin/AdminCourses";
import AdminMarketplace from "@/pages/admin/AdminMarketplace";
import AdminEvents from "@/pages/admin/AdminEvents";
import EventAttendance from "@/pages/admin/EventAttendance";
import Reports from "@/pages/admin/Reports";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";
import AdminApprovals from "@/pages/admin/AdminApprovals";
import AdminMentorship from "@/pages/admin/AdminMentorship";
import AdminComplementors from "@/pages/admin/AdminComplementors";
import AdminModeration from "@/pages/admin/AdminModeration";
import AdminResourcesCms from "@/pages/admin/AdminResourcesCms";
import AdminAuditLog from "@/pages/admin/AdminAuditLog";
import OpportunitiesDirectory from "@/pages/opportunities/OpportunitiesDirectory";
import VentureDiscovery from "@/pages/opportunities/VentureDiscovery";
import PublicCourseCatalog from "@/pages/PublicCourseCatalog";
import PublicOpportunities from "@/pages/PublicOpportunities";
import Blog from "@/pages/Blog";
import BlogPostDetail from "@/pages/BlogPostDetail";
import Newsletter from "@/pages/Newsletter";
import Community from "@/pages/Community";
import EducationHub from "@/pages/EducationHub";
import Help from "@/pages/Help";
import Inbox from "@/pages/Inbox";
import Profile from "@/pages/Profile";
import ApplyOverview from "@/pages/apply/ApplyOverview";
import ApplyInfo from "@/pages/apply/ApplyInfo";
import ApplyForm from "@/pages/apply/ApplyForm";
import AdminBlogCms from "@/pages/admin/AdminBlogCms";
import AdminSiteContent from "@/pages/admin/AdminSiteContent";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const ADMIN_PORTAL_ROLES = ["platform_admin", "content_manager"] as const;

/** Roles that have a dashboard — guests must apply and be approved first. */
const DASHBOARD_ROLES = [
  "youth_entrepreneur",
  "mentor",
  "complementor",
  "content_manager",
  "platform_admin",
] as const;

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <ScrollToTopButton />
      <AccessibilityWidget />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/login" element={<AuthScreen />} />
        <Route path="/register" element={<AuthScreen />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/courses/catalog" element={<PublicCourseCatalog />} />
        <Route path="/hub-opportunities" element={<PublicOpportunities />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPostDetail />} />
        <Route path="/newsletter" element={<Newsletter />} />
        <Route path="/accelerators" element={<Accelerators />} />
        <Route path="/pre-accelerator" element={<PreAccelerator />} />
        <Route path="/community" element={<Community />} />
        <Route path="/education" element={<EducationHub />} />
        <Route path="/help" element={<Help />} />

        {/* Applying for a role — reachable by guests, who have no dashboard yet. */}
        <Route path="/apply" element={<ApplyOverview />} />
        <Route path="/apply/:type" element={<ApplyInfo />} />
        <Route
          path="/apply/:type/form"
          element={
            <ProtectedRoute requiresDashboard={false}>
              <ApplyForm />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={[...DASHBOARD_ROLES]}>
              <EntrepreneurDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inbox"
          element={
            <ProtectedRoute>
              <Inbox />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute requiresDashboard={false}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mentor"
          element={
            <ProtectedRoute roles={["mentor"]}>
              <MentorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/complementor"
          element={
            <ProtectedRoute roles={["complementor"]}>
              <ComplementorDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/admin" element={<Navigate to="/admin/analytics" replace />} />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="me:dashboard_view">
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/approvals"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="sys:access_admin_portal">
              <AdminApprovals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="user:read">
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/courses"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="lms:course_manage">
              <AdminCourses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/marketplace"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="mkt:listing_moderate">
              <AdminMarketplace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/events"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="evt:event_manage">
              <AdminEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/events/:id/attendance"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="evt:attendance_track">
              <EventAttendance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/mentorship"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="inc:program_manage">
              <AdminMentorship />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/complementors"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="sys:access_admin_portal">
              <AdminComplementors />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/moderation"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="net:content_moderate">
              <AdminModeration />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/blog"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="cms:manage">
              <AdminBlogCms />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/site-content"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="cms:manage">
              <AdminSiteContent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/resources"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="res:library_manage">
              <AdminResourcesCms />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="me:report_export">
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/audit-log"
          element={
            <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="sys:view_audit_logs">
              <AdminAuditLog />
            </ProtectedRoute>
          }
        />

        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />

        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:id" element={<CourseDetail />} />
        <Route path="/courses/:id/quiz" element={<CourseQuiz />} />

        <Route path="/mentorship" element={<Mentorship />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/marketplace/:id" element={<ProductDetail />} />
        <Route path="/marketplace/venture/:id" element={<VentureProfile />} />

        <Route path="/events" element={<PublicEvents />} />
        <Route path="/dashboard/events" element={<Events />} />
        <Route path="/events/mine" element={<MyEvents />} />

        <Route path="/network" element={<Network />} />
        <Route path="/opportunities" element={<OpportunitiesDirectory />} />
        <Route path="/venture-discovery" element={<VentureDiscovery />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/certificates" element={<MyCertificates />} />
        <Route path="/certificates/:id" element={<CertificateView />} />
        <Route path="/verify/:id" element={<VerifyCertificate />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export function YerhApp() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="size-10 animate-pulse rounded-full bg-gold" />
      </div>
    );
  }
  return (
    <QueryClientProvider client={queryClient}>
      <AccessibilityProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster richColors position="top-right" />
            <BrowserRouter>
              <ScrollRevealProvider />
              <AppRoutes />
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </AccessibilityProvider>
    </QueryClientProvider>
  );
}
