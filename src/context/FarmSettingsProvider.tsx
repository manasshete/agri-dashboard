import { useCallback, useMemo, useState, type ReactNode } from "react";
import { MAP_CENTER, mockFields } from "@/mocks/fields";
import {
  FarmSettingsContext,
  FARM_LOCATION_LEGACY_KEY,
  FARM_PROFILE_STORAGE_KEY,
  isValidFarmProfile,
  parseLegacyFarmLocation,
  parseStoredFarmProfile,
  type FarmProfile,
} from "./farmSettings";

function defaultProfile(): FarmProfile {
  const f = mockFields[0];
  return {
    farmName: f.farmName,
    parcelLabel: f.fieldName,
    latitude: MAP_CENTER[0],
    longitude: MAP_CENTER[1],
  };
}

function readInitial(): FarmProfile {
  const defaults = defaultProfile();
  if (typeof window === "undefined") return defaults;

  const v2 = localStorage.getItem(FARM_PROFILE_STORAGE_KEY);
  const parsedV2 = parseStoredFarmProfile(v2);
  if (parsedV2) return parsedV2;

  const v1 = localStorage.getItem(FARM_LOCATION_LEGACY_KEY);
  const loc = parseLegacyFarmLocation(v1);
  if (loc) {
    return {
      ...defaults,
      latitude: loc.latitude,
      longitude: loc.longitude,
    };
  }

  return defaults;
}

export function FarmSettingsProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<FarmProfile>(readInitial);

  const setFarmProfile = useCallback((next: FarmProfile) => {
    if (!isValidFarmProfile(next)) return;
    const trimmed: FarmProfile = {
      farmName: next.farmName.trim(),
      parcelLabel: next.parcelLabel.trim(),
      latitude: next.latitude,
      longitude: next.longitude,
    };
    setProfileState(trimmed);
    try {
      localStorage.setItem(FARM_PROFILE_STORAGE_KEY, JSON.stringify(trimmed));
      localStorage.removeItem(FARM_LOCATION_LEGACY_KEY);
    } catch {
      /* ignore quota */
    }
  }, []);

  const resetFarmProfile = useCallback(() => {
    const d = defaultProfile();
    setProfileState(d);
    try {
      localStorage.setItem(FARM_PROFILE_STORAGE_KEY, JSON.stringify(d));
      localStorage.removeItem(FARM_LOCATION_LEGACY_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(
    () => ({
      farmName: profile.farmName,
      parcelLabel: profile.parcelLabel,
      latitude: profile.latitude,
      longitude: profile.longitude,
      setFarmProfile,
      resetFarmProfile,
    }),
    [
      profile.farmName,
      profile.parcelLabel,
      profile.latitude,
      profile.longitude,
      setFarmProfile,
      resetFarmProfile,
    ]
  );

  return <FarmSettingsContext.Provider value={value}>{children}</FarmSettingsContext.Provider>;
}
