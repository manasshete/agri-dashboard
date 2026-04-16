import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import i18n from "@/i18n/config";
import App from "./App";
import "./index.css";

function syncDocumentI18n() {
  document.documentElement.lang = i18n.language.split("-")[0] || "en";
  document.documentElement.dir = i18n.dir();
}
syncDocumentI18n();
i18n.on("languageChanged", syncDocumentI18n);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  </StrictMode>
);
