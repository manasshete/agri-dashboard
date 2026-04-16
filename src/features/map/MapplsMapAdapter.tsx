import { useEffect, useRef, useState } from "react";
import type { FieldMapViewProps } from "./mapTypes";

export function MapplsMapAdapter({
  center,
  className = "",
}: FieldMapViewProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sdkKey = (import.meta.env.VITE_MAPPLS_MAP_SDK_KEY as string | undefined)?.trim();
  const sdkScriptUrlRaw = (import.meta.env.VITE_MAPPLS_SDK_SCRIPT_URL as string | undefined)?.trim();
  const sdkScriptUrl = sdkScriptUrlRaw?.includes("${") ? undefined : sdkScriptUrlRaw;

  const sendDebugLog = (payload: {
    runId: string;
    hypothesisId: string;
    location: string;
    message: string;
    data: Record<string, unknown>;
  }) => {
    fetch("http://127.0.0.1:7906/ingest/de589c26-fca8-471c-89c9-c38140170676", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "50f184",
      },
      body: JSON.stringify({
        sessionId: "50f184",
        ...payload,
        timestamp: Date.now(),
      }),
    }).catch(() => {});
  };

  useEffect(() => {
    // #region agent log
    sendDebugLog({
      runId: "pre-fix",
      hypothesisId: "H1_H2",
      location: "MapplsMapAdapter.tsx:useEffect-script-entry",
      message: "Script effect entered",
      data: {
        hasSdkKey: Boolean(sdkKey),
        sdkKeyLength: sdkKey?.length ?? 0,
        hasCustomScriptUrl: Boolean(sdkScriptUrl),
        rawScriptUrlHadTemplate: Boolean(sdkScriptUrlRaw?.includes("${")),
      },
    });
    // #endregion

    if (!sdkKey) {
      setError("Set VITE_MAPPLS_MAP_SDK_KEY in .env to render Mappls map.");
      return;
    }

    if (window.mappls) {
      setIsMapLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src =
      sdkScriptUrl ||
      `https://apis.mappls.com/advancedmaps/api/${sdkKey}/map_sdk?layer=vector&v=3.0`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      // #region agent log
      sendDebugLog({
        runId: "pre-fix",
        hypothesisId: "H3",
        location: "MapplsMapAdapter.tsx:script.onload",
        message: "Mappls SDK script loaded",
        data: {
          scriptSrc: script.src,
          hasWindowMappls: Boolean(window.mappls),
        },
      });
      // #endregion
      setIsMapLoaded(true);
    };
    script.onerror = () => {
      // #region agent log
      sendDebugLog({
        runId: "pre-fix",
        hypothesisId: "H1_H4",
        location: "MapplsMapAdapter.tsx:script.onerror",
        message: "Mappls SDK script failed",
        data: {
          scriptSrc: script.src,
        },
      });
      // #endregion
      setError("Mappls SDK failed (HTTP 4xx/5xx). Check SDK key and domain whitelist.");
    };
    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, [sdkKey, sdkScriptUrl]);

  useEffect(() => {
    // #region agent log
    sendDebugLog({
      runId: "pre-fix",
      hypothesisId: "H5",
      location: "MapplsMapAdapter.tsx:useEffect-map-init-entry",
      message: "Map init effect entered",
      data: {
        isMapLoaded,
        hasWindowMappls: Boolean(window.mappls),
        hasMapRef: Boolean(mapRef.current),
      },
    });
    // #endregion

    if (!isMapLoaded || !window.mappls || !mapRef.current) return;

    const [lat, lng] = center;
    const map = new window.mappls.Map(mapRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: true,
      hybrid: true,
    });

    mapInstanceRef.current = map;

    new window.mappls.Marker({
      map,
      position: { lat, lng },
      title: "Farm center",
    });

    // #region agent log
    sendDebugLog({
      runId: "pre-fix",
      hypothesisId: "H5",
      location: "MapplsMapAdapter.tsx:map-created",
      message: "Map and marker created",
      data: {
        centerLat: lat,
        centerLng: lng,
      },
    });
    // #endregion

    return () => {
      mapRef.current?.replaceChildren();
      mapInstanceRef.current = null;
    };
  }, [isMapLoaded, center]);

  if (!sdkKey) {
    return (
      <div className="flex min-h-[320px] flex-1 items-center justify-center rounded-card border border-dashed border-borderDefault bg-deepNavy/5 p-6 text-center text-sm text-textSecondary">
        Set VITE_MAPPLS_MAP_SDK_KEY in .env to render Mappls map.
      </div>
    );
  }

  return (
    <div className={`relative isolate min-h-[320px] flex-1 overflow-hidden rounded-card border border-borderDefault ${className}`}>
      {error ? (
        <div className="absolute left-3 right-3 top-3 z-[1000] rounded-card border border-threatRed/30 bg-white/95 p-2 text-xs text-threatRed shadow">
          {error}
        </div>
      ) : null}
      {!isMapLoaded ? (
        <div className="absolute left-3 right-3 top-3 z-[1000] rounded-card border border-borderDefault bg-white/95 p-2 text-xs text-textSecondary shadow">
          Loading Mappls map...
        </div>
      ) : null}
      <div ref={mapRef} className="h-full min-h-[360px] w-full" />
    </div>
  );
}
