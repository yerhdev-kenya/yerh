// Stephen's track — Platform, People, Ventures.
import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/routing/ProtectedRoute";
import { ADMIN_PORTAL_ROLES, DASHBOARD_ROLES } from "@/app/routes/shared";

import EntrepreneurDashboard from "@/pages/dashboard/EntrepreneurDashboard";
import GuestDashboard from "@/pages/dashboard/GuestDashboard";
import { useAuth } from "@/app/auth-context";
import { ROLE_HOME } from "@/config/roles";

function DashboardRouter() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === "guest_public") {
    return <GuestDashboard />;
  }
  const roleHome = ROLE_HOME[user.role];
  if (roleHome && roleHome !== "/dashboard") {
    return <Navigate to={roleHome} replace />;
  }
  return <EntrepreneurDashboard />;
}

import EntrepreneurIncubation from "@/pages/dashboard/EntrepreneurIncubation";
import MentorDashboard from "@/pages/dashboard/MentorDashboard";
import MentorCourseEditor from "@/pages/dashboard/MentorCourseEditor";
import ComplementorDashboard from "@/pages/dashboard/ComplementorDashboard";
import Projects from "@/pages/projects/Projects";
import ProjectDetail from "@/pages/projects/ProjectDetail";
import Mentorship from "@/pages/mentorship/Mentorship";
import MentorDetail from "@/pages/mentorship/MentorDetail";
import MentorshipWorkspacePage from "@/pages/mentorship/MentorshipWorkspacePage";
import Marketplace from "@/pages/marketplace/Marketplace";
import VentureProfile from "@/pages/marketplace/VentureProfile";
import ProductDetail from "@/pages/marketplace/ProductDetail";
import Network from "@/pages/network/Network";
import Showcase from "@/pages/Showcase";
import PublicMarketplace from "@/pages/public/PublicMarketplace";
import PublicProductDetail from "@/pages/public/PublicProductDetail";
import PublicVentureProfile from "@/pages/public/PublicVentureProfile";

function SmartMarketplace() {
  const { user } = useAuth();
  return user ? <Marketplace /> : <PublicMarketplace />;
}
function SmartProductDetail() {
  const { user } = useAuth();
  return user ? <ProductDetail /> : <PublicProductDetail />;
}
function SmartVentureProfile() {
  const { user } = useAuth();
  return user ? <VentureProfile /> : <PublicVentureProfile />;
}

function SmartCommunity() {
  const { user } = useAuth();
  if (user) return <Navigate to="/network" replace />;
  return <Community />;
}
import OpportunitiesDirectory from "@/pages/opportunities/OpportunitiesDirectory";
import Affiliations from "@/pages/dashboard/Affiliations";
import VentureDiscovery from "@/pages/opportunities/VentureDiscovery";
import PublicOpportunities from "@/pages/PublicOpportunities";
import DashboardOpportunities from "@/pages/dashboard/DashboardOpportunities";
import DashboardOpportunityDetail from "@/pages/dashboard/DashboardOpportunityDetail";
import DashboardAnnouncementDetail from "@/pages/dashboard/DashboardAnnouncementDetail";
import Community from "@/pages/Community";
import InquiriesInbox from "@/pages/dashboard/InquiriesInbox";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminMarketplace from "@/pages/admin/AdminMarketplace";
import AdminApprovals from "@/pages/admin/AdminApprovals";
import AdminMentorship from "@/pages/admin/AdminMentorship";
import AdminPathwayBuilder from "@/pages/admin/AdminPathwayBuilder";
import AdminComplementors from "@/pages/admin/AdminComplementors";
import AdminModeration from "@/pages/admin/AdminModeration";
import AdminAuditLog from "@/pages/admin/AdminAuditLog";
import AdminBlogCms from "@/pages/admin/AdminBlogCms";
import AdminSiteContent from "@/pages/admin/AdminSiteContent";
import AdminNavigation from "@/pages/admin/AdminNavigation";
import AdminPayments from "@/pages/admin/AdminPayments";

