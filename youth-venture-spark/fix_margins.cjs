const fs = require("fs");
const path = "./src/pages/EducationHub.tsx";
let content = fs.readFileSync(path, "utf8");

content = content.replace(
  /\{filteredMentorCourses\.length > 0 && \(\s*<div>/,
  '{filteredMentorCourses.length > 0 && (\n                  <div className="mb-12">',
);

content = content.replace(
  /\{filteredMilestones\.length > 0 && \(\s*<div className="mb-12">/,
  "{filteredMilestones.length > 0 && (\n                  <div>",
);

fs.writeFileSync(path, content);
console.log("Fixed margins.");
