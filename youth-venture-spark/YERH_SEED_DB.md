# YERH Platform - Roles & Permissions Seed Data

This document defines the default roles and granular system permissions for the Youth Entrepreneurship Resource Hub (YERH) platform, aligned with the requirements specification.

---

## 1. System Permissions Reference List

Below is the master list of granular permissions categorized by module.

### Core & User Management (`sys:*`, `user:*`)
* `user:read` - View user profiles.
* `user:create` - Create/register standard accounts.
* `user:update` - Update own or assigned user profile.
* `user:delete` - Soft delete/deactivate accounts.
* `user:manage_roles` - Assign roles and status (approve/suspend/reset).
* `sys:access_admin_portal` - Access the central admin panel.
* `sys:manage_settings` - Manage system-wide settings, banners, FAQs, and CMS pages.
* `sys:view_audit_logs` - Access security and activity logs.

### Module 1: E-Learning Platform (`lms:*`)
* `lms:course_view` - Browse and view course content.
* `lms:course_enroll` - Enroll in courses[cite: 2].
* `lms:course_manage` - Create, edit, and publish courses, lessons, and quizzes[cite: 2].
* `lms:assessment_take` - Attempt quizzes and complete assignments[cite: 2].
* `lms:assessment_grade` - Review and grade submitted assignments[cite: 2].
* `lms:certificate_issue` - Generate and issue downloadable certificates[cite: 2].
* `lms:certificate_verify` - Verify unique certificate links/QRs publicly[cite: 2].

### Module 2: Marketplace (`mkt:*`)
* `mkt:venture_create` - Create and edit personal venture profiles[cite: 2].
* `mkt:listing_create` - Post product/service listings[cite: 2].
* `mkt:listing_view` - Search and view approved listings[cite: 2].
* `mkt:listing_moderate` - Approve, reject, or feature venture/product listings[cite: 2].
* `mkt:inquiry_send` - Send inquiries to listing owners[cite: 2].

### Module 3: Bootcamps & Workshops (`evt:*`)
* `evt:event_view` - View bootcamps, webinars, and event listings[cite: 2].
* `evt:event_register` - Register for bootcamps/workshops[cite: 2].
* `evt:event_manage` - Create events, manage attendance, and upload resources[cite: 2].
* `evt:attendance_track` - Capture attendance and export attendee logs[cite: 2].

### Module 4: Mentorship & Virtual Incubation (`inc:*`, `men:*`)
* `men:profile_create` - Set up a mentor profile with availability and expertise[cite: 2].
* `men:request_create` - Submit requests for career or business mentorship[cite: 2].
* `men:match_manage` - Pair mentors with mentees or override match capacity[cite: 2].
* `men:session_manage` - Log mentorship notes, meetings, and action items[cite: 2].
* `inc:program_manage` - Define incubation pathways, stages, and milestones[cite: 2].
* `inc:application_apply` - Submit applications to join incubation tracks[cite: 2].
* `inc:application_review` - Review and admit/reject incubation applications[cite: 2].
* `inc:milestone_validate` - Review and approve milestone outputs submitted by startups[cite: 2].

### Module 5: Community & Networking (`net:*`)
* `net:forum_read` - Access community forums and discussion groups[cite: 2].
* `net:forum_post` - Create forum posts, comment, and like[cite: 2].
* `net:group_manage` - Create and moderate private cohort/circle groups[cite: 2].
* `net:content_moderate` - Hide, edit, or delete reported posts/spam[cite: 2].

### Module 6: Complementors & Ecosystem (`com:*`, `opp:*`)
* `com:profile_create` - Register organization profile (investor, funder, hub)[cite: 2].
* `opp:opportunity_create` - Publish grants, funding calls, or corporate ops[cite: 2].
* `opp:opportunity_apply` - Apply or express interest in published opportunities[cite: 2].
* `com:venture_discover` - Filter and discover approved venture profiles[cite: 2].

### M&E, Resources & Analytics (`me:*`, `res:*`)
* `res:library_manage` - Upload and categorize toolkits and resources[cite: 2].
* `res:library_read` - Search and download resource library documents[cite: 2].
* `me:dashboard_view` - View M&E dashboards and participation metrics[cite: 2].
* `me:report_export` - Export EDI-disaggregated datasets to CSV/Excel/PDF[cite: 2].

---

## 2. Default Roles & Assigned Permissions Seed Matrix

Below is the mapping of default system roles to their assigned permission sets.

