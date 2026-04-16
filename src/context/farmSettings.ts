import { createContext } from "react";

/** Current profile blob (name + coordinates). */
export const FARM_PROFILE_STORAGE_KEY = "agrisense-farm-profile-v2";

/** Older save without names — still read for migration. */
export const FARM_LOCATION_LEGACY_KEY = "agrisense-farm-location-v1";

export type FarmProfile = {
  farmName: string;
  parcelLabel: string;
  latitude: number;
  longitude: number;
};

export type FarmSettingsContextValue = FarmProfile & {
  setFarmProfile: (next: FarmProfile) => void;
  resetFarmProfile: () => void;
};

export const FarmSettingsContext = createContext<FarmSettingsContextValue | null>(null);

const MAX_NAME = 64;

export function isValidFarmProfile(p: FarmProfile): boolean {
  const name = p.farmName.trim();
  const parcel = p.parcelLabel.trim();
  if (name.length < 1 || name.length > MAX_NAME) return false;
  if (parcel.length > MAX_NAME) return false;
  return (
    p.latitude >= -90 &&
    p.latitude <= 90 &&
    p.longitude >= -180 &&
    p.longitude <= 180 &&
    Number.isFinite(p.latitude) &&
    Number.isFinite(p.longitude)
  );
}

export function parseStoredFarmProfile(raw: string | null): FarmProfile | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as unknown;
    if (!v || typeof v !== "object") return null;
    const o = v as Record<string, unknown>;
    const lat = o.latitude;
    const lng = o.longitude;
    const farmName = o.farmName;
    const parcelLabel = o.parcelLabel ?? o.fieldName ?? "";
    if (typeof lat !== "number" || typeof lng !== "number") return null;
    if (typeof farmName !== "string") return null;
    const pl = typeof parcelLabel === "string" ? parcelLabel : String(parcelLabel);
    const profile: FarmProfile = {
      farmName,
      parcelLabel: pl,
      latitude: lat,
      longitude: lng,
    };
    if (!isValidFarmProfile(profile)) return null;
    return profile;
  } catch {
    return null;
  }
}

/** Legacy `{ latitude, longitude }` only. */
export function parseLegacyFarmLocation(raw: string | null): Pick<FarmProfile, "latitude" | "longitude"> | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as unknown;
    if (!v || typeof v !== "object") return null;
    const lat = (v as { latitude?: unknown }).latitude;
    const lng = (v as { longitude?: unknown }).longitude;
    if (typeof lat !== "number" || typeof lng !== "number") return null;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
    return { latitude: lat, longitude: lng };
  } catch {
    return null;
  }
}
