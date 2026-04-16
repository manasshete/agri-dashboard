import { MAP_CENTER } from "@/mocks/fields";
import type { Zone } from "@/types/domain";

/** Demo polygons are authored around `MAP_CENTER`; shift them to the farmer’s saved anchor. */
export function translateLatLng(
  point: [number, number],
  anchor: [number, number] = MAP_CENTER
): [number, number] {
  const [lat, lng] = point;
  const dLat = anchor[0] - MAP_CENTER[0];
  const dLng = anchor[1] - MAP_CENTER[1];
  return [lat + dLat, lng + dLng];
}

export function translateRing(
  ring: [number, number][],
  anchor: [number, number]
): [number, number][] {
  return ring.map((p) => translateLatLng(p, anchor));
}

export function translateZones(zones: Zone[], anchor: [number, number]): Zone[] {
  return zones.map((z) => ({
    ...z,
    polygon: translateRing(z.polygon, anchor),
  }));
}
