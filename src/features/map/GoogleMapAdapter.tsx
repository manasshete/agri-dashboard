import { MapPin } from "lucide-react";
import type { FieldMapViewProps } from "./mapTypes";

/**
 * Placeholder for Google Maps JavaScript API integration.
 * Implement polygon overlays here when `import.meta.env.VITE_GOOGLE_MAPS_KEY` is set.
 */
export function GoogleMapAdapter(props: FieldMapViewProps) {
  void props;
  const key = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined;
  return (
    <div className="flex min-h-[320px] flex-1 flex-col items-center justify-center gap-3 rounded-card border border-dashed border-borderDefault bg-deepNavy/5 p-6 text-center">
      <MapPin className="h-10 w-10 text-primaryBlue" aria-hidden />
      <p className="max-w-sm text-sm text-textSecondary">
        Google Maps adapter is not wired in this build.{" "}
        {key
          ? "Key is present — replace FieldMapLeaflet with GoogleMapAdapter when overlays are implemented."
          : "Set VITE_GOOGLE_MAPS_KEY in .env to enable future satellite + overlay integration."}
      </p>
    </div>
  );
}
