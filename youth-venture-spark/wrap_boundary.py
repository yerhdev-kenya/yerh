import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

# Add a simple error boundary component at the top
error_boundary_code = '''
import React from "react";
class TabErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return <div className="p-8 text-red-500 font-bold border border-red-500 rounded-lg">TAB CRASHED: {String(this.state.error)}</div>;
    }
    return this.props.children;
  }
}
'''

if 'TabErrorBoundary' not in content:
    content = content.replace('import { CourseTargetingTab } from "./CourseTargetingTab";', 'import { CourseTargetingTab } from "./CourseTargetingTab";\n' + error_boundary_code)

# Wrap CourseTargetingTab in TabErrorBoundary
content = content.replace(
    '{tab === "audience" && <CourseTargetingTab course={course} onNext={goToNext} onPrev={goToPrev} />}',
    '{tab === "audience" && <TabErrorBoundary><CourseTargetingTab course={course} onNext={goToNext} onPrev={goToPrev} /></TabErrorBoundary>}'
)

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
