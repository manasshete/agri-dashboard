import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { searchLocationIndia } from "@/api/locationSearch";
import { isValidFarmProfile, type FarmProfile } from "@/context/farmSettings";
import { useFarmSettings } from "@/hooks/useFarmSettings";
import { setActiveWeatherLocation } from "@/state/activeWeatherLocation";

export function SettingsPage() {
  const { t } = useTranslation();
  const { farmName, parcelLabel, latitude, longitude, setFarmProfile, resetFarmProfile } =
    useFarmSettings();
  const [nameInput, setNameInput] = useState(farmName);
  const [parcelInput, setParcelInput] = useState(parcelLabel);
  const [latInput, setLatInput] = useState(String(latitude));
  const [lngInput, setLngInput] = useState(String(longitude));
  const [error, setError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(farmName);
    setParcelInput(parcelLabel);
    setLatInput(String(latitude));
    setLngInput(String(longitude));
  }, [farmName, parcelLabel, latitude, longitude]);

  const syncFromContext = () => {
    setNameInput(farmName);
    setParcelInput(parcelLabel);
    setLatInput(String(latitude));
    setLngInput(String(longitude));
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const lat = Number.parseFloat(latInput.replace(",", "."));
    const lng = Number.parseFloat(lngInput.replace(",", "."));
    const next: FarmProfile = {
      farmName: nameInput,
      parcelLabel: parcelInput,
      latitude: lat,
      longitude: lng,
    };
    if (!next.farmName.trim()) {
      setError(t("settings.nameRequired"));
      return;
    }
    if (!isValidFarmProfile(next)) {
      setError(t("settings.geoInvalid"));
      return;
    }
    setFarmProfile(next);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2500);
  };

  const handleSearchLocation = async () => {
    const q = searchName.trim();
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
      setLatInput(String(lat));
      setLngInput(String(lng));
      setActiveWeatherLocation([lat, lng]);
    } catch {
      setSearchError(t("settings.searchErrorGeneric"));
    } finally {
      setSearchBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <Card className="p-5">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-card bg-primaryBlue/10 text-primaryBlue">
            <MapPin className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-deepNavy">{t("settings.geoTitle")}</h2>
            <p className="mt-1 text-sm text-textSecondary">{t("settings.geoHelp")}</p>
          </div>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <div>
            <label htmlFor="farm-name" className="mb-1 block text-sm font-medium text-textPrimary">
              {t("settings.farmName")}
            </label>
            <input
              id="farm-name"
              name="farmName"
              type="text"
              autoComplete="organization"
              maxLength={64}
              className="min-h-touch w-full rounded-button border border-borderDefault bg-cardWhite px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-primaryBlue"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={t("settings.farmNamePlaceholder")}
            />
          </div>
          <div>
            <label htmlFor="farm-parcel" className="mb-1 block text-sm font-medium text-textPrimary">
              {t("settings.parcelLabel")}
            </label>
            <input
              id="farm-parcel"
              name="parcelLabel"
              type="text"
              autoComplete="off"
              maxLength={64}
              className="min-h-touch w-full rounded-button border border-borderDefault bg-cardWhite px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-primaryBlue"
              value={parcelInput}
              onChange={(e) => setParcelInput(e.target.value)}
              placeholder={t("settings.parcelPlaceholder")}
            />
            <p className="mt-1 text-xs text-textSecondary">{t("settings.parcelHelp")}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="farm-lat" className="mb-1 block text-sm font-medium text-textPrimary">
                {t("settings.latitude")}
              </label>
              <input
                id="farm-lat"
                name="latitude"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                className="min-h-touch w-full rounded-button border border-borderDefault bg-cardWhite px-3 py-2 text-base tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-primaryBlue"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                placeholder="18.5210"
              />
            </div>
            <div>
              <label htmlFor="farm-lng" className="mb-1 block text-sm font-medium text-textPrimary">
                {t("settings.longitude")}
              </label>
              <input
                id="farm-lng"
                name="longitude"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                className="min-h-touch w-full rounded-button border border-borderDefault bg-cardWhite px-3 py-2 text-base tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-primaryBlue"
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
                placeholder="73.8570"
              />
            </div>
          </div>

          <div>
            <label htmlFor="farm-search" className="mb-1 block text-sm font-medium text-textPrimary">
              {t("settings.searchLocationLabel")}
            </label>
            <div className="flex gap-2">
              <input
                id="farm-search"
                type="text"
                className="min-h-touch w-full rounded-button border border-borderDefault bg-cardWhite px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primaryBlue"
                placeholder={t("settings.searchLocationPlaceholder")}
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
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
            <p className="mt-1 text-xs text-textSecondary">{t("settings.searchLocationHelp")}</p>
            {searchError ? <p className="mt-1 text-xs text-threatRed">{searchError}</p> : null}
          </div>

          {error ? <p className="text-sm text-threatRed">{error}</p> : null}
          {savedFlash ? (
            <p className="text-sm font-medium text-agriGreen" role="status">
              {t("settings.profileSaved")}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button type="submit">{t("settings.saveProfile")}</Button>
            <Button variant="secondary" type="button" onClick={syncFromContext}>
              {t("settings.discardEdits")}
            </Button>
            <Button variant="ghost" type="button" onClick={resetFarmProfile}>
              {t("settings.resetDemo")}
            </Button>
          </div>
        </form>
      </Card>

      <p className="text-center text-xs text-textSecondary">{t("settings.mapHint")}</p>
    </div>
  );
}
