/**
 * Highlight ring for the region an editor field controls, so a content manager
 * can see live which part of the public page they are currently typing into.
 *
 * Kept out of LivePreview.tsx so that file only exports components — mixing
 * the two breaks React Fast Refresh.
 */
export function previewHighlight(field: string, active: string | null | undefined): string {
  return active === field
    ? "rounded-lg outline outline-2 outline-offset-4 outline-gold bg-gold/5 transition-all duration-300"
    : "rounded-lg outline outline-2 outline-offset-4 outline-transparent transition-all duration-300";
}
