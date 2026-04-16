const WEATHER_LOCATION_KEY = "agrisense-active-weather-location-v1";
const WEATHER_LOCATION_EVENT = "agrisense:weather-location-changed";

type LatLng = [number, number];

function isLatLng(v: unknown): v is LatLng {
  return (
    Array.isArray(v) &&
    v.length === 2 &&
    typeof v[0] === "number" &&
    typeof v[1] === "number" &&
    Number.isFinite(v[0]) &&
    Number.isFinite(v[1])
  );
}

export function getActiveWeatherLocation(): LatLng | null {
  try {
    const raw = window.localStorage.getItem(WEATHER_LOCATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isLatLng(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setActiveWeatherLocation(next: LatLng): void {
  try {
    window.localStorage.setItem(WEATHER_LOCATION_KEY, JSON.stringify(next));
  } catch {
    // ignore storage issues
  }
  window.dispatchEvent(new CustomEvent<LatLng>(WEATHER_LOCATION_EVENT, { detail: next }));
}

export function onActiveWeatherLocationChange(handler: (next: LatLng) => void): () => void {
  const listener = (ev: Event) => {
    const custom = ev as CustomEvent<unknown>;
    if (isLatLng(custom.detail)) handler(custom.detail);
  };
  window.addEventListener(WEATHER_LOCATION_EVENT, listener);
  return () => {
    window.removeEventListener(WEATHER_LOCATION_EVENT, listener);
  };
}
