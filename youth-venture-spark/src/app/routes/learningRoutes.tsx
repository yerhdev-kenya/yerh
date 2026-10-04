// Andrew's track — Learn, Attend, Certify, Measure.
import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/routing/ProtectedRoute";
import { ADMIN_PORTAL_ROLES } from "@/app/routes/shared";

import Courses from "@/pages/courses/Courses";
import CourseDetail from "@/pages/courses/CourseDetail";
import CourseQuiz from "@/pages/courses/CourseQuiz";
import Events from "@/pages/events/Events";
import PublicEvents from "@/pages/events/PublicEvents";
import MyEvents from "@/pages/events/MyEvents";
import MyCertificates from "@/pages/certificates/MyCertificates";
import CertificateView from "@/pages/certificates/CertificateView";
import VerifyCertificate from "@/pages/verify/VerifyCertificate";
import EducationHub from "@/pages/EducationHub";
import Resources from "@/pages/resources/Resources";
import AdminCourses from "@/pages/admin/AdminCourses";
import AdminEvents from "@/pages/admin/AdminEvents";
import EventAttendance from "@/pages/admin/EventAttendance";
import AdminOpportunitiesList from "@/pages/admin/AdminOpportunitiesList";
import AdminOpportunityEditor from "@/pages/admin/AdminOpportunityEditor";
import EventAnalytics from "@/pages/admin/EventAnalytics";
import Reports from "@/pages/admin/Reports";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";
import AdminResourcesCms from "@/pages/admin/AdminResourcesCms";

import { useAuth } from "@/app/auth-context";

function SmartEvents() {
  const { user } = useAuth();
  return user ? <Events /> : <PublicEvents />;
}

export const learningRoutes: RouteObject[] = [
  { path: "/education", element: <EducationHub /> },
  { path: "/resources", element: <Resources /> },
  { path: "/resources/:id", element: <Resources /> },

  { path: "/courses", element: <Courses /> },
  { path: "/courses/:id", element: <CourseDetail /> },
  { path: "/courses/:id/quiz", element: <CourseQuiz /> },

  { path: "/events", element: <SmartEvents /> },
  { path: "/dashboard/events", element: <Navigate to="/events" replace /> },
  { path: "/events/mine", element: <MyEvents /> },

  { path: "/certificates", element: <MyCertificates /> },
  { path: "/certificates/:id", element: <CertificateView /> },
  { path: "/verify/:id", element: <VerifyCertificate /> },

  { path: "/admin", element: <Navigate to="/admin/analytics" replace /> },
  {
    path: "/admin/analytics",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="me:dashboard_view">
        <AdminAnalytics />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/courses",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="lms:course_manage">
        <AdminCourses />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/events",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="evt:event_manage">
        <AdminEvents />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/events/:id/attendance",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="evt:attendance_track">
        <EventAttendance />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/events/:id/analytics",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="evt:event_manage">
        <EventAnalytics />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/resources",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="res:library_manage">
        <AdminResourcesCms />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/opportunities",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="opportunities.manage">
        <AdminOpportunitiesList />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/opportunities/:id",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="opportunities.manage">
        <AdminOpportunityEditor />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin/reports",
    element: (
      <ProtectedRoute roles={[...ADMIN_PORTAL_ROLES]} permission="me:report_export">
        <Reports />
      </ProtectedRoute>
    ),
  },
];
