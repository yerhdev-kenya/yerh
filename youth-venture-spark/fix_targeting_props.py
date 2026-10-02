import re

with open("src/pages/admin/CourseTargetingTab.tsx", "r") as f:
    content = f.read()

old_sig = 'export function CourseTargetingTab({ courseId }: { courseId: string }) {'
new_sig = 'export function CourseTargetingTab({ courseId, onNext, onPrev }: { courseId: string, onNext?: () => void, onPrev?: () => void }) {'
content = content.replace(old_sig, new_sig)

footer = '''
      <div className="flex items-center gap-2 pt-4 border-t border-border mt-8">
        {onPrev && (
          <Button variant="ghost" size="sm" onClick={onPrev}>
            Back to Pricing
          </Button>
        )}
        <div className="flex-1" />
        {onNext && (
          <Button size="sm" onClick={onNext} className="bg-navy text-white hover:bg-navy/90">
            Continue to Curriculum
          </Button>
        )}
      </div>
    </div>
  );
}'''

content = content.replace('    </div>\n  );\n}', footer)

with open("src/pages/admin/CourseTargetingTab.tsx", "w") as f:
    f.write(content)
