export type LiveWeather = {
  temperatureC: number;
  windSpeedKmh: number;
  fetchedAt: string;
};

type OpenMeteoCurrent = {
  temperature_2m: number;
  wind_speed_10m: number;
  time: string;
};

export async function fetchLiveWeather(latitude: number, longitude: number): Promise<LiveWeather> {
  const qs = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,wind_speed_10m",
    wind_speed_unit: "kmh",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${qs.toString()}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`weather fetch failed: ${res.status}`);
  }
  const data = (await res.json()) as { current?: OpenMeteoCurrent };
  const current = data.current;
  if (!current) {
    throw new Error("weather payload missing current");
  }
  return {
    temperatureC: Number(current.temperature_2m),
    windSpeedKmh: Number(current.wind_speed_10m),
    fetchedAt: current.time,
  };
}
