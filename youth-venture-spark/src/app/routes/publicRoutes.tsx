// Public, auth, and account routes that belong to neither track exclusively.
import type { RouteObject } from "react-router-dom";
import { ProtectedRoute } from "@/components/routing/ProtectedRoute";

import Landing from "@/pages/Landing";
import AboutUs from "@/pages/AboutUs";
import HowItWorks from "@/pages/HowItWorks";
import AuthScreen from "@/pages/AuthScreen";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Onboarding from "@/pages/Onboarding";
import ContactUs from "@/pages/ContactUs";
import Accelerators from "@/pages/Accelerators";
import PreAccelerator from "@/pages/PreAccelerator";
import Blog from "@/pages/Blog";
import BlogPostDetail from "@/pages/BlogPostDetail";
import Newsletter from "@/pages/Newsletter";
import Help from "@/pages/Help";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import Inbox from "@/pages/Inbox";
import Profile from "@/pages/Profile";
import ApplyOverview from "@/pages/apply/ApplyOverview";
import ApplyInfo from "@/pages/apply/ApplyInfo";
import ApplyForm from "@/pages/apply/ApplyForm";
import NotFound from "@/pages/NotFound";
import PublicMarketplace from "@/pages/public/PublicMarketplace";
import PublicProductDetail from "@/pages/public/PublicProductDetail";
import PublicVentureProfile from "@/pages/public/PublicVentureProfile";
import PublicOpportunitiesList from "@/pages/opportunities/PublicOpportunitiesList";
import PublicOpportunityDetail from "@/pages/opportunities/PublicOpportunityDetail";
import PublicAnnouncementDetail from "@/pages/announcements/PublicAnnouncementDetail";

export const publicRoutes: RouteObject[] = [
  { path: "/", element: <Landing /> },
  { path: "/about", element: <AboutUs /> },
  { path: "/how-it-works", element: <HowItWorks /> },
  { path: "/contact", element: <ContactUs /> },
  { path: "/login", element: <AuthScreen /> },
  { path: "/register", element: <AuthScreen /> },
  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "/reset-password", element: <ResetPassword /> },
  { path: "/onboarding", element: <Onboarding /> },
  { path: "/blog", element: <Blog /> },
  { path: "/blog/:slug", element: <BlogPostDetail /> },
  { path: "/newsletter", element: <Newsletter /> },
  { path: "/opportunities", element: <PublicOpportunitiesList /> },
  { path: "/opportunities/:slug", element: <PublicOpportunityDetail /> },
  { path: "/announcements/:id", element: <PublicAnnouncementDetail /> },
  { path: "/accelerators", element: <Accelerators /> },
  { path: "/pre-accelerator", element: <PreAccelerator /> },
  { path: "/help", element: <Help /> },
  { path: "/privacy", element: <PrivacyPolicy /> },
  { path: "/terms", element: <TermsOfService /> },

  // Applying for a role ?" reachable by guests, who have no dashboard yet.
  { path: "/apply", element: <ApplyOverview /> },
  { path: "/apply/:type", element: <ApplyInfo /> },
  {
    path: "/apply/:type/form",
    element: (
      <ProtectedRoute requiresDashboard={false}>
        <ApplyForm />
      </ProtectedRoute>
    ),
  },

  {
    path: "/inbox",
    element: (
      <ProtectedRoute>
        <Inbox />
      </ProtectedRoute>
    ),
  },
  {
    path: "/profile",
    element: (
      <ProtectedRoute requiresDashboard={false}>
        <Profile />
      </ProtectedRoute>
    ),
  },

  { path: "*", element: <NotFound /> },
];
