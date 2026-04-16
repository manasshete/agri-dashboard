import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Map,
  MapPinned,
  MessageCircle,
  Settings,
  BarChart3,
} from "lucide-react";
import { useAppUi } from "@/hooks/useAppUi";
import { useFarmSettings } from "@/hooks/useFarmSettings";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryBlue ${
    isActive
      ? "bg-primaryBlue/10 text-primaryBlue"
      : "text-textSecondary hover:bg-surfaceWhite hover:text-textPrimary"
  }`;

export function Sidebar() {
  const { t } = useTranslation();
  const { sidebarCollapsed, toggleSidebar } = useAppUi();
  const w = sidebarCollapsed ? "w-[72px]" : "w-60";

  const { farmName, parcelLabel } = useFarmSettings();
  const initial = farmName.trim().charAt(0).toUpperCase() || "F";

  return (
    <aside
      className={`${w} flex shrink-0 flex-col border-e border-borderDefault bg-deepNavy text-cardWhite transition-[width] duration-200`}
    >
      <div className="flex h-14 items-center justify-between gap-2 border-b border-white/10 px-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-agriGreen/30">
            <Leaf className="h-5 w-5 text-cardWhite" aria-hidden />
          </span>
          {!sidebarCollapsed ? (
            <span className="truncate font-semibold tracking-tight">{t("app.name")}</span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-lg p-2 text-cardWhite/80 hover:bg-white/10 hover:text-cardWhite focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cardWhite"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-2" aria-label="Main">
        <NavLink to="/dashboard" className={navClass} title={t("nav.dashboard")}>
          <LayoutDashboard className="h-5 w-5 shrink-0" aria-hidden />
          {!sidebarCollapsed ? <span className="truncate">{t("nav.dashboard")}</span> : null}
        </NavLink>
        <NavLink to="/" end className={navClass} title={t("nav.fieldMap")}>
          <Map className="h-5 w-5 shrink-0" aria-hidden />
          {!sidebarCollapsed ? <span className="truncate">{t("nav.fieldMap")}</span> : null}
        </NavLink>
        <NavLink to="/farm-mapper" className={navClass} title={t("nav.farmMapper")}>
          <MapPinned className="h-5 w-5 shrink-0" aria-hidden />
          {!sidebarCollapsed ? <span className="truncate">{t("nav.farmMapper")}</span> : null}
        </NavLink>
        <NavLink to="/chat" className={navClass} title={t("nav.chat")}>
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden />
          {!sidebarCollapsed ? <span className="truncate">{t("nav.chat")}</span> : null}
        </NavLink>
        <NavLink to="/reports" className={navClass} title={t("nav.reports")}>
          <BarChart3 className="h-5 w-5 shrink-0" aria-hidden />
          {!sidebarCollapsed ? <span className="truncate">{t("nav.reports")}</span> : null}
        </NavLink>
        <NavLink to="/settings" className={navClass} title={t("nav.settings")}>
          <Settings className="h-5 w-5 shrink-0" aria-hidden />
          {!sidebarCollapsed ? <span className="truncate">{t("nav.settings")}</span> : null}
        </NavLink>
      </nav>

      <div className="border-t border-white/10 p-2">
        <div
          className={`flex items-center gap-2 rounded-lg bg-white/5 px-2 py-2 ${sidebarCollapsed ? "justify-center" : ""}`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primaryBlue/40 text-xs font-bold">
            {initial}
          </div>
          {!sidebarCollapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{farmName}</p>
              <p className="truncate text-xs text-cardWhite/70">
                {parcelLabel.trim() || t("settings.parcelEmpty")}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
