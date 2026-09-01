
const fs = require("fs");
let code = fs.readFileSync("src/pages/admin/AdminCourses.tsx", "utf8");

code = code.replace(
  `const { data, error } = await supabase.from("courses").insert(payload).select("id").single();`,
  `const { data, error } = await supabase.from("courses").insert(payload as any).select("id").single();`
);

code = code.replace(
  `return (data as any).id;`,
  `return (data as any).id;`
);

// Add course = {c as any}
code = code.replace(
  `course={c}`,
  `course={c as any}`
);

// And handleVerify and approval_status
code = code.replace(/<Pill tone=\{c\.approval_status[\s\S]*?<\/Pill>/g, "");
code = code.replace(/\{c\.approval_status === "pending" && \([\s\S]*?<\/Button>\s*<\/Button>\s*<\/>\s*\)\}/g, "");

fs.writeFileSync("src/pages/admin/AdminCourses.tsx", code);
console.log("Done");

