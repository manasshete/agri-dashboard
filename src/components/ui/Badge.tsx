import type { ReactNode } from "react";
import type { ThreatLevel } from "@/types/domain";

const levelStyles: Record<ThreatLevel, string> = {
  high: "bg-threatRed/10 text-threatRed border-threatRed/30",
  medium: "bg-threatAmber/10 text-threatAmber border-threatAmber/40",
  low: "bg-textSecondary/10 text-textSecondary border-borderDefault",
  healthy: "bg-agriGreen/10 text-agriGreen border-agriGreen/30",
};

export function Badge({
  level,
  children,
  pulse,
}: {
  level: ThreatLevel;
  children: ReactNode;
  pulse?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${levelStyles[level]} ${pulse && level === "high" ? "animate-pulse-soft" : ""}`}
    >
      {children}
    </span>
  );
}
