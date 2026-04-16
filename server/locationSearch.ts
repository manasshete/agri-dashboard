/**
 * Vite dev-server middleware that powers `/api/location-search`.
 *
 * Order of attempts (first non-empty result wins):
 *   1. Mappls Geocode  — if `MAPPLS_CLIENT_ID` + `MAPPLS_CLIENT_SECRET` are set.
 *   2. Photon (Komoot) — free, OSM-based, no API key, far looser rate limits.
 *   3. OpenStreetMap Nominatim — last-resort fallback.
 *
 * Response is normalised to Nominatim's shape so the frontend keeps working:
 *   [{ lat: "18.52", lon: "73.85", display_name?: string }]
 */

import type { Plugin } from "vite";
import type { IncomingMessage, ServerResponse } from "node:http";
import { getMapplsToken, type MapplsCreds } from "./mapplsAuth";

interface NormalisedHit {
  lat: string;
  lon: string;
  display_name?: string;
}

type Provider = "mappls" | "photon" | "nominatim" | "none";

const MAPPLS_GEOCODE_URL = "https://atlas.mappls.com/api/places/geocode";
const PHOTON_URL = "https://photon.komoot.io/api/";
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const USER_AGENT = "AgriSenseDashboard/1.0 (student project; contact: local-dev)";

async function mapplsGeocode(
  query: string,
  creds: MapplsCreds
): Promise<NormalisedHit[] | null> {
  const token = await getMapplsToken(creds);
  if (!token) return null;

  const url = `${MAPPLS_GEOCODE_URL}?address=${encodeURIComponent(query)}&itemCount=1&region=ind`;

  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      console.warn(`[mappls] geocode failed (${res.status}) for "${query}"`);
      return null;
    }
    const json = (await res.json()) as {
      copResults?: {
        latitude?: number;
        longitude?: number;
        formattedAddress?: string;
      };
    };
    const hit = json.copResults;
    if (!hit || typeof hit.latitude !== "number" || typeof hit.longitude !== "number") {
      return [];
    }
    return [
      {
        lat: String(hit.latitude),
        lon: String(hit.longitude),
        display_name: hit.formattedAddress,
      },
    ];
  } catch (err) {
    console.warn("[mappls] geocode threw:", err);
    return null;
  }
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    name?: string;
    city?: string;
    state?: string;
    country?: string;
    countrycode?: string;
    type?: string;
    osm_value?: string;
  };
}

/** Rank admin/place features so cities/towns/villages surface above hamlets and POIs. */
const PLACE_RANK: Record<string, number> = {
  city: 10,
  town: 9,
  village: 8,
  municipality: 8,
  suburb: 7,
  neighbourhood: 6,
  hamlet: 5,
  locality: 4,
  isolated_dwelling: 2,
};

function rankFeature(f: PhotonFeature): number {
  const key = f.properties?.osm_value ?? f.properties?.type ?? "";
  return PLACE_RANK[key] ?? 1;
}

function featuresToHits(features: PhotonFeature[]): NormalisedHit[] {
  const hits: NormalisedHit[] = [];
  for (const f of features) {
    const coords = f.geometry?.coordinates;
    if (!coords || coords.length < 2) continue;
    const [lng, lat] = coords;
    if (typeof lat !== "number" || typeof lng !== "number") continue;
    const p = f.properties ?? {};
    const label = [p.name, p.city, p.state, p.country].filter(Boolean).join(", ");
    hits.push({
      lat: String(lat),
      lon: String(lng),
      display_name: label || p.name,
    });
  }
  return hits;
}

async function photonFetch(params: URLSearchParams): Promise<PhotonFeature[] | null> {
  try {
    const res = await fetch(`${PHOTON_URL}?${params.toString()}`, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    });
    if (!res.ok) {
      console.warn(`[photon] failed (${res.status})`);
      return null;
    }
    const json = (await res.json()) as { features?: PhotonFeature[] };
    return json.features ?? [];
  } catch (err) {
    console.warn("[photon] threw:", err);
    return null;
  }
}

