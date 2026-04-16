/**
 * Map integration seam: swap `FieldMapLeaflet` for `GoogleMapAdapter` when
 * Google Maps overlays are implemented and `VITE_GOOGLE_MAPS_KEY` is available.
 */
export { FieldMapLeaflet } from "./FieldMapLeaflet";
export { GoogleMapAdapter } from "./GoogleMapAdapter";
export { MapplsMapAdapter } from "./MapplsMapAdapter";
export type { FieldMapViewProps } from "./mapTypes";
