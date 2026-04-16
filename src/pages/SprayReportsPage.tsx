import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useCountUp } from "@/hooks/useCountUp";
import {
  mockCostComparison,
  mockReportRows,
  mockReportSummary,
  mockThreatTrend,
} from "@/mocks/reports";
import { Check, Minus } from "lucide-react";

type Period = "today" | "week" | "month" | "custom";

export function SprayReportsPage() {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<Period>("week");

  const cov = useCountUp(mockReportSummary.coveragePct, 800);
  const chem = useCountUp(Math.abs(mockReportSummary.chemicalVsTradPct), 800);
  const sav = useCountUp(mockReportSummary.savingsInr, 1000);

  const periods: { id: Period; labelKey: string }[] = [
    { id: "today", labelKey: "reports.today" },
    { id: "week", labelKey: "reports.week" },
    { id: "month", labelKey: "reports.month" },
    { id: "custom", labelKey: "reports.custom" },
  ];

  const onExport = (kind: string) => {
    window.alert(`${kind} — coming soon`);
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {periods.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`min-h-touch rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-primaryBlue ${
              period === p.id
                ? "bg-primaryBlue text-white shadow-card"
                : "border border-borderDefault bg-cardWhite text-textSecondary hover:bg-surfaceWhite"
            }`}
            onClick={() => setPeriod(p.id)}
          >
            {t(p.labelKey)}
          </button>
        ))}
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <HeroStat label={t("reports.coverage")} value={`${cov}%`} sub={t("reports.ofField")} />
        <HeroStat
          label={t("reports.chemical")}
          value={`${mockReportSummary.chemicalVsTradPct < 0 ? "-" : ""}${chem}%`}
          sub={t("reports.vsTrad")}
        />
        <HeroStat
          label={t("reports.savings")}
          value={`₹${sav.toLocaleString("en-IN")}`}
          sub={t("reports.thisWeek")}
        />
        <HeroStat label={t("reports.zones")} value={mockReportSummary.zonesCompleted} sub={t("reports.completed")} />
      </section>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-start text-sm">
          <thead className="border-b border-borderDefault bg-surfaceWhite text-xs font-semibold uppercase tracking-wide text-textSecondary">
            <tr>
              <th className="px-4 py-3">{t("reports.tableZone")}</th>
              <th className="px-4 py-3">{t("reports.tableArea")}</th>
              <th className="px-4 py-3">{t("reports.tableDetected")}</th>
              <th className="px-4 py-3">{t("reports.tableChem")}</th>
              <th className="px-4 py-3">{t("reports.tableTime")}</th>
              <th className="px-4 py-3">{t("reports.tableStatus")}</th>
            </tr>
          </thead>
          <tbody>
            {mockReportRows.map((row) => (
              <tr key={row.zone} className="border-b border-borderDefault last:border-0">
                <td className="px-4 py-3 font-medium text-textPrimary">{row.zone}</td>
                <td className="px-4 py-3 tabular-nums text-textSecondary">{row.areaAc} ac</td>
                <td className="px-4 py-3 text-textSecondary">{row.detected}</td>
                <td className="px-4 py-3 tabular-nums text-textSecondary">
                  {row.chemicalL != null ? `${row.chemicalL} L` : "—"}
                </td>
                <td className="px-4 py-3 text-textSecondary">{row.sprayedAt ?? "—"}</td>
                <td className="px-4 py-3">
                  {row.status === "done" ? (
                    <span className="inline-flex items-center gap-1 text-agriGreen">
                      <Check className="h-4 w-4" aria-hidden /> Done
                    </span>
                  ) : row.status === "skipped" ? (
                    <span className="inline-flex items-center gap-1 text-textSecondary">
                      <Minus className="h-4 w-4" aria-hidden /> Skipped
                    </span>
                  ) : (
                    <span className="text-threatAmber">Pending</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="h-72 p-4">
          <h3 className="mb-2 text-sm font-semibold text-deepNavy">{t("reports.chartCost")}</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={mockCostComparison} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, ""]} />
              <Legend />
              <Bar dataKey="traditional" name="Traditional" fill="#6B7280" radius={[4, 4, 0, 0]} />
              <Bar dataKey="precision" name="Precision" fill="#1A73E8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="h-72 p-4">
          <h3 className="mb-2 text-sm font-semibold text-deepNavy">{t("reports.chartThreat")}</h3>
          <ResponsiveContainer width="100%" height="90%">
            <LineChart data={mockThreatTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="day" hide />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="level" name="Threat index" stroke="#DC2626" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" type="button" onClick={() => onExport("PDF")}>
          {t("reports.exportPdf")}
        </Button>
        <Button variant="secondary" type="button" onClick={() => onExport("WhatsApp")}>
          {t("reports.shareWa")}
        </Button>
        <Button variant="ghost" type="button" onClick={() => onExport("Email")}>
          {t("reports.emailExpert")}
        </Button>
      </div>
    </div>
  );
}

function HeroStat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-textSecondary">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-deepNavy md:text-4xl">{value}</p>
      <p className="mt-1 text-xs text-textSecondary">{sub}</p>
    </Card>
  );
}
