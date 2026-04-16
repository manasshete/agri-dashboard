/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CHAT_API_URL?: string;
  readonly VITE_GOOGLE_MAPS_KEY?: string;
  readonly VITE_MAP_PROVIDER?: "mappls" | "leaflet";
  readonly VITE_MAPPLS_MAP_SDK_KEY?: string;
  readonly VITE_MAPPLS_SDK_SCRIPT_URL?: string;
  readonly VITE_MAPPLS_REST_API_KEY?: string;
  readonly VITE_MAPPLS_CLIENT_ID?: string;
  readonly VITE_MAPPLS_CLIENT_SECRET?: string;
  /** Groq OpenAI-compatible API (browser — demo only; use a backend proxy in production). */
  readonly VITE_GROQ_API_KEY?: string;
  /** e.g. llama-3.3-70b-versatile, llama-3.1-8b-instant */
  readonly VITE_GROQ_MODEL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  mappls?: {
    Map: new (
      container: HTMLElement,
      options: {
        center: [number, number];
        zoom: number;
        zoomControl?: boolean;
        hybrid?: boolean;
      }
    ) => unknown;
    Marker: new (options: {
      map: unknown;
      position: { lat: number; lng: number };
      title?: string;
    }) => unknown;
  };
}
