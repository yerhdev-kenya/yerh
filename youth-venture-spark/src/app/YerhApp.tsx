import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "@/app/auth-context";
import { CmsProvider } from "@/app/CmsContext";
import Landing from "@/pages/Landing";
import AboutUs from "@/pages/AboutUs";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import Onboarding from "@/pages/Onboarding";
import EntrepreneurDashboard from "@/pages/dashboard/EntrepreneurDashboard";
import MentorDashboard from "@/pages/dashboard/MentorDashboard";
import ComplementorDashboard from "@/pages/dashboard/ComplementorDashboard";

import Projects from "@/pages/projects/Projects";
import ProjectDetail from "@/pages/projects/ProjectDetail";
import Courses from "@/pages/courses/Courses";
import CourseDetail from "@/pages/courses/CourseDetail";
import AdminCms from "@/pages/admin/AdminCms";
import Mentorship from "@/pages/mentorship/Mentorship";
import Marketplace from "@/pages/marketplace/Marketplace";
import VentureProfile from "@/pages/marketplace/VentureProfile";
import Events from "@/pages/events/Events";
import Network from "@/pages/network/Network";
import Resources from "@/pages/resources/Resources";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminCourses from "@/pages/admin/AdminCourses";
import AdminMarketplace from "@/pages/admin/AdminMarketplace";
import AdminEvents from "@/pages/admin/AdminEvents";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";
import OpportunitiesDirectory from "@/pages/opportunities/OpportunitiesDirectory";
import VentureDiscovery from "@/pages/opportunities/VentureDiscovery";
import NotFound from "@/pages/NotFound";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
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
    <BrowserRouter>
      <ScrollToTop />
      <CmsProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/onboarding" element={<Onboarding />} />

            <Route path="/admin/cms" element={<AdminCms />} />

          <Route path="/dashboard" element={<EntrepreneurDashboard />} />
          <Route path="/mentor" element={<MentorDashboard />} />
          <Route path="/complementor" element={<ComplementorDashboard />} />
          <Route path="/admin" element={<Navigate to="/admin/analytics" replace />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/courses" element={<AdminCourses />} />
          <Route path="/admin/marketplace" element={<AdminMarketplace />} />
          <Route path="/admin/events" element={<AdminEvents />} />

          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/mentorship" element={<Mentorship />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/marketplace/venture/:id" element={<VentureProfile />} />
          <Route path="/events" element={<Events />} />
          <Route path="/network" element={<Network />} />
          <Route path="/opportunities" element={<OpportunitiesDirectory />} />
          <Route path="/venture-discovery" element={<VentureDiscovery />} />
          <Route path="/resources" element={<Resources />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </CmsProvider>
    </BrowserRouter>
  );
}
