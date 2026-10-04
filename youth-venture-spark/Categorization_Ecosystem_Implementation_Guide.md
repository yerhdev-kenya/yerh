# Dynamic Categorization Ecosystem: Advanced Implementation Guide

## 1. Core Concept & Vision
The system revolves around a nested, hierarchical categorization architecture ("Groups" and "Categories"). Users (Entrepreneurs, Mentors, Partners) can belong to one or multiple groups (e.g., "KCA University Hub", "Fintech Cohort 2026", "Climate Tech Innovators"). These groups can be nested (e.g., a specific cohort under a specific university hub).

This is not just a cosmetic tag on a user profile; it is a foundational engine that dictates visibility, pricing, communications, and access control across the entire platform.

## 2. Platform Architecture & Data Flow

### A. The Group Hierarchy
- **Categories:** The highest level of organization (e.g., "Universities", "Incubation Cohorts", "Clubs").
- **Groups:** The actual entities users join (e.g., "Strathmore University", "Cohort A"). Groups belong to Categories.
- **Hierarchy:** Groups can have parent groups (e.g., "Cohort A" is a child of "Strathmore University"). This allows inheritance. If a course or announcement is targeted at "Strathmore University", any user in "Cohort A" automatically inherits access.
- **Membership:** Users have active memberships to these groups. Some groups are "Open for Applications" (users can apply via their dashboard or during sign-up), and admins/mentors approve them.

### B. The Entrepreneur Perspective
- **Dashboard Visibility:** When an entrepreneur logs in, their dashboard prominently displays their active groups/hubs.
- **Discovery:** They have a "Clubs & Cohorts" discovery section where they can browse groups that are marked as "Open for Applications" and submit a request to join.
- **Contextual UI:** The UI adapts based on their groups. If they are in a university hub, they might see hub-specific branding, customized navigation, or quick links.

### C. Admin & Mentor Operations
- **Centralized Management:** Admins have a dedicated dashboard tab to create Categories, spin up new Groups, toggle their application status, and manage pending membership requests.
- **Role-Based Delegation:** Mentors assigned to a specific group can manage the members within that group, acting as community leaders without needing full platform admin rights.

## 3. Integration with Core Modules

### 1. Course Access & Dynamic Pricing (E-Learning)
- **Targeted Visibility (Audience & Cohorts):** Instead of making all courses public, course creators can restrict visibility to specific groups. A course like "Advanced Fintech Modeling" can be locked so only members of the "Fintech Cohort" can see and enroll in it.
- **Dynamic Tiered Pricing:** The pricing engine evaluates the user's groups against the course's pricing rules at checkout.
  - A course might have a base list price of KES 2,000.
  - The system checks the rules: e.g., "KCA University" gets a 100% discount (Free), while "Nairobi Hub" gets a 50% discount.
  - If a user belongs to both, the system applies the most favorable discount.
  - The user explicitly sees the KES math (e.g., KES 2,000 crossed out, KES 1,000 final price) at checkout and on the course card.

### 2. Targeted Announcements & In-App Broadcasts
- **Audience Selection:** When an admin or mentor creates an announcement on the platform, they no longer just blast it to "All Users". The rich text editor includes a "Target Audience" selector powered by the group engine.
- **Hyper-Targeting:** Announcements can be sent to a specific cohort (e.g., "Reminder: Demoday tomorrow for Cohort A").
- **Dashboard Feed:** The entrepreneur's dashboard notification feed filters these announcements so they only see global broadcasts OR broadcasts targeted to their specific groups. This reduces noise and increases engagement.

### 3. Email Broadcasting & Communications
- **Synchronized Mailouts:** The group categorization engine hooks directly into the platform's email outbox/cron system.
- **Mass Emails:** Admins can compose a mass email and select "Strathmore University Hub" as the recipient. The backend resolves this to all active users in that group (and its child cohorts), queuing the emails automatically.
- **Automated Triggers:** Lifecycle emails (e.g., "Welcome to the Fintech Cohort") are triggered automatically when an admin approves a user's pending group membership.

### 4. Mentorship & Event Management
- **Mentor Matching:** Mentors can be associated with specific groups. When an entrepreneur requests mentorship, the system can prioritize mentors who share the same hub or cohort.
- **Private Events:** Event creators (Admins/Mentors) can lock events (both physical and virtual) to specific groups. An event card will only appear on an entrepreneur's "Events" page if they are in the permitted group. The attendance counter and check-in QR codes are tightly bound to this pre-authorized list.

## 4. Implementation Guidelines for Developers
When executing this, developers must ensure:
1. **Recursion for Inheritance:** The backend must resolve group memberships recursively using SQL CTEs (Common Table Expressions). If an asset is assigned to a parent group, all members of child groups must inherently gain access.
2. **Fail-Safe Access Control:** Row Level Security (RLS) policies must be updated across courses, events, and nnouncements to intercept unauthorized access at the database level, preventing bypass via direct API calls.
3. **Graceful Fallbacks:** If a user is not in a group, the UI should gracefully hide targeted elements or show lock icons indicating that the content requires a specific cohort membership, providing a clear path (or "Apply Now" button) to join.
4. **Optimized Queries:** Because group resolution happens on almost every page load (to determine what courses/announcements to show), the group membership queries must be highly optimized, utilizing materialized views or edge caching where possible to prevent performance degradation.
