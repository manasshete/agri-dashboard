import { useEffect, useState } from "react";
import {
  getActiveWeatherLocation,
  onActiveWeatherLocationChange,
} from "@/state/activeWeatherLocation";

type LatLng = [number, number];

function sameLatLng(a: LatLng, b: LatLng): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

export function useActiveWeatherLocation(fallback: LatLng): LatLng {
  const [active, setActive] = useState<LatLng>(() => getActiveWeatherLocation() ?? fallback);

  useEffect(() => {
    const stored = getActiveWeatherLocation();
    if (stored) {
      setActive((prev) => (sameLatLng(prev, stored) ? prev : stored));
      return;
    }
    setActive((prev) => (sameLatLng(prev, fallback) ? prev : fallback));
  }, [fallback[0], fallback[1]]);

  useEffect(
    () =>
      onActiveWeatherLocationChange((next) => {
        setActive((prev) => (sameLatLng(prev, next) ? prev : next));
      }),
    []
  );

  return active;
}
