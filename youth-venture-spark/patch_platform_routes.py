import re

with open("src/app/routes/platformRoutes.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Replace EntrepreneurDashboard import with a Wrapper
replacement = """import EntrepreneurDashboard from "@/pages/dashboard/EntrepreneurDashboard";
import GuestDashboard from "@/pages/dashboard/GuestDashboard";
import { useAuth } from "@/app/auth-context";

function DashboardRouter() {
  const { user } = useAuth();
  if (user?.role === "guest_public") {
    return <GuestDashboard />;
  }
  return <EntrepreneurDashboard />;
}
"""

content = content.replace('import EntrepreneurDashboard from "@/pages/dashboard/EntrepreneurDashboard";', replacement)

# Replace the element in /dashboard route
route_replacement = """  {
    path: "/dashboard",
    element: (
      <ProtectedRoute roles={[...DASHBOARD_ROLES]}>
        <DashboardRouter />
      </ProtectedRoute>
    ),
  },"""

content = re.sub(r'\{\s*path: "/dashboard",\s*element: \(\s*<ProtectedRoute roles=\{\[\.\.\.DASHBOARD_ROLES\]\}>\s*<EntrepreneurDashboard />\s*</ProtectedRoute>\s*\),\s*\},', route_replacement, content, flags=re.DOTALL)

with open("src/app/routes/platformRoutes.tsx", "w", encoding="utf-8") as f:
    f.write(content)
