import { Bell, CloudSun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LanguageSelect } from "@/components/ui/LanguageSelect";
import { useFarmSettings } from "@/hooks/useFarmSettings";
import { useActiveWeatherLocation } from "@/hooks/useActiveWeatherLocation";
import { useLiveWeather } from "@/hooks/useLiveWeather";

export function TopHeader({ title }: { title: string }) {
  const { t } = useTranslation();
  const { farmName, latitude, longitude } = useFarmSettings();
  const [activeLat, activeLng] = useActiveWeatherLocation([latitude, longitude]);
  const { data: weather } = useLiveWeather(activeLat, activeLng);
  const profileInitial = farmName.trim().charAt(0).toUpperCase() || "F";
  const now = new Date();
  const hour = now.getHours();
  const currentTime = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const wind = weather ? Math.round(weather.windSpeedKmh) : null;
  const inPreferredTimeWindow = (hour >= 6 && hour <= 10) || (hour >= 16 && hour <= 18);
  const weatherStatus = (() => {
    if (wind == null) return `Time ${currentTime}`;
    if (wind > 18) return `Time ${currentTime} · Avoid spraying now`;
    if (!inPreferredTimeWindow) return `Time ${currentTime} · Better at 06:00-10:00 or 16:00-18:00`;
    if (wind > 12) return `Time ${currentTime} · Use caution (wind high)`;
    return `Time ${currentTime} · Good spray window`;
  })();
  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-borderDefault bg-cardWhite px-4 shadow-sm">
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold text-deepNavy">{title}</h1>
      <div className="hidden items-center gap-2 rounded-full border border-borderDefault bg-surfaceWhite px-3 py-1.5 text-xs font-medium text-textSecondary md:flex">
        <CloudSun className="h-4 w-4 text-primaryBlue" aria-hidden />
        {t("header.weatherGood", {
          temp: weather ? Math.round(weather.temperatureC) : "--",
          wind: weather ? Math.round(weather.windSpeedKmh) : "--",
        })}{" "}
        · {weatherStatus}
      </div>
      <LanguageSelect />
      <button
        type="button"
        className="relative rounded-full p-2 text-textSecondary hover:bg-surfaceWhite hover:text-textPrimary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primaryBlue"
        aria-label={t("header.notifications")}
      >
        <Bell className="h-5 w-5" />
        <span className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-threatRed" aria-hidden />
      </button>
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primaryBlue/15 text-sm font-bold text-primaryBlue"
        title={t("header.profile")}
      >
        {profileInitial}
      </div>
    </header>
  );
}
