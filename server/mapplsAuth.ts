/**
 * Server-side Mappls OAuth 2.0 token manager.
 *
 * Runs inside the Vite dev server so `client_secret` never reaches the browser.
 * Caches the access token in memory and refreshes a minute before expiry.
 */

interface TokenCache {
  token: string;
  expiresAt: number;
}

let cached: TokenCache | null = null;
let inflight: Promise<string | null> | null = null;

const TOKEN_URL = "https://outpost.mappls.com/api/security/oauth/token";

export interface MapplsCreds {
  clientId: string;
  clientSecret: string;
}

async function requestToken({ clientId, clientSecret }: MapplsCreds): Promise<string | null> {
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
  });

  try {
    const res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.warn(`[mappls] token request failed (${res.status}): ${text.slice(0, 200)}`);
      return null;
    }

    const json = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!json.access_token) {
      console.warn("[mappls] token response missing access_token");
      return null;
    }

    const ttl = typeof json.expires_in === "number" ? json.expires_in : 3600;
    cached = {
      token: json.access_token,
      // Refresh 60s before actual expiry to avoid edge cases.
      expiresAt: Date.now() + Math.max(30, ttl - 60) * 1000,
    };
    return cached.token;
  } catch (err) {
    console.warn("[mappls] token request threw:", err);
    return null;
  }
}

/** Returns a cached or freshly fetched access token, or null on failure. */
export async function getMapplsToken(creds: MapplsCreds): Promise<string | null> {
  if (cached && cached.expiresAt > Date.now()) {
    return cached.token;
  }
  if (inflight) {
    return inflight;
  }
  inflight = requestToken(creds).finally(() => {
    inflight = null;
  });
  return inflight;
}
