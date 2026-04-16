import type {
  ChartPoint,
  ReportPeriodSummary,
  ReportZoneRow,
  ThreatTrendPoint,
} from "@/types/domain";

export const mockReportSummary: ReportPeriodSummary = {
  coveragePct: 91,
  chemicalVsTradPct: -42,
  savingsInr: 18400,
  zonesCompleted: "8/9",
};

export const mockReportRows: ReportZoneRow[] = [
  {
    zone: "Zone 1",
    areaAc: 1.2,
    detected: "Aphids",
    chemicalL: 6,
    sprayedAt: "06:20 AM",
    status: "done",
  },
  {
    zone: "Zone 3",
    areaAc: 2.4,
    detected: "Whitefly",
    chemicalL: 12,
    sprayedAt: "07:45 AM",
    status: "done",
  },
  {
    zone: "Zone 7",
    areaAc: 0.8,
    detected: "Healthy",
    chemicalL: null,
    sprayedAt: null,
    status: "skipped",
  },
];

export const mockCostComparison: ChartPoint[] = [
  { label: "Week 1", traditional: 12000, precision: 8200 },
  { label: "Week 2", traditional: 11500, precision: 7800 },
  { label: "Week 3", traditional: 11800, precision: 6900 },
  { label: "Week 4", traditional: 12200, precision: 7100 },
];

export const mockThreatTrend: ThreatTrendPoint[] = Array.from(
  { length: 30 },
  (_, i) => ({
    day: `D${i + 1}`,
    level: Math.max(2, 8 - Math.floor(i / 5) + (i % 3)),
  })
);
