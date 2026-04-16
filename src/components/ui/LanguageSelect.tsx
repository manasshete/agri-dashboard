import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import type { SupportedLng } from "@/i18n/config";
import { supportedLngs } from "@/i18n/config";

const labels: Record<SupportedLng, string> = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
};

export function LanguageSelect({ compact }: { compact?: boolean }) {
  const { i18n } = useTranslation();
  const lng = (supportedLngs.includes(i18n.language as SupportedLng)
    ? i18n.language
    : "en") as SupportedLng;

  return (
    <label className="flex items-center gap-2 text-sm text-textPrimary">
      <Globe className="h-4 w-4 shrink-0 text-textSecondary" aria-hidden />
      {!compact ? <span className="sr-only">Language</span> : null}
      <select
        className="min-h-touch cursor-pointer rounded-button border border-borderDefault bg-cardWhite px-2 py-1.5 font-medium text-textPrimary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primaryBlue"
        value={lng}
        onChange={(e) => {
          void i18n.changeLanguage(e.target.value);
        }}
      >
        {supportedLngs.map((code) => (
          <option key={code} value={code}>
            {labels[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
