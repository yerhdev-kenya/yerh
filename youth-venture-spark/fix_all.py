import re

def fix_all():
    # 1. Update useCreateCourse in hooks/useCourses.ts
    with open("src/hooks/useCourses.ts", "r", encoding="utf-8") as f:
        content = f.read()
        
    content = content.replace(
        'recommended_stage?: string[];\n      sector?: string;',
        'recommended_stage?: string[];\n      sector?: string;\n      approval_status?: string;'
    )
    with open("src/hooks/useCourses.ts", "w", encoding="utf-8") as f:
        f.write(content)

    # 2. Update MentorDashboard.tsx to pass approval_status: "proposed"
    with open("src/pages/dashboard/MentorDashboard.tsx", "r", encoding="utf-8") as f:
        content = f.read()
        
    content = content.replace(
        'sector: sector || undefined,',
        'sector: sector || undefined,\n        approval_status: "proposed",'
    )
    with open("src/pages/dashboard/MentorDashboard.tsx", "w", encoding="utf-8") as f:
        f.write(content)

    # 3. Update ImageUploadField scope in AdminCourses.tsx
    with open("src/pages/admin/AdminCourses.tsx", "r", encoding="utf-8") as f:
        content = f.read()
        
    # We'll just change scope="cms" to scope="user" for the Course cover image
    content = content.replace(
        'label="Course cover image"\n          scope="cms"\n          value={coverImageUrl}',
        'label="Course cover image"\n          scope="user"\n          value={coverImageUrl}'
    )
    with open("src/pages/admin/AdminCourses.tsx", "w", encoding="utf-8") as f:
        f.write(content)

    # 4. Update breadcrumbs in MentorDetail.tsx and Mentorship.tsx
    for filepath in ["src/pages/mentorship/MentorDetail.tsx", "src/pages/mentorship/Mentorship.tsx"]:
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
            
        content = content.replace(
            '<BreadcrumbLink href="/">Home</BreadcrumbLink>',
            '<BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>'
        )
        
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)

fix_all()
