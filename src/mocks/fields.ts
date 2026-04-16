import type { FarmField, FieldStats, SprayPlanSummary, Zone } from "@/types/domain";

export const mockFields: FarmField[] = [
  {
    id: "f1",
    farmName: "Ravi's Farm",
    fieldName: "North Parcel",
    acres: 12,
  },
  {
    id: "f2",
    farmName: "Ravi's Farm",
    fieldName: "East Parcel",
    acres: 8,
  },
];

/** Shared map center (Pune region) */
export const MAP_CENTER: [number, number] = [18.521, 73.857];

export const mockFieldBoundary: [number, number][] = [
  [18.5192, 73.8548],
  [18.5228, 73.8548],
  [18.5228, 73.8592],
  [18.5192, 73.8592],
];

export const mockZones: Zone[] = [
  {
    id: "z1",
    name: "Zone 1",
    acres: 1.2,
    level: "healthy",
    polygon: [
      [18.5194, 73.8551],
      [18.5208, 73.8551],
      [18.5208, 73.8564],
      [18.5194, 73.8564],
    ],
    status: "completed",
  },
  {
    id: "z3",
    name: "Zone 3",
    acres: 2.4,
    level: "high",
    polygon: [
      [18.5209, 73.8551],
      [18.5225, 73.8551],
      [18.5225, 73.857],
      [18.5209, 73.857],
    ],
    detection: "Aphid infestation",
    confidencePct: 73,
    recommendedSpray: "Imidacloprid 0.5ml/L — 12L total",
    status: "pending",
  },
  {
    id: "z4",
    name: "Zone 4",
    acres: 1.8,
    level: "medium",
    polygon: [
      [18.5194, 73.8565],
      [18.5208, 73.8565],
      [18.5208, 73.8588],
      [18.5194, 73.8588],
    ],
    detection: "Whitefly activity",
    confidencePct: 61,
    recommendedSpray: "Neem oil based — 8L total",
    status: "scheduled",
  },
  {
    id: "z7",
    name: "Zone 7",
    acres: 0.8,
    level: "healthy",
    polygon: [
      [18.5209, 73.8571],
      [18.5225, 73.8571],
      [18.5225, 73.8589],
      [18.5209, 73.8589],
    ],
    status: "skipped",
  },
];

export const mockFieldStats: FieldStats = {
  coveragePct: 74,
  chemicalsSavedPct: 38,
  threatSummary: "Zone 3",
  threatLevel: "high",
  sprayWindow: "Today 6–9 AM",
  costSavingsInr: 2340,
};

export const mockSprayPlan: SprayPlanSummary = {
  zonesToSpray: 4,
  totalZones: 9,
  totalChemicalL: 48,
  estimatedHours: 2.5,
  batteryCycles: 3,
};
