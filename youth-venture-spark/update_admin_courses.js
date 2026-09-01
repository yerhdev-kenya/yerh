const fs = require('fs');
let content = fs.readFileSync('src/pages/admin/AdminCourses.tsx', 'utf8');

if (!content.includes('import { Tabs')) {
  content = content.replace('import { Button } from "@/components/ui/button";', 'import { Button } from "@/components/ui/button";\nimport { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";');
}

if (!content.includes('useIncubationPrograms')) {
  content = content.replace('import { useSetApproval } from \'@/hooks/useAdmin\';', 'import { useSetApproval } from \'@/hooks/useAdmin\';\nimport { useIncubationPrograms, useIncubationMilestones, useAddMilestone, useCreateIncubationProgram } from "@/hooks/useIncubation";');
}

// Inject AdminIncubationSection
const incubationComponent = 
function AdminIncubationSection() {
  const { data: programs = [] } = useIncubationPrograms();
  const programId = programs[0]?.id;
  const { data: milestones = [], isLoading } = useIncubationMilestones(programId);
  const addMilestone = useAddMilestone();
  const createProgram = useCreateIncubationProgram();
  const [newStageName, setNewStageName] = useState("");
  const [newStageDesc, setNewStageDesc] = useState("");
  
  const handleAddStage = async () => {
    try {
      let pid = programId;
      if (!pid) {
        const prog = await createProgram.mutateAsync({ title: "Core Incubation", description: "Default program" });
        pid = prog.id;
      }
      const nextNumber = milestones.length > 0 ? Math.max(...milestones.map(m => m.stage_number)) + 1 : 1;
      await addMilestone.mutateAsync({
        program_id: pid,
        stage_number: nextNumber,
        stage_name: newStageName,
        required_output_description: newStageDesc
      });
      // toast.success("Stage added");
      setNewStageName("");
      setNewStageDesc("");
    } catch(err) {
      // toast.error("Failed to add stage");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-border p-4 bg-muted/30 mb-6">
        <h3 className="font-semibold text-navy mb-2">Incubation Pathway Configuration</h3>
        <p className="text-sm text-muted-foreground">Manage the core global stages that entrepreneurs must complete to unlock platform features like the marketplace. Changes here are synced to all entrepreneurs.</p>
      </div>
      
      <div className="space-y-4">
        {milestones.sort((a,b) => a.stage_number - b.stage_number).map(m => (
          <div key={m.id} className="card-soft p-4 flex flex-col md:flex-row gap-4 justify-between md:items-center">
            <div>
              <h4 className="font-bold text-navy">Stage {m.stage_number}: {m.stage_name}</h4>
              <p className="text-sm text-muted-foreground mt-1">{m.required_output_description}</p>
            </div>
            <Pill tone="navy">Synced</Pill>
          </div>
        ))}
        {milestones.length === 0 && !isLoading && (
          <EmptyHint>No stages configured yet. Defaulting to standard 8 stages on frontend until configured.</EmptyHint>
        )}
      </div>
      
      <div className="card-soft p-5 border-dashed border-2 bg-transparent mt-6">
        <h4 className="font-semibold text-navy mb-4">Add New Stage</h4>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Stage Name</Label>
            <Input value={newStageName} onChange={e => setNewStageName(e.target.value)} placeholder="e.g. Legal Structuring" />
          </div>
          <div>
            <Label>Description / Required Output</Label>
            <Input value={newStageDesc} onChange={e => setNewStageDesc(e.target.value)} placeholder="e.g. Upload your incorporation certificate" />
          </div>
        </div>
        <Button onClick={handleAddStage} disabled={!newStageName || addMilestone.isPending} className="mt-4">
          <Plus className="size-4 mr-2" /> Add Stage
        </Button>
      </div>
    </div>
  );
}
;

if (!content.includes('function AdminIncubationSection()')) {
  content = content.replace('export default function AdminCourses()', incubationComponent + '\nexport default function AdminCourses()');
}

const searchStr =   return (
    <AppShell title="Course Management" subtitle="Verify and organize mentor courses">;

const replaceStr =   return (
    <AppShell title="Course Management" subtitle="Manage incubation pathways and verify mentor courses">
      <Tabs defaultValue="incubation" className="mb-6">
        <TabsList className="mb-6">
          <TabsTrigger value="incubation">Incubation Pathway</TabsTrigger>
          <TabsTrigger value="mentor">Mentor Courses</TabsTrigger>
        </TabsList>

        <TabsContent value="incubation">
          <AdminIncubationSection />
        </TabsContent>

        <TabsContent value="mentor">;

if (content.includes(searchStr)) {
  content = content.replace(searchStr, replaceStr);
}

const endSearchStr =         </>
      )}
    </AppShell>;

const endReplaceStr =         </>
      )}
      </TabsContent>
    </Tabs>
    </AppShell>;

if (content.includes(endSearchStr)) {
  content = content.replace(endSearchStr, endReplaceStr);
}

fs.writeFileSync('src/pages/admin/AdminCourses.tsx', content);
console.log('AdminCourses.tsx updated');