```json
[
  {
    "role": "guest_public",
    "name": "Guest / Public Visitor",
    "description": "Unauthenticated user visiting public pages, success stories, and marketplace summaries.",
    "is_system_default": true,
    "permissions": [
      "mkt:listing_view",
      "evt:event_view",
      "res:library_read",
      "lms:certificate_verify"
    ]
  },
  {
    "role": "youth_entrepreneur",
    "name": "Youth Entrepreneur / Learner",
    "description": "Main platform participant. Can take courses, list ventures, join events, request mentorship, and access resources.",
    "is_system_default": true,
    "permissions": [
      "user:read",
      "user:update",
      "lms:course_view",
      "lms:course_enroll",
      "lms:assessment_take",
      "mkt:venture_create",
      "mkt:listing_create",
      "mkt:listing_view",
      "mkt:inquiry_send",
      "evt:event_view",
      "evt:event_register",
      "men:request_create",
      "inc:application_apply",
      "net:forum_read",
      "net:forum_post",
      "opp:opportunity_apply",
      "res:library_read"
    ]
  },
  {
    "role": "mentor",
    "name": "Mentor",
    "description": "Industry expert or career advisor providing guidance, logging session notes, and reviewing incubation milestones.",
    "is_system_default": true,
    "permissions": [
      "user:read",
      "user:update",
      "men:profile_create",
      "men:session_manage",
      "inc:milestone_validate",
      "net:forum_read",
      "net:forum_post",
      "res:library_read"
    ]
  },
  {
    "role": "incubation_participant",
    "name": "Incubation Participant",
    "description": "Entrepreneur admitted to a structured virtual incubation track with assigned mentor and milestones.",
    "is_system_default": true,
    "permissions": [
      "user:read",
      "user:update",
      "lms:course_view",
      "lms:course_enroll",
      "lms:assessment_take",
      "mkt:venture_create",
      "mkt:listing_create",
      "mkt:listing_view",
      "mkt:inquiry_send",
      "evt:event_view",
      "evt:event_register",
      "men:request_create",
      "men:session_manage",
      "inc:application_apply",
      "net:forum_read",
      "net:forum_post",
      "opp:opportunity_apply",
      "res:library_read"
    ]
  },
  {
    "role": "complementor",
    "name": "Complementor / Investor / Funder",
    "description": "Ecosystem partner, investor, or accelerator posting funding calls and searching for promising startups.",
    "is_system_default": true,
    "permissions": [
      "user:read",
      "user:update",
      "com:profile_create",
      "com:venture_discover",
      "opp:opportunity_create",
      "mkt:listing_view",
      "res:library_read"
    ]
  },
  {
    "role": "trainer_facilitator",
    "name": "Trainer / Facilitator",
    "description": "Educator or instructor managing assigned courses, bootcamps, workshops, resources, and attendance.",
    "is_system_default": true,
    "permissions": [
      "user:read",
      "user:update",
      "lms:course_view",
      "lms:course_manage",
      "lms:assessment_grade",
      "lms:certificate_issue",
      "evt:event_view",
      "evt:event_manage",
      "evt:attendance_track",
      "res:library_manage",
      "net:forum_read",
      "net:forum_post"
    ]
  },
  {
    "role": "moderator",
    "name": "Content Moderator",
    "description": "Responsible for reviewing community forum posts, reported content, marketplace listings, and user flags.",
    "is_system_default": true,
    "permissions": [
      "user:read",
      "mkt:listing_view",
      "mkt:listing_moderate",
      "net:forum_read",
      "net:content_moderate",
      "sys:access_admin_portal"
    ]
  },
  {
    "role": "me_officer",
    "name": "M&E / Project Reporting Officer",
    "description": "Monitors KPIs, grant outcomes, survey data, gender-disaggregated indicators, and analytics export.",
    "is_system_default": true,
    "permissions": [
      "user:read",
      "me:dashboard_view",
      "me:report_export",
      "sys:access_admin_portal"
    ]
  },
  {
    "role": "platform_admin",
    "name": "Platform Administrator",
    "description": "Full system administrator with access to user approvals, role assignments, CMS configuration, and audit logs.",
    "is_system_default": true,
    "permissions": [
      "user:read",
      "user:create",
      "user:update",
      "user:delete",
      "user:manage_roles",
      "sys:access_admin_portal",
      "sys:manage_settings",
      "sys:view_audit_logs",
      "lms:course_view",
      "lms:course_manage",
      "lms:assessment_grade",
      "lms:certificate_issue",
      "mkt:listing_view",
      "mkt:listing_moderate",
      "evt:event_view",
      "evt:event_manage",
      "evt:attendance_track",
      "men:profile_create",
      "men:match_manage",
      "men:session_manage",
      "inc:program_manage",
      "inc:application_review",
      "inc:milestone_validate",
      "net:forum_read",
      "net:forum_post",
      "net:group_manage",
      "net:content_moderate",
      "com:profile_create",
      "com:venture_discover",
      "opp:opportunity_create",
      "res:library_manage",
      "res:library_read",
      "me:dashboard_view",
      "me:report_export"
    ]
  }
]