/**
 * OpenStreetMap Nominatim search via dev proxy `/api/location-search`.
 * Caches results and spaces requests to reduce 429 (rate limit) responses.
 */

type NominatimHit = { lat: string; lon: string };

const cache = new Map<string, NominatimHit[]>();
let lastRequestAt = 0;
/** Nominatim asks for max ~1 request per second for the public API */
const MIN_MS_BETWEEN_REQUESTS = 1100;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export type LocationSearchResult =
  | { ok: true; data: NominatimHit[] }
  | { ok: false; status: number; rateLimited: boolean };

export async function searchLocationIndia(query: string): Promise<LocationSearchResult> {
  const q = query.trim();
  if (!q) {
    return { ok: true, data: [] };
  }

  const key = q.toLowerCase();
  const hit = cache.get(key);
  if (hit) {
    return { ok: true, data: hit };
  }

  const now = Date.now();
  const wait = MIN_MS_BETWEEN_REQUESTS - (now - lastRequestAt);
  if (wait > 0) {
    await sleep(wait);
  }
  lastRequestAt = Date.now();

  const res = await fetch(
    `/api/location-search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=in`,
    {
      headers: {
        "Accept-Language": "en",
      },
    }
  );

  if (res.status === 429) {
    return { ok: false, status: 429, rateLimited: true };
  }

  if (!res.ok) {
    return { ok: false, status: res.status, rateLimited: false };
  }

  const data = (await res.json()) as NominatimHit[];
  if (Array.isArray(data) && data.length > 0) {
    cache.set(key, data);
  }
  return { ok: true, data: Array.isArray(data) ? data : [] };
}
