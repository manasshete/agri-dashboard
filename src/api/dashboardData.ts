import type {
  FarmField,
  FieldInsight,
  FieldStats,
  SprayPlanSummary,
  ThreatItem,
  Zone,
} from "@/types/domain";

export type DashboardData = {
  fields: FarmField[];
  fieldInsights?: Record<string, FieldInsight>;
  fieldBoundary: [number, number][];
  dronePath?: [number, number][];
  zones: Zone[];
  fieldStats: FieldStats;
  sprayPlan: SprayPlanSummary;
  threats: ThreatItem[];
  updatedAt: string;
};

export async function fetchDashboardData(): Promise<DashboardData> {
  const res = await fetch("/api/dashboard-data", {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`dashboard fetch failed: ${res.status}`);
  }
  const data = (await res.json()) as DashboardData;
  return data;
}
