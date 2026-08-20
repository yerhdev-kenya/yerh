// Row/insert/update aliases for tables neither track owns exclusively —
// identity, CMS content, and the application/approval flow shared by every
// role. Regenerate rather than hand-edit when the schema changes (see
// database.types.ts header). See rows.ts for the frozen barrel this feeds.
import type { Database } from "@/lib/database.types";

type Tables = Database["public"]["Tables"];
type Row<T extends keyof Tables> = Tables[T]["Row"];
type Insert<T extends keyof Tables> = Tables[T]["Insert"];
type Update<T extends keyof Tables> = Tables[T]["Update"];

export type Profile = Row<"profiles">;
export type ProfileUpdate = Update<"profiles">;
export type Role = Row<"roles">;
export type Permission = Row<"permissions">;

export type Resource = Row<"resources">;
export type SuccessStory = Row<"success_stories">;
export type SuccessStoryInsert = Insert<"success_stories">;
export type SuccessStoryUpdate = Update<"success_stories">;
export type BlogPost = Row<"blog_posts">;
export type BlogPostInsert = Insert<"blog_posts">;
export type BlogPostUpdate = Update<"blog_posts">;
export type RoleApplication = Row<"role_applications">;
export type RoleApplicationInsert = Insert<"role_applications">;
export type Testimonial = Row<"testimonials">;
export type TestimonialInsert = Insert<"testimonials">;
export type TestimonialUpdate = Update<"testimonials">;
export type Faq = Row<"faqs">;
export type Banner = Row<"banners">;
export type Announcement = Row<"announcements">;
export type SiteSetting = Row<"site_settings">;

export type Notification = Row<"notifications">;

export type ApprovalStatus = "pending" | "approved" | "rejected" | "revision_requested";
