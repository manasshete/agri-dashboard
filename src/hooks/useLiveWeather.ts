import { useEffect, useState } from "react";
import { fetchLiveWeather, type LiveWeather } from "@/api/liveWeather";

export function useLiveWeather(latitude: number, longitude: number) {
  const [data, setData] = useState<LiveWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const next = await fetchLiveWeather(latitude, longitude);
        if (!mounted) return;
        setData(next);
        setError(null);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "weather load failed");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 120000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [latitude, longitude]);

  return { data, loading, error };
}
