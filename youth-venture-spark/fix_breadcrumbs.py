import re

def fix_breadcrumbs():
    # Fix MentorDetail.tsx
    with open("src/pages/mentorship/MentorDetail.tsx", "r", encoding="utf-8") as f:
        content = f.read()
    
    if "useAuth" not in content:
        content = content.replace('import { useParams, Link } from "react-router-dom";', 'import { useParams, Link } from "react-router-dom";\nimport { useAuth } from "@/app/auth-context";\nimport { ROLE_HOME } from "@/config/roles";')
    
    if "const { user } = useAuth();" not in content:
        content = content.replace('const { id } = useParams<{ id: string }>();', 'const { id } = useParams<{ id: string }>();\n  const { user } = useAuth();')
    
    content = content.replace(
        '<BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>',
        '<BreadcrumbLink href={user ? ROLE_HOME[user.role] : "/"}>{user?.role === "mentor" ? "Mentor Hub" : "Dashboard"}</BreadcrumbLink>'
    )
    
    with open("src/pages/mentorship/MentorDetail.tsx", "w", encoding="utf-8") as f:
        f.write(content)

    # Fix Mentorship.tsx
    with open("src/pages/mentorship/Mentorship.tsx", "r", encoding="utf-8") as f:
        content = f.read()
        
    if "ROLE_HOME" not in content:
        content = content.replace('import { useAuth } from "@/app/auth-context";', 'import { useAuth } from "@/app/auth-context";\nimport { ROLE_HOME } from "@/config/roles";')
        
    content = content.replace(
        '<BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>',
        '<BreadcrumbLink href={user ? ROLE_HOME[user.role] : "/"}>{user?.role === "mentor" ? "Mentor Hub" : "Dashboard"}</BreadcrumbLink>'
    )
    
    with open("src/pages/mentorship/Mentorship.tsx", "w", encoding="utf-8") as f:
        f.write(content)

fix_breadcrumbs()
