const fs = require("fs");
const path = "./src/pages/EducationHub.tsx";
let content = fs.readFileSync(path, "utf8");

const regexA =
  /\{filteredMilestones\.length > 0 && \(\s*<div className="mb-12">[\s\S]*?<\/div>\s*<\/div>\s*\)\}/;
const regexB = /\{filteredMentorCourses\.length > 0 && \(\s*<div>[\s\S]*?<\/div>\s*<\/div>\s*\)\}/;

const matchA = content.match(regexA);
const matchB = content.match(regexB);

if (matchA && matchB) {
  content = content.replace(regexA, "%%BLOCK_A%%");
  content = content.replace(regexB, matchA[0]);
  content = content.replace("%%BLOCK_A%%", matchB[0]);

  // also update the link for non-entrepreneurs
  // to={user ? "/dashboard/incubation" : "/register"}
  // to={user?.role === "youth_entrepreneur" ? "/incubation" : "/apply"}
  content = content.replace(
    /to=\{user \? "\/dashboard\/incubation" : "\/register"\}/g,
    'to={user?.role === "youth_entrepreneur" ? "/incubation" : "/apply"}',
  );

  fs.writeFileSync(path, content);
  console.log("Successfully swapped blocks and updated links.");
} else {
  console.log("Could not find both blocks.");
}
