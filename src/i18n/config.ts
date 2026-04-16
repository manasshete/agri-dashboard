import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import hi from "./locales/hi.json";
import mr from "./locales/mr.json";

export const supportedLngs = ["en", "hi", "mr"] as const;
export type SupportedLng = (typeof supportedLngs)[number];

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    mr: { translation: mr },
  },
  lng: typeof navigator !== "undefined" ? navigator.language.slice(0, 2) : "en",
  fallbackLng: "en",
  supportedLngs: [...supportedLngs],
  interpolation: { escapeValue: false },
});

export default i18n;
