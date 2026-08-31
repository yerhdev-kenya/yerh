// Frozen barrel — every hook and component imports row/insert/update aliases
// from here so no call site needs to know which track owns a table. Do not
// add new aliases in this file: add them in rows.core.ts (types neither
// track owns exclusively), rows.learning.ts (Andrew — Learn, Attend,
// Certify, Measure) or rows.platform.ts (Stephen — Platform, People,
// Ventures), whichever owns the underlying table, and re-export here only if
// the barrel doesn't already cover it via these three.
export * from "./rows.core";
export * from "./rows.learning";
export * from "./rows.platform";