async function photonSearch(query: string): Promise<NormalisedHit[] | null> {
  // First pass: restrict to OSM `place` tag so cities/towns/villages outrank POIs,
  // and bias toward India with a bounding box (roughly 68E,6N — 98E,36N).
  const baseParams = new URLSearchParams({
    q: query,
    limit: "10",
    lang: "en",
    bbox: "68,6,98,36",
    lat: "21.15",
    lon: "79.08",
  });

  const placeParams = new URLSearchParams(baseParams);
  placeParams.set("osm_tag", "place");

  let features = await photonFetch(placeParams);
  // Prefer results inside India; fall back to everything returned.
  const keepIndia = (features ?? []).filter((f) => f.properties?.countrycode === "IN");
  if (keepIndia.length > 0) features = keepIndia;

  if (features && features.length > 0) {
    features.sort((a, b) => rankFeature(b) - rankFeature(a));
    return featuresToHits(features).slice(0, 1);
  }

  // Second pass: unfiltered search so POIs ("Akola Agricultural University" etc.) still work.
  const fallback = await photonFetch(baseParams);
  if (fallback === null) return null;
  return featuresToHits(fallback).slice(0, 1);
}

async function nominatimSearch(query: string): Promise<NormalisedHit[] | null> {
  const url = `${NOMINATIM_URL}?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=in`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
        "Accept-Language": "en",
      },
    });
    if (res.status === 429) {
      return null;
    }
    if (!res.ok) {
      console.warn(`[nominatim] failed (${res.status}) for "${query}"`);
      return null;
    }
    const data = (await res.json()) as Array<{
      lat: string;
      lon: string;
      display_name?: string;
    }>;
    if (!Array.isArray(data)) return [];
    return data.map((row) => ({
      lat: String(row.lat),
      lon: String(row.lon),
      display_name: row.display_name,
    }));
  } catch (err) {
    console.warn("[nominatim] threw:", err);
    return null;
  }
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function readCreds(env: Record<string, string>): MapplsCreds | null {
  const clientId = (env.MAPPLS_CLIENT_ID ?? env.VITE_MAPPLS_CLIENT_ID ?? "").trim();
  const clientSecret = (env.MAPPLS_CLIENT_SECRET ?? env.VITE_MAPPLS_CLIENT_SECRET ?? "").trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function locationSearchPlugin(env: Record<string, string>): Plugin {
  const creds = readCreds(env);
  const providerList = [
    creds ? "mappls" : null,
    "photon",
    "nominatim",
  ]
    .filter(Boolean)
    .join(" → ");
  console.info(`[location-search] providers: ${providerList}`);
  if (!creds) {
    console.info(
      "[location-search] Mappls disabled (set MAPPLS_CLIENT_ID + MAPPLS_CLIENT_SECRET to enable it)."
    );
  }

  return {
    name: "agrisense-location-search",
    configureServer(server) {
      server.middlewares.use(
        "/api/location-search",
        async (req: IncomingMessage, res: ServerResponse) => {
          try {
            const host = req.headers.host ?? "localhost";
            const url = new URL(req.url ?? "/", `http://${host}`);
            const q = url.searchParams.get("q")?.trim() ?? "";
            if (!q) {
              sendJson(res, 400, { error: "missing q" });
              return;
            }

            let hits: NormalisedHit[] | null = null;
            let usedProvider: Provider = "none";
            const attempts: Array<{ name: Provider; ok: boolean }> = [];

            if (creds) {
              const mapplsHits = await mapplsGeocode(q, creds);
              attempts.push({ name: "mappls", ok: mapplsHits !== null });
              if (mapplsHits && mapplsHits.length > 0) {
                hits = mapplsHits;
                usedProvider = "mappls";
              }
            }

            if (!hits || hits.length === 0) {
              const photonHits = await photonSearch(q);
              attempts.push({ name: "photon", ok: photonHits !== null });
              if (photonHits && photonHits.length > 0) {
                hits = photonHits;
                usedProvider = "photon";
              }
            }

            if (!hits || hits.length === 0) {
              const nomHits = await nominatimSearch(q);
              attempts.push({ name: "nominatim", ok: nomHits !== null });
              if (nomHits && nomHits.length > 0) {
                hits = nomHits;
                usedProvider = "nominatim";
              }
            }

            // If every attempted provider threw an error (none returned a list),
            // surface it as a 502 so the client shows a generic error.
            if ((!hits || hits.length === 0) && attempts.every((a) => !a.ok)) {
              sendJson(res, 502, { error: "upstream providers unavailable" });
              return;
            }

            res.setHeader("X-Location-Provider", usedProvider);
            sendJson(res, 200, hits ?? []);
          } catch (err) {
            console.warn("[location-search] middleware error:", err);
            sendJson(res, 500, { error: "search failed" });
          }
        }
      );
    },
  };
}
