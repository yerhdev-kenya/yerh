import re

with open('src/pages/dashboard/EntrepreneurIncubation.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Remove required block in handleSubmitMilestone
content = re.sub(
    r'if \(uploadedFiles\.length === 0\) \{\s+toast\.error\("Milestone submission requirement not met"[^}]+\}\);\s+return;\s+\}',
    '',
    content
)

# 2. Change Label
content = content.replace(
    '<span className="text-rose-500 font-semibold text-xs">*Required</span>',
    '<span className="text-muted-foreground font-medium text-xs">(Optional)</span>'
)

# 3. Change Attached Deliverables success message
content = content.replace(
    'Requirement satisfied',
    'Files attached'
)

# 4. Remove the warning about files being required
warning_regex = r'\{uploadedFiles\.length === 0 && \(\s+<p className="text-xs text-amber-800 bg-amber-50 rounded-md p-2 border border-amber-200 flex items-center gap-1\.5">\s+<AlertCircle className="size-3\.5 shrink-0" />\s+At least one deliverable file \(PDF, ZIP, PowerPoint\) or video is required to\s+submit this milestone\.\s+</p>\s+\)\}'
content = re.sub(warning_regex, '', content)

# 5. Update disabled prop on submit button
content = content.replace(
    'disabled={submitMilestone.isPending || isUploading || uploadedFiles.length === 0}',
    'disabled={submitMilestone.isPending || isUploading}'
)

with open('src/pages/dashboard/EntrepreneurIncubation.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
