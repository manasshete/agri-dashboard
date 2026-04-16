export type SprayPhase = "pre" | "live" | "post";

export type ThreatLevel = "high" | "medium" | "low" | "healthy";

export interface FarmField {
  id: string;
  farmName: string;
  fieldName: string;
  acres: number;
  thumbnailUrl?: string;
}

export interface Zone {
  id: string;
  name: string;
  acres: number;
  level: ThreatLevel;
  polygon: [number, number][];
  detection?: string;
  confidencePct?: number;
  recommendedSpray?: string;
  status: "pending" | "scheduled" | "completed" | "skipped";
}

export interface ThreatItem {
  id: string;
  title: string;
  zoneId: string;
  zoneName: string;
  acres: number;
  level: ThreatLevel;
  recommended: string;
}

export interface SprayPlanSummary {
  zonesToSpray: number;
  totalZones: number;
  totalChemicalL: number;
  estimatedHours: number;
  batteryCycles: number;
}

export interface FieldStats {
  coveragePct: number;
  chemicalsSavedPct: number;
  threatSummary: string;
  threatLevel: ThreatLevel;
  sprayWindow: string;
  costSavingsInr: number;
}

/** Per-field agronomic snapshot (synthetic / demo — replace with model + sensor pipeline). */
export interface FieldInsight {
  threatSummary: string;
  threatLevel: ThreatLevel;
  sprayWindow: string;
  costSavingsInr: number;
  chemicalsSavedPct: number;
  coveragePct: number;
  keyIssues: string[];
  recommendation: string;
  lastSpray: string;
  /** Plain-language description of the main issue affecting the field right now. */
  currentProblem?: string;
  /** Weed species estimated to be most abundant (cover or frequency in samples). */
  dominantWeed?: string;
  /** Approximate share of sampled area / rows where that weed dominates (0–100). */
  weedCoverPctApprox?: number;
  /** How the app inferred pests/weeds/stress (e.g. drone imagery, NDVI, traps, scouting). */
  deductionBasis?: string;
}

export interface ReportZoneRow {
  zone: string;
  areaAc: number;
  detected: string;
  chemicalL: number | null;
  sprayedAt: string | null;
  status: "done" | "skipped" | "pending";
}

export interface ReportPeriodSummary {
  coveragePct: number;
  chemicalVsTradPct: number;
  savingsInr: number;
  zonesCompleted: string;
}

export interface ChartPoint {
  label: string;
  traditional: number;
  precision: number;
}

export interface ThreatTrendPoint {
  day: string;
  level: number;
}
