import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "@/app/auth-context";
import { ProgressProvider } from "@/app/progress-context";
import { AccessibilityProvider } from "@/app/AccessibilityContext";
import { AccessibilityWidget } from "@/components/layout/AccessibilityWidget";
import { TooltipProvider } from "@/components/ui/tooltip";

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
import OpportunitiesDirectory from "@/pages/opportunities/OpportunitiesDirectory";
import VentureDiscovery from "@/pages/opportunities/VentureDiscovery";
import PublicCourseCatalog from "@/pages/PublicCourseCatalog";
import PublicOpportunities from "@/pages/PublicOpportunities";
import Blog from "@/pages/Blog";
import Newsletter from "@/pages/Newsletter";
import NotFound from "@/pages/NotFound";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function LocalStorageCleaner() {
  useEffect(() => {
    localStorage.removeItem("yerh_cms_data");
  }, []);
  return null;
}

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <LocalStorageCleaner />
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
        <Route path="/newsletter" element={<Newsletter />} />
        <Route path="/accelerators" element={<Accelerators />} />
        <Route path="/pre-accelerator" element={<PreAccelerator />} />

        <Route path="/dashboard" element={<EntrepreneurDashboard />} />
        <Route path="/mentor" element={<MentorDashboard />} />
        <Route path="/complementor" element={<ComplementorDashboard />} />
        
        <Route path="/admin" element={<Navigate to="/admin/analytics" replace />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/courses" element={<AdminCourses />} />
        <Route path="/admin/marketplace" element={<AdminMarketplace />} />
        <Route path="/admin/events" element={<AdminEvents />} />
        <Route path="/admin/events/:id/attendance" element={<EventAttendance />} />
        <Route path="/admin/reports" element={<Reports />} />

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
    <AccessibilityProvider>
      <AuthProvider>
        <ProgressProvider>
          <TooltipProvider>
            <Toaster richColors position="top-right" />
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </TooltipProvider>
        </ProgressProvider>
      </AuthProvider>
    </AccessibilityProvider>
  );
}
