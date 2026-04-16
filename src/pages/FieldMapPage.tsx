import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  Bug,
  CloudSun,
  Droplets,
  FlaskConical,
  IndianRupee,
  Loader2,
} from "lucide-react";
import { searchLocationIndia } from "@/api/locationSearch";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { StatCard } from "@/components/ui/StatCard";
import { FieldMapLeaflet } from "@/features/map/FieldMapLeaflet";
import { MapplsMapAdapter } from "@/features/map/MapplsMapAdapter";
import { MapLegend } from "@/features/map/MapLegend";
import { MapToolbar } from "@/features/map/MapToolbar";
import { useCountUp } from "@/hooks/useCountUp";
import { useDashboardData } from "@/hooks/useDashboardData";
import {
  mockFieldBoundary,
  mockFieldStats,
  mockFields,
  mockSprayPlan,
  mockZones,
} from "@/mocks/fields";
import { mockThreats } from "@/mocks/threats";
import { useFarmSettings } from "@/hooks/useFarmSettings";
import { setActiveWeatherLocation } from "@/state/activeWeatherLocation";
import { translateRing, translateZones } from "@/utils/translateFarmGeometry";
import type { SprayPhase, Zone } from "@/types/domain";

/** `leaflet` = OpenStreetMap tiles (default). `mappls` = Mappls SDK. */
const MAP_PROVIDER = (import.meta.env.VITE_MAP_PROVIDER as string | undefined) ?? "leaflet";
const SAVED_FIELDS_STORAGE_KEY = "agrisense-saved-fields-v1";

type SavedField = {
  id: string;
  name: string;
  center: [number, number];
  boundary: [number, number][];
};

