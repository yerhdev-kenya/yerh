export const RESOURCE_CATEGORIES = [
  "Templates",
  "Toolkits",
  "Policy guides",
  "Research",
  "Legal",
  "Financial models",
  "Pitch decks",
  "Other",
] as const;

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export const SUSTAINABLE_DEVELOPMENT_GOALS = [
  "SDG 1: No Poverty",
  "SDG 2: Zero Hunger",
  "SDG 3: Good Health & Well-being",
  "SDG 4: Quality Education",
  "SDG 5: Gender Equality",
  "SDG 6: Clean Water & Sanitation",
  "SDG 7: Affordable & Clean Energy",
  "SDG 8: Decent Work & Economic Growth",
  "SDG 9: Industry, Innovation & Infrastructure",
  "SDG 10: Reduced Inequalities",
  "SDG 11: Sustainable Cities & Communities",
  "SDG 12: Responsible Consumption & Production",
  "SDG 13: Climate Action",
  "SDG 14: Life Below Water",
  "SDG 15: Life on Land",
  "SDG 16: Peace, Justice & Strong Institutions",
  "SDG 17: Partnerships for the Goals",
] as const;

export const PLATFORM_SECTORS = [
  "AgriTech & Agriculture",
  "FinTech & Financial Inclusion",
  "Green Economy & Climate",
  "Creative & Digital Media",
  "EdTech & Skills",
  "HealthTech & Healthcare",
  "Manufacturing & Crafts",
  "Trade, Retail & E-Commerce",
  "ICT & Software Services",
  "Tourism & Hospitality",
] as const;

export function formatBytes(bytes: number | null | undefined, decimals = 1): string {
  if (!bytes || bytes <= 0) return "";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}
