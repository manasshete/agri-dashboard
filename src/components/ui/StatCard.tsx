import type { LucideIcon } from "lucide-react";
import { Card } from "./Card";

export function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accentClass = "text-primaryBlue",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  accentClass?: string;
}) {
  return (
    <Card className="flex gap-3 p-4">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surfaceWhite ${accentClass}`}>
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-textSecondary">{label}</p>
        <p className="truncate text-lg font-bold tabular-nums text-textPrimary">{value}</p>
        {sub ? <p className="text-xs text-textSecondary">{sub}</p> : null}
      </div>
    </Card>
  );
}
