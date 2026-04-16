import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Sidebar } from "./Sidebar";
import { TopHeader } from "./TopHeader";

const titles: Record<string, string> = {
  "/": "map.title",
  "/dashboard": "dashboard.title",
  "/chat": "chatPage.title",
  "/reports": "reports.title",
  "/settings": "settings.title",
};

export function AppShell() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const key = titles[pathname] ?? "map.title";

  return (
    <div className="flex min-h-screen bg-surfaceWhite">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader title={t(key)} />
        <main className="page-fade-enter flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
