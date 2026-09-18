import type { RoleApplication, Profile } from "@/lib/rows";
import type { VentureStage } from "@/config/stage-guidance";

export function mapStageStringToEnum(stageStr?: string): VentureStage {
  if (!stageStr) return "idea";
  const lower = stageStr.toLowerCase();
  if (lower.startsWith("validation")) return "validation";
  if (lower.startsWith("mvp")) return "mvp";
  if (lower.startsWith("early")) return "early_growth";
  if (lower.startsWith("scaling")) return "scaling";
  return "idea";
}

export function parseFounderApplication(app?: RoleApplication | null, profile?: Profile | null) {
  if (!app || !app.answers) return null;
  const answers = app.answers as Record<string, any>;

  const businessName = answers.venture_name || "";
  const sector = answers.sector || "Technology";
  const stage = mapStageStringToEnum(answers.stage);

  let description = answers.problem || "";
  if (answers.progress) {
    description = description
      ? `${description}\n\nProgress so far: ${answers.progress}`
      : `Progress so far: ${answers.progress}`;
  }
  if (answers.support_needed) {
    description = description
      ? `${description}\n\nSupport needed: ${answers.support_needed}`
      : `Support needed: ${answers.support_needed}`;
  }

  const location = profile?.county_location || answers.location || "";

  return {
    businessName,
    sector,
    stage,
    description,
    location,
  };
}
