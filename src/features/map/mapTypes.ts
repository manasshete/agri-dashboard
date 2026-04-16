import type { SprayPhase, Zone } from "@/types/domain";

export interface FieldMapViewProps {
  center: [number, number];
  boundary: [number, number][];
  zones: Zone[];
  selectedZoneId: string | null;
  onSelectZone: (id: string | null) => void;
  onBoundaryMapped?: (ring: [number, number][]) => void;
  showDronePath: boolean;
  phase: SprayPhase;
  className?: string;
  /** Optional mission path polyline from API (lat/lng pairs). */
  dronePath?: [number, number][];
  /**
   * When true, the map animates to `center` whenever it changes (used after a
   * location search). When false (default) the map fits to `boundary` instead.
   */
  followCenter?: boolean;
}
