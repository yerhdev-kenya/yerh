
const fs = require("fs");
let code = fs.readFileSync("src/pages/admin/AdminCourses.tsx", "utf8");

// Remove handleVerify logic
code = code.replace(/const handleVerify = async[\s\S]*?refetch\(\);\s*\}\s*catch\s*\(err:\s*any\)\s*\{\s*toast\.error[^}]*\}\s*\};\s*/g, "");

// Fix CourseWithMeta -> CourseDetail argument mismatch (if any)
code = code.replace(/export function AdminCourses\(\) \{/g, "export function AdminCourses() {");

// Remove approval_status filters
code = code.replace(/if \(filter === "pending"\) return c\.approval_status === "pending";/g, "");
code = code.replace(/if \(filter === "rejected"\) return c\.approval_status === "rejected";/g, "");
code = code.replace(/if \(filter === "drafts"\) return c\.approval_status === "approved" && !c\.is_published;/g, "if (filter === \"drafts\") return !c.is_published;");

// Remove Pills related to approval_status
code = code.replace(/<Pill tone=\{c\.approval_status === "approved"\s*\?\s*"success"\s*:\s*c\.approval_status === "rejected"\s*\?\s*"error"\s*:\s*"warning"\}>[^<]*<\/Pill>/g, "");
code = code.replace(/<Pill tone=\{c\.is_published \? "navy" : "neutral"\}>/g, "<Pill tone={c.is_published ? \"navy\" : \"default\"}>");

// Remove approval_status buttons
code = code.replace(/\{c\.approval_status === "pending" && \([\s\S]*?<\/Button>\s*<\/Button>\s*<\/>\s*\)\}/g, "");
code = code.replace(/const pendingCount = mentorCourses\.filter\(c => c\.approval_status === "pending"\)\.length;/g, "const pendingCount = 0;");

// Remove approval_status from PublishTab
code = code.replace(/const \[approvalStatus, setApprovalStatus\] = useState\(course\.approval_status \?\? "proposed"\);/g, "");
code = code.replace(/approval_status: approvalStatus,/g, "");
code = code.replace(/<p className="text-xs text-muted-foreground mb-3">[\s\S]*?For courses proposed by mentors, you must approve them before the mentor can build out the content\.[\s\S]*?<\/p>[\s\S]*?<Select value=\{approvalStatus\} onValueChange=\{setApprovalStatus\}>[\s\S]*?<\/SelectContent>[\s\S]*?<\/Select>/g, "");

// Remove level
code = code.replace(/<span>\{c\.level \|\| "Beginner"\}<\/span>/g, "<span>Beginner</span>");
code = code.replace(/approval_status: "approved",/g, "");

fs.writeFileSync("src/pages/admin/AdminCourses.tsx", code);
console.log("Done");

