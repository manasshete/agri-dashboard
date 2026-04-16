import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CloudSun, Droplets, Wind, Bug, IndianRupee } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useDashboardData } from "@/hooks/useDashboardData";
import { useFarmSettings } from "@/hooks/useFarmSettings";
import { useLiveWeather } from "@/hooks/useLiveWeather";

export function FarmDashboardPage() {
  const { t } = useTranslation();
  const { latitude, longitude } = useFarmSettings();
  const { data, error } = useDashboardData();
  const { data: weather, loading: weatherLoading } = useLiveWeather(latitude, longitude);

  const stats = data?.fieldStats;
  const sprayPlan = data?.sprayPlan;
  const zones = data?.zones ?? [];
  const threats = data?.threats ?? [];
  const field = data?.fields[0];
  const fieldInsight = field?.id ? data?.fieldInsights?.[field.id] : undefined;
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const selectedZone = useMemo(
    () => zones.find((z) => z.id === (selectedZoneId ?? zones[0]?.id)) ?? null,
    [zones, selectedZoneId]
  );
  const selectedThreat = useMemo(
    () => threats.find((th) => th.zoneId === selectedZone?.id) ?? null,
    [threats, selectedZone]
  );
  const pesticideStatus = useMemo(() => {
    if (!selectedZone) return { text: "--", progressPct: 0, note: "--" };
    switch (selectedZone.status) {
      case "completed":
        return { text: "Done", progressPct: 100, note: "Spray completed for this zone." };
      case "scheduled":
        return { text: "Scheduled", progressPct: 60, note: "Spray is planned in the next window." };
      case "pending":
        return { text: "Pending", progressPct: 20, note: "Spray not yet started." };
      case "skipped":
        return { text: "Skipped", progressPct: 0, note: "Zone was skipped based on current plan." };
      default:
        return { text: "--", progressPct: 0, note: "--" };
    }
  }, [selectedZone]);

  const zoneStatus = useMemo(
    () => ({
      pending: zones.filter((z) => z.status === "pending").length,
      scheduled: zones.filter((z) => z.status === "scheduled").length,
      completed: zones.filter((z) => z.status === "completed").length,
    }),
    [zones]
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-textSecondary">{t("dashboard.liveWeather")}</p>
          <div className="mt-2 flex items-center gap-2">
            <CloudSun className="h-5 w-5 text-primaryBlue" />
            <p className="text-lg font-semibold text-deepNavy">
              {weatherLoading || !weather ? "--" : `${Math.round(weather.temperatureC)}°C`}
            </p>
          </div>
          <div className="mt-1 flex items-center gap-2 text-sm text-textSecondary">
            <Wind className="h-4 w-4" />
            {weatherLoading || !weather ? "--" : `${Math.round(weather.windSpeedKmh)} km/h`}
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-xs text-textSecondary">{t("dashboard.coverage")}</p>
          <div className="mt-2 flex items-center gap-2">
            <Droplets className="h-5 w-5 text-primaryBlue" />
            <p className="text-lg font-semibold text-deepNavy">{stats ? `${stats.coveragePct}%` : "--"}</p>
          </div>
          <p className="mt-1 text-sm text-textSecondary">
            {stats ? `${stats.chemicalsSavedPct}% ${t("common.less")}` : "--"}
          </p>
        </Card>

        <Card className="p-4">
          <p className="text-xs text-textSecondary">{t("dashboard.activeThreats")}</p>
          <div className="mt-2 flex items-center gap-2">
            <Bug className="h-5 w-5 text-threatRed" />
            <p className="text-lg font-semibold text-deepNavy">{threats.length}</p>
          </div>
          <p className="mt-1 text-sm text-textSecondary">{stats?.threatSummary ?? "--"}</p>
        </Card>

        <Card className="p-4">
          <p className="text-xs text-textSecondary">{t("dashboard.savings")}</p>
          <div className="mt-2 flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-agriGreen" />
            <p className="text-lg font-semibold text-deepNavy">
              {stats ? `₹${stats.costSavingsInr.toLocaleString("en-IN")}` : "--"}
            </p>
          </div>
          <p className="mt-1 text-sm text-textSecondary">{stats?.sprayWindow ?? "--"}</p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-4 xl:col-span-2">
          <h2 className="text-sm font-semibold text-deepNavy">{t("dashboard.allFarmData")}</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="rounded-card border border-borderDefault p-3">
              <p className="text-xs text-textSecondary">{t("dashboard.field")}</p>
              <p className="mt-1 text-sm font-medium text-textPrimary">
                {field ? `${field.fieldName} · ${field.acres} ac` : "--"}
              </p>
            </div>
            <div className="rounded-card border border-borderDefault p-3">
              <p className="text-xs text-textSecondary">{t("dashboard.sprayPlan")}</p>
              <p className="mt-1 text-sm font-medium text-textPrimary">
                {sprayPlan
                  ? `${sprayPlan.zonesToSpray}/${sprayPlan.totalZones} zones · ${sprayPlan.totalChemicalL}L · ${sprayPlan.estimatedHours}h`
                  : "--"}
              </p>
            </div>
            <div className="rounded-card border border-borderDefault p-3">
              <p className="text-xs text-textSecondary">{t("dashboard.zoneStatus")}</p>
              <p className="mt-1 text-sm font-medium text-textPrimary">
                {`${zoneStatus.completed} ${t("dashboard.completed")} · ${zoneStatus.scheduled} ${t("dashboard.scheduled")} · ${zoneStatus.pending} ${t("dashboard.pending")}`}
              </p>
            </div>
            <div className="rounded-card border border-borderDefault p-3">
              <p className="text-xs text-textSecondary">{t("dashboard.updatedAt")}</p>
              <p className="mt-1 text-sm font-medium text-textPrimary">
                {data?.updatedAt
                  ? new Date(data.updatedAt).toLocaleString("en-IN", { hour12: false })
                  : "--"}
              </p>
            </div>
          </div>
          {fieldInsight?.currentProblem || fieldInsight?.dominantWeed || fieldInsight?.deductionBasis ? (
            <div className="mt-3 rounded-card border border-borderDefault bg-surfaceWhite/80 p-3">
              <h3 className="text-sm font-semibold text-deepNavy">{t("dashboard.fieldDiagnosis")}</h3>
              <div className="mt-3 grid gap-3">
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="text-xs text-textSecondary">{t("dashboard.currentProblem")}</p>
                    <p className="mt-1 text-sm text-textPrimary">
                      {fieldInsight?.currentProblem ?? "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-textSecondary">{t("dashboard.dominantWeed")}</p>
                    <p className="mt-1 text-sm text-textPrimary">
                      {fieldInsight?.dominantWeed ?? "—"}
                      {fieldInsight?.weedCoverPctApprox != null ? (
                        <span className="text-textSecondary">
                          {" "}
                          ({t("dashboard.weedCoverApprox", { pct: fieldInsight.weedCoverPctApprox })})
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-textSecondary">{t("dashboard.howDeduced")}</p>
                  <p className="mt-1 text-sm leading-relaxed text-textPrimary">
                    {fieldInsight?.deductionBasis ?? "—"}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
          <div className="mt-3 rounded-card border border-borderDefault p-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-deepNavy">Field Activity Summary</h3>
              {selectedZone ? (
                <Badge level={selectedZone.level} pulse={selectedZone.level === "high"}>
                  {selectedZone.name}
                </Badge>
              ) : null}
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div>
                <p className="text-xs text-textSecondary">Pesticide work</p>
                <p className="mt-1 text-sm font-medium text-textPrimary">
                  {pesticideStatus.text} ({pesticideStatus.progressPct}%)
                </p>
                <div className="mt-2 h-2 rounded-full bg-surfaceWhite">
                  <div
                    className="h-2 rounded-full bg-primaryBlue"
                    style={{ width: `${pesticideStatus.progressPct}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-textSecondary">{pesticideStatus.note}</p>
              </div>
              <div>
                <p className="text-xs text-textSecondary">Detection and action</p>
                <p className="mt-1 text-sm font-medium text-textPrimary">
                  {selectedZone?.detection ?? "No major issue detected"}
                </p>
                <p className="mt-1 text-xs text-textSecondary">
                  Recommended: {selectedZone?.recommendedSpray ?? selectedThreat?.recommended ?? "Monitor only"}
                </p>
                <p className="mt-1 text-xs text-textSecondary">
                  Confidence: {selectedZone?.confidencePct != null ? `${selectedZone.confidencePct}%` : "N/A"} ·
                  Area: {selectedZone?.acres ?? "--"} ac
                </p>
              </div>
            </div>
          </div>
          {error ? <p className="mt-3 text-xs text-threatRed">{error}</p> : null}
        </Card>

        <Card className="p-4">
          <h2 className="text-sm font-semibold text-deepNavy">{t("dashboard.affectedAreas")}</h2>
          <div className="mt-3 space-y-2">
            {zones.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZoneId(z.id)}
                className={`w-full rounded-card border p-2 text-left transition ${
                  (selectedZone?.id ?? zones[0]?.id) === z.id
                    ? "border-primaryBlue bg-primaryBlue/5"
                    : "border-borderDefault"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-textPrimary">
                    {z.name} · {z.acres} ac
                  </p>
                  <Badge level={z.level} pulse={z.level === "high"}>
                    {z.level}
                  </Badge>
                </div>
                {z.detection ? <p className="mt-1 text-xs text-textSecondary">{z.detection}</p> : null}
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
