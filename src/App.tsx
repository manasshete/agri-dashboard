import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { FarmSettingsProvider } from "@/context/FarmSettingsProvider";
import { AppUiProvider } from "@/context/AppUiProvider";
import { ChatbotPage } from "@/pages/ChatbotPage";
import { FarmDashboardPage } from "@/pages/FarmDashboardPage";
import { FarmMapperPage } from "@/pages/FarmMapperPage";
import { FieldMapPage } from "@/pages/FieldMapPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { SprayReportsPage } from "@/pages/SprayReportsPage";

export default function App() {
  return (
    <BrowserRouter>
      <FarmSettingsProvider>
        <AppUiProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<FieldMapPage />} />
              <Route path="/dashboard" element={<FarmDashboardPage />} />
              <Route path="/farm-mapper" element={<FarmMapperPage />} />
              <Route path="/chat" element={<ChatbotPage />} />
              <Route path="/reports" element={<SprayReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </AppUiProvider>
      </FarmSettingsProvider>
    </BrowserRouter>
  );
}