export const platformRoutes: RouteObject[] = [
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute roles={[...DASHBOARD_ROLES]}>
        <DashboardRouter />
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/inquiries",
    element: (
      <ProtectedRoute roles={["youth_entrepreneur"]}>
        <InquiriesInbox />
      </ProtectedRoute>
    ),
  },
  {
    path: "/incubation",
    element: (
      <ProtectedRoute roles={["youth_entrepreneur"]}>
        <EntrepreneurIncubation />
      </ProtectedRoute>
    ),
  },
  {
    path: "/mentor",
    element: (
      <ProtectedRoute roles={["mentor"]}>
        <MentorDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: "/complementor",
    element: (
      <ProtectedRoute roles={["complementor"]}>
        <ComplementorDashboard />
      </ProtectedRoute>
    ),
  },

  { path: "/community", element: <SmartCommunity /> },
  { path: "/affiliations", element: <Affiliations /> },
  { path: "/projects", element: <Projects /> },
  { path: "/projects/:id", element: <ProjectDetail /> },

  // Dashboard-internal: Opportunities (reachable by any signed-in user)
  {
    path: "/dashboard/opportunities",
    element: (
      <ProtectedRoute requiresDashboard={false}>
        <DashboardOpportunities />
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/opportunities/:slug",
    element: (
      <ProtectedRoute requiresDashboard={false}>
        <DashboardOpportunityDetail />
      </ProtectedRoute>
    ),
  },

  // Dashboard-internal: Announcement detail (from inbox)
  {
    path: "/dashboard/announcements/:id",
    element: (
      <ProtectedRoute>
        <DashboardAnnouncementDetail />
      </ProtectedRoute>
    ),
  },

  { path: "/mentorship", element: <Mentorship /> },
  { path: "/mentorship/mentor/:id", element: <MentorDetail /> },
  {
    path: "/mentorship/workspace/:matchId",
    element: (
      <ProtectedRoute roles={["youth_entrepreneur", "mentor", "platform_admin", "content_manager"]}>
        <MentorshipWorkspacePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/workspace/:matchId",
    element: (
      <ProtectedRoute roles={["youth_entrepreneur", "mentor", "platform_admin", "content_manager"]}>
        <MentorshipWorkspacePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard/mentor/courses/:id/edit",
    element: (
      <ProtectedRoute roles={["mentor"]}>
        <MentorCourseEditor />
      </ProtectedRoute>
    ),
  },
  { path: "/marketplace", element: <SmartMarketplace /> },
  { path: "/marketplace/product/:id", element: <SmartProductDetail /> },
  { path: "/marketplace/venture/:id", element: <SmartVentureProfile /> },

  { path: "/network", element: <Network /> },
  { path: "/showcase", element: <Showcase /> },
  { path: "/directory/opportunities", element: <OpportunitiesDirectory /> },
  { path: "/venture-discovery", element: <VentureDiscovery /> },
  { path: "/hub-opportunities", element: <PublicOpportunities /> },

  {
    path: "/admin/approvals",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="sys:access_admin_portal">
        <AdminApprovals />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/users",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="user:read">
        <AdminUsers />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/marketplace",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="mkt:listing_moderate">
        <AdminMarketplace />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/mentorship",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="inc:program_manage">
        <AdminMentorship />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/pathway",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="inc:program_manage">
        <AdminPathwayBuilder />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/complementors",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="sys:access_admin_portal">
        <AdminComplementors />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/moderation",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="net:content_moderate">
        <AdminModeration />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/blog",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="cms:manage">
        <AdminBlogCms />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/site-content",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="cms:manage">
        <AdminSiteContent />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/audit-log",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="sys:view_audit_logs">
        <AdminAuditLog />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/navigation",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="cms:manage">
        <AdminNavigation />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/payments",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="cms:manage">
        <AdminPayments />
      </ProtectedRoute>
    ),
  },
];