export function FieldMapPage() {
  const { t } = useTranslation();
  const { farmName, parcelLabel, latitude, longitude } = useFarmSettings();
  const farmAnchor: [number, number] = useMemo(
    () => [latitude, longitude],
    [latitude, longitude]
  );
  const { data: dashboardData, error: dashboardDataError } = useDashboardData();
  const boundary = useMemo(() => {
    if (dashboardData) return dashboardData.fieldBoundary;
    return translateRing(mockFieldBoundary, farmAnchor);
  }, [dashboardData, farmAnchor]);
  const [mappedBoundary, setMappedBoundary] = useState<[number, number][] | null>(null);
  const [searchCenter, setSearchCenter] = useState<[number, number] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [savedFields, setSavedFields] = useState<SavedField[]>(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_FIELDS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as SavedField[];
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch {
      return [];
    }
  });
  const zones = useMemo(() => {
    if (dashboardData) return dashboardData.zones;
    return translateZones(mockZones, farmAnchor);
  }, [dashboardData, farmAnchor]);
  const mapWrapRef = useRef<HTMLDivElement>(null);
  const [fieldId, setFieldId] = useState("");
  const [phase, setPhase] = useState<SprayPhase>("pre");
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [launchOpen, setLaunchOpen] = useState(false);
  const [launchBusy, setLaunchBusy] = useState(false);
  const [showDronePath] = useState(true);
  const [pendingBoundary, setPendingBoundary] = useState<[number, number][] | null>(null);
  const [saveFieldOpen, setSaveFieldOpen] = useState(false);
  const [newFieldName, setNewFieldName] = useState("");

  const mapCenter = searchCenter ?? farmAnchor;

  const liveFields = dashboardData?.fields ?? mockFields;
  const liveStats = dashboardData?.fieldStats ?? mockFieldStats;
  const liveSprayPlan = dashboardData?.sprayPlan ?? mockSprayPlan;
  const liveThreats = dashboardData?.threats ?? mockThreats;
  const updatedTime = useMemo(() => {
    if (!dashboardData?.updatedAt) return "06:12";
    const date = new Date(dashboardData.updatedAt);
    if (Number.isNaN(date.getTime())) return "06:12";
    return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });
  }, [dashboardData?.updatedAt]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_FIELDS_STORAGE_KEY, JSON.stringify(savedFields));
    } catch {
      // ignore
    }
  }, [savedFields]);

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) ?? null,
    [zones, selectedZoneId]
  );

  const cov = useCountUp(liveStats.coveragePct, 900);
  const savings = useCountUp(liveStats.costSavingsInr, 1000);

  const onFullscreen = useCallback(() => {
    const el = mapWrapRef.current;
    if (!el?.requestFullscreen) return;
    void el.requestFullscreen();
  }, []);

  const phaseSegments = useMemo(
    () =>
      [
        { value: "pre" as const, label: t("map.phasePre") },
        { value: "live" as const, label: t("map.phaseLive") },
        { value: "post" as const, label: t("map.phasePost") },
      ] as const,
    [t]
  );

  const allFields = useMemo(
    () => [
      ...savedFields.map((f) => ({ id: f.id, label: f.name, acres: undefined as number | undefined })),
      ...liveFields.map((f) => ({ id: f.id, label: f.fieldName, acres: f.acres })),
    ],
    [savedFields, liveFields]
  );

  useEffect(() => {
    if (fieldId) return;
    const firstId = allFields[0]?.id;
    if (firstId) setFieldId(firstId);
  }, [allFields, fieldId]);

  const handleSelectField = (id: string) => {
    setFieldId(id);
    const saved = savedFields.find((f) => f.id === id);
    if (saved) {
      setMappedBoundary(saved.boundary);
      setSearchCenter(saved.center);
    } else {
      setMappedBoundary(null);
      setSearchCenter(null);
    }
  };

  const handleSearchLocation = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setSearchBusy(true);
    setSearchError(null);
    try {
      const result = await searchLocationIndia(q);
      if (!result.ok) {
        setSearchError(
          result.rateLimited ? t("settings.searchTooMany") : t("settings.searchErrorGeneric")
        );
        return;
      }
      const data = result.data;
      if (!data.length) {
        setSearchError(t("settings.searchNoResults"));
        return;
      }
      const first = data[0];
      const lat = Number(first.lat);
      const lng = Number(first.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        setSearchError(t("settings.searchInvalidCoords"));
        return;
      }
      setSearchCenter([lat, lng]);
      setActiveWeatherLocation([lat, lng]);
      setMappedBoundary(null);
    } catch {
      setSearchError(t("settings.searchErrorGeneric"));
    } finally {
      setSearchBusy(false);
    }
  };

  const handleBoundaryMapped = (ring: [number, number][]) => {
    setMappedBoundary(ring);
    setPendingBoundary(ring);
    setSaveFieldOpen(true);
  };

  const handleConfirmSaveField = () => {
    if (!pendingBoundary) return;
    const name = newFieldName.trim();
    if (!name) return;
    const avg = pendingBoundary.reduce(
      (acc, [lat, lng]) => [acc[0] + lat, acc[1] + lng],
      [0, 0]
    );
    const center: [number, number] = [avg[0] / pendingBoundary.length, avg[1] / pendingBoundary.length];
    const id = `sf_${Date.now().toString(36)}`;
    const next: SavedField = {
      id,
      name,
      center,
      boundary: pendingBoundary,
    };
    setSavedFields((prev) => [...prev, next]);
    setFieldId(id);
    setSearchCenter(center);
    setSaveFieldOpen(false);
    setNewFieldName("");
  };

  const threatLabel =
    liveStats.threatLevel === "high"
      ? `${t("map.high")} — ${liveStats.threatSummary}`
      : liveStats.threatSummary;

  const handleConfirmLaunch = () => {
    setLaunchBusy(true);
    window.setTimeout(() => {
      setLaunchBusy(false);
      setLaunchOpen(false);
    }, 1400);
  };

  return (
    <div className="flex min-h-[calc(100vh-7rem)] flex-col gap-4 xl:flex-row">
      <section className="flex w-full shrink-0 flex-col gap-4 xl:w-80">
        <Card className="p-3">
          <label className="text-xs font-semibold text-textSecondary" htmlFor="field">
            {t("map.fieldSelect")}
          </label>
          <select
            id="field"
            className="mt-1 w-full min-h-touch rounded-button border border-borderDefault bg-cardWhite px-3 py-2 text-sm font-medium"
            value={fieldId}
            onChange={(e) => {
              handleSelectField(e.target.value);
            }}
          >
            {allFields.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
                {f.acres != null ? ` · ${t("map.acres", { n: f.acres })}` : ""}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs font-medium text-textPrimary">{farmName}</p>
          <p className="text-xs text-textSecondary">
            {parcelLabel.trim() ? parcelLabel : t("settings.parcelEmpty")}
          </p>
          {dashboardDataError ? (
            <p className="mt-1 text-xs text-threatRed">
              {dashboardDataError} (using fallback sample data)
            </p>
          ) : null}

          <div className="mt-3 space-y-2">
            <label className="text-xs font-semibold text-textSecondary" htmlFor="location-search">
              Search location (village / taluka / city)
            </label>
            <div className="flex gap-2">
              <input
                id="location-search"
                className="flex-1 rounded-button border border-borderDefault px-2 py-1 text-xs"
                placeholder="e.g. Akola"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button
                type="button"
                className="!min-h-8 !px-3 text-xs"
                onClick={handleSearchLocation}
                disabled={searchBusy}
              >
                {searchBusy ? t("common.loading") : "Search"}
              </Button>
            </div>
            {searchError ? <p className="text-xs text-threatRed">{searchError}</p> : null}
            <p className="text-[11px] text-textSecondary">
              After search, click on the map corners of your field. Double-click to close the shape and then save it.
            </p>
          </div>
        </Card>

        <SegmentedControl segments={[...phaseSegments]} value={phase} onChange={setPhase} />

        {phase === "post" ? (
          <p className="rounded-lg border border-agriGreen/30 bg-agriGreen/5 px-3 py-2 text-sm text-agriGreen">
            {t("map.postSummary")}
          </p>
        ) : null}

        <div className="flex flex-col gap-3">
          <StatCard
            icon={Droplets}
            label={t("map.statCoverage")}
            value={`${cov}%`}
            accentClass="text-primaryBlue"
          />
          <StatCard
            icon={FlaskConical}
            label={t("map.statChemical")}
            value={`${liveStats.chemicalsSavedPct}% ${t("common.less")}`}
            sub={t("map.vsTraditional")}
            accentClass="text-agriGreen"
          />
          <StatCard
            icon={Bug}
            label={t("map.statThreat")}
            value={threatLabel}
            accentClass="text-threatRed"
          />
          <StatCard
            icon={CloudSun}
            label={t("map.statWindow")}
            value={liveStats.sprayWindow}
            accentClass="text-threatAmber"
          />
          <StatCard
            icon={IndianRupee}
            label={t("map.statSavings")}
            value={`₹${savings.toLocaleString("en-IN")}`}
            sub={t("map.vsTraditional")}
            accentClass="text-agriGreen"
          />
        </div>
      </section>

      <section ref={mapWrapRef} className="relative flex min-h-[360px] flex-1 flex-col">
        {MAP_PROVIDER === "mappls" ? (
          <MapplsMapAdapter
            center={farmAnchor}
            boundary={mappedBoundary ?? boundary}
            zones={zones}
            selectedZoneId={selectedZoneId}
            onSelectZone={setSelectedZoneId}
            onBoundaryMapped={setMappedBoundary}
            showDronePath={showDronePath}
            phase={phase}
            className="min-h-[360px] flex-1"
          />
        ) : null}
        {MAP_PROVIDER === "leaflet" ? (
          <FieldMapLeaflet
            center={mapCenter}
            boundary={mappedBoundary ?? boundary}
            dronePath={dashboardData?.dronePath}
            zones={zones}
            selectedZoneId={selectedZoneId}
            onSelectZone={setSelectedZoneId}
            onBoundaryMapped={handleBoundaryMapped}
            showDronePath={showDronePath}
            phase={phase}
            className="min-h-[360px] flex-1"
            followCenter={searchCenter !== null && mappedBoundary === null}
          />
        ) : null}
        <MapToolbar onFullscreen={onFullscreen} />
        <MapLegend />
      </section>

      <aside className="flex w-full shrink-0 flex-col gap-4 xl:w-[300px]">
        <Card>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-deepNavy">{t("map.aiTitle")}</h2>
              <p className="text-xs text-textSecondary">{t("map.updated", { time: updatedTime })}</p>
            </div>
            <Badge level="healthy" pulse={false}>
              {t("map.confidence", { pct: 87 })}
            </Badge>
          </div>
        </Card>

        <div className="flex max-h-[40vh] flex-col gap-3 overflow-y-auto xl:max-h-none">
          {liveThreats.map((th) => (
            <Card key={th.id} className="p-3">
              <div className="flex items-start gap-2">
                <Bug className="mt-0.5 h-5 w-5 shrink-0 text-threatRed" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-textPrimary">{th.title}</p>
                  <p className="text-xs text-textSecondary">
                    {th.zoneName} · {th.acres} ac
                  </p>
                  <p className="mt-2 text-xs text-textSecondary">
                    {t("map.statThreat")}:{" "}
                    <Badge level={th.level} pulse={th.level === "high"}>
                      {th.level === "high" ? t("map.high") : th.level}
                    </Badge>
                  </p>
                  <p className="mt-1 text-xs">
                    <span className="text-textSecondary">Recommended:</span> {th.recommended}
                  </p>
                  <Button
                    variant="ghost"
                    className="mt-2 !min-h-9 !px-2 !py-1 text-xs"
                    type="button"
                    onClick={() => {
                      setSelectedZoneId(th.zoneId);
                    }}
                  >
                    {t("map.viewOnMap")}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card>
          <h3 className="text-sm font-semibold text-deepNavy">{t("map.sprayPlan")}</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-textSecondary">
            <li>
              {t("map.zonesToSpray")}:{" "}
              <span className="font-semibold text-textPrimary">
                {liveSprayPlan.zonesToSpray} / {liveSprayPlan.totalZones}
              </span>
            </li>
            <li>
              {t("map.chemicalTotal")}:{" "}
              <span className="font-semibold text-textPrimary">
                {liveSprayPlan.totalChemicalL}
                {t("common.litres")}
              </span>
            </li>
            <li>
              {t("map.eta")}:{" "}
              <span className="font-semibold text-textPrimary">
                {liveSprayPlan.estimatedHours}
                {t("common.hours")}
              </span>
            </li>
            <li>
              {t("map.batteries")}:{" "}
              <span className="font-semibold text-textPrimary">{liveSprayPlan.batteryCycles}</span>
            </li>
          </ul>
        </Card>

        {selectedZone ? (
          <ZoneDetailCard zone={selectedZone} onClose={() => setSelectedZoneId(null)} />
        ) : null}

        <div className="mt-auto flex flex-col gap-2">
          <Button className="w-full justify-center" type="button" onClick={() => setLaunchOpen(true)}>
            {t("map.launch")}
          </Button>
          <Button variant="secondary" className="w-full justify-center" type="button">
            {t("map.export")}
          </Button>
          <Link
            to="/chat"
            className="inline-flex min-h-touch w-full items-center justify-center rounded-button px-4 py-2.5 text-sm font-semibold text-primaryBlue transition hover:bg-primaryBlue/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryBlue"
          >
            {t("map.ask")}
          </Link>
        </div>
      </aside>

      <Modal
        open={launchOpen}
        title={t("map.modalTitle")}
        onClose={() => setLaunchOpen(false)}
        footer={
          <>
            <Button variant="secondary" type="button" onClick={() => setLaunchOpen(false)}>
              {t("map.cancel")}
            </Button>
            <Button type="button" disabled={launchBusy} onClick={handleConfirmLaunch}>
              {launchBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              {t("map.confirm")}
            </Button>
          </>
        }
      >
        <p className="text-sm text-textPrimary">
          {liveSprayPlan.zonesToSpray} zones · {liveSprayPlan.totalChemicalL}
          {t("common.litres")} total.
        </p>
        <p className="mt-3 flex items-start gap-2 text-sm text-threatAmber">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {t("map.modalWarn")}
        </p>
      </Modal>

      <Modal
        open={saveFieldOpen}
        title="Save field area"
        onClose={() => setSaveFieldOpen(false)}
        footer={
          <>
            <Button variant="secondary" type="button" onClick={() => setSaveFieldOpen(false)}>
              {t("map.cancel")}
            </Button>
            <Button
              type="button"
              disabled={!newFieldName.trim()}
              onClick={handleConfirmSaveField}
            >
              Save
            </Button>
          </>
        }
      >
        <p className="text-sm text-textPrimary">
          Give this mapped field a name. It will appear in the field dropdown on the left side.
        </p>
        <input
          className="mt-3 w-full rounded-button border border-borderDefault px-3 py-2 text-sm"
          placeholder="e.g. Akola North 5 acres"
          value={newFieldName}
          onChange={(e) => setNewFieldName(e.target.value)}
        />
      </Modal>
    </div>
  );
}

function ZoneDetailCard({ zone, onClose }: { zone: Zone; onClose: () => void }) {
  return (
    <Card className="border-primaryBlue/40 bg-botBubble/50 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-deepNavy">{zone.name}</p>
          <p className="text-xs text-textSecondary">{zone.acres} ac</p>
        </div>
        <Button variant="ghost" className="!min-h-8 !px-2 !py-1 text-xs" type="button" onClick={onClose}>
          ×
        </Button>
      </div>
      {zone.detection ? (
        <p className="mt-2 text-sm text-textPrimary">
          AI: {zone.detection}
          {zone.confidencePct != null ? ` — ${zone.confidencePct}%` : ""}
        </p>
      ) : null}
      {zone.recommendedSpray ? (
        <p className="mt-1 text-sm text-textSecondary">Recommended: {zone.recommendedSpray}</p>
      ) : null}
      <p className="mt-2 text-xs capitalize text-textSecondary">Status: {zone.status}</p>
    </Card>
  );
}
