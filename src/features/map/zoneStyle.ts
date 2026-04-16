import type { Zone } from "@/types/domain";

export function zoneFill(zone: Zone): { color: string; fillOpacity: number } {
  if (zone.status === "completed") {
    return { color: "#06B6D4", fillOpacity: 0.35 };
  }
  switch (zone.level) {
    case "high":
      return { color: "#DC2626", fillOpacity: 0.35 };
    case "medium":
      return { color: "#F59E0B", fillOpacity: 0.32 };
    case "low":
      return { color: "#6B7280", fillOpacity: 0.25 };
    case "healthy":
    default:
      return { color: "#2E7D32", fillOpacity: 0.28 };
  }
}
