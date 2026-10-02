const fs = require('fs');
const file = 'c:/Users/user/Desktop/feiso/youth-venture-spark/src/pages/apply/ApplyForm.tsx';
let content = fs.readFileSync(file, 'utf8');

// Add imports
if (!content.includes('useGroups')) {
    content = content.replace(
        'import { useSubmitRoleApplication }',
        'import { useGroups } from "@/hooks/useGroups";\nimport { useSubmitRoleApplication }'
    );
}

// Add hooks
if (!content.includes('getOpenGroups')) {
    content = content.replace(
        'const submit = useSubmitRoleApplication();',
        'const submit = useSubmitRoleApplication();\n  const { getOpenGroups, applyToGroup } = useGroups();\n  const { data: openGroups } = getOpenGroups;'
    );
}

// Add state for selected group
if (!content.includes('selectedGroupId')) {
    content = content.replace(
        'const [answers, setAnswers]',
        'const [selectedGroupId, setSelectedGroupId] = useState<string>("");\n  const [answers, setAnswers]'
    );
}

// Intercept submission to apply to group
if (!content.includes('if (selectedGroupId)')) {
    content = content.replace(
        'submit.mutate(',
        'if (selectedGroupId) { applyToGroup.mutate({ groupId: selectedGroupId, userId: user.id }); }\n      submit.mutate('
    );
}

// Add select dropdown before the form fields map
const selectCode = 
          {openGroups && openGroups.length > 0 && (
            <div className="space-y-2 mb-6">
              <Label className="text-navy font-bold">Applying for a specific Cohort/Club? (Optional)</Label>
              <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
                <SelectTrigger className="w-full bg-white border-border focus:ring-navy h-12">
                  <SelectValue placeholder="Select a cohort or group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {openGroups.map((g) => (
                    <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
;
if (!content.includes('Applying for a specific Cohort/Club?')) {
    content = content.replace(
        '{content.fields.map((f)',
        selectCode + '\n              {content.fields.map((f)'
    );
}

fs.writeFileSync(file, content);
console.log('Successfully modified ApplyForm.tsx');
