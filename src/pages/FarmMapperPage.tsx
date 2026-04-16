import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { searchLocationIndia } from "@/api/locationSearch";
import { FieldMapLeaflet } from "@/features/map/FieldMapLeaflet";
import { useFarmSettings } from "@/hooks/useFarmSettings";
import { setActiveWeatherLocation } from "@/state/activeWeatherLocation";

type SavedField = {
  id: string;
  name: string;
  center: [number, number];
  boundary: [number, number][];
};

const SAVED_FIELDS_STORAGE_KEY = "agrisense-saved-fields-v1";

export function FarmMapperPage() {
  const { t } = useTranslation();
  const { latitude, longitude } = useFarmSettings();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchCenter, setSearchCenter] = useState<[number, number] | null>(null);
  const [mappedBoundary, setMappedBoundary] = useState<[number, number][] | null>(null);
  const [pendingBoundary, setPendingBoundary] = useState<[number, number][] | null>(null);
  const [saveFieldOpen, setSaveFieldOpen] = useState(false);
  const [newFieldName, setNewFieldName] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const mapCenter: [number, number] = searchCenter ?? [latitude, longitude];

  const handleSearchLocation = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setSearchBusy(true);
    setSearchError(null);
    try {
      const result = await searchLocationIndia(q);
      if (!result.ok) {
        setSearchError(result.rateLimited ? t("settings.searchTooMany") : t("settings.searchErrorGeneric"));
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
      setSavedNotice(null);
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
    setSaveError(null);
  };

  const handleSaveField = () => {
    if (!pendingBoundary || pendingBoundary.length < 4) {
      setSaveError(t("farmMapper.saveErrorBoundary"));
      return;
    }
    const name = newFieldName.trim();
    if (!name) {
      setSaveError(t("farmMapper.saveErrorName"));
      return;
    }
    const avg = pendingBoundary.reduce(
      (acc, [lat, lng]) => [acc[0] + lat, acc[1] + lng],
      [0, 0]
    );
    const center: [number, number] = [avg[0] / pendingBoundary.length, avg[1] / pendingBoundary.length];

    const next: SavedField = {
      id: `sf_${Date.now().toString(36)}`,
      name,
      center,
      boundary: pendingBoundary,
    };

    let existing: SavedField[] = [];
    try {
      const raw = window.localStorage.getItem(SAVED_FIELDS_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      if (Array.isArray(parsed)) {
        existing = parsed as SavedField[];
      }
    } catch {
      existing = [];
    }
    window.localStorage.setItem(SAVED_FIELDS_STORAGE_KEY, JSON.stringify([...existing, next]));

    setSavedNotice(t("farmMapper.savedOk", { name }));
    setSaveFieldOpen(false);
    setNewFieldName("");
    setSaveError(null);
    setSearchCenter(center);
    setPendingBoundary(null);
  };

  const boundary = useMemo(
    () =>
      mappedBoundary ?? ([
        [mapCenter[0] + 0.001, mapCenter[1] - 0.001],
        [mapCenter[0] + 0.001, mapCenter[1] + 0.001],
        [mapCenter[0] - 0.001, mapCenter[1] + 0.001],
        [mapCenter[0] - 0.001, mapCenter[1] - 0.001],
        [mapCenter[0] + 0.001, mapCenter[1] - 0.001],
      ] as [number, number][]),
    [mappedBoundary, mapCenter]
  );

  return (
    <div className="flex min-h-[calc(100vh-7rem)] flex-col gap-4 lg:flex-row">
      <section className="w-full lg:w-[360px]">
        <Card className="p-4">
          <h2 className="text-base font-semibold text-deepNavy">{t("farmMapper.title")}</h2>
          <p className="mt-1 text-sm text-textSecondary">{t("farmMapper.help")}</p>

          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium text-textPrimary" htmlFor="farm-mapper-search">
              {t("settings.searchLocationLabel")}
            </label>
            <div className="flex gap-2">
              <input
                id="farm-mapper-search"
                className="min-h-touch w-full rounded-button border border-borderDefault bg-cardWhite px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primaryBlue"
                placeholder={t("settings.searchLocationPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button
                type="button"
                className="!min-h-touch !px-3 text-sm"
                onClick={handleSearchLocation}
                disabled={searchBusy}
              >
                {searchBusy ? t("common.loading") : t("settings.searchButton")}
              </Button>
            </div>
            {searchError ? <p className="mt-1 text-xs text-threatRed">{searchError}</p> : null}
          </div>

          <ol className="mt-4 list-decimal space-y-1 ps-5 text-sm text-textSecondary">
            <li>{t("farmMapper.step1")}</li>
            <li>{t("farmMapper.step2")}</li>
            <li>{t("farmMapper.step3")}</li>
          </ol>

          {savedNotice ? <p className="mt-3 text-sm font-medium text-agriGreen">{savedNotice}</p> : null}
        </Card>
      </section>

      <section className="flex min-h-[420px] flex-1">
        <FieldMapLeaflet
          center={mapCenter}
          boundary={boundary}
          zones={[]}
          selectedZoneId={null}
          onSelectZone={() => {}}
          onBoundaryMapped={handleBoundaryMapped}
          showDronePath={false}
          phase="pre"
          className="min-h-[420px] flex-1"
          followCenter
        />
      </section>

      <Modal
        open={saveFieldOpen}
        title={t("farmMapper.saveTitle")}
        onClose={() => setSaveFieldOpen(false)}
        footer={
          <>
            <Button variant="secondary" type="button" onClick={() => setSaveFieldOpen(false)}>
              {t("map.cancel")}
            </Button>
            <Button type="button" onClick={handleSaveField}>
              {t("farmMapper.saveButton")}
            </Button>
          </>
        }
      >
        <p className="text-sm text-textPrimary">{t("farmMapper.saveHelp")}</p>
        <input
          className="mt-3 w-full rounded-button border border-borderDefault px-3 py-2 text-sm"
          placeholder={t("farmMapper.namePlaceholder")}
          value={newFieldName}
          onChange={(e) => setNewFieldName(e.target.value)}
        />
        {saveError ? <p className="mt-2 text-xs text-threatRed">{saveError}</p> : null}
      </Modal>
    </div>
  );
}
