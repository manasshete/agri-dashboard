import type { ThreatItem } from "@/types/domain";

export const mockThreats: ThreatItem[] = [
  {
    id: "t1",
    title: "Aphid Infestation",
    zoneId: "z3",
    zoneName: "Zone 3",
    acres: 2.4,
    level: "high",
    recommended: "Imidacloprid",
  },
  {
    id: "t2",
    title: "Whitefly activity",
    zoneId: "z4",
    zoneName: "Zone 4",
    acres: 1.8,
    level: "medium",
    recommended: "Neem-based spray",
  },
];
