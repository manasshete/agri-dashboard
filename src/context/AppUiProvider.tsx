import { useMemo, useState, type ReactNode } from "react";
import { AppUiContext } from "./appUi";

export function AppUiProvider({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const value = useMemo(
    () => ({
      sidebarCollapsed,
      setSidebarCollapsed,
      toggleSidebar: () => {
        setSidebarCollapsed((c) => !c);
      },
    }),
    [sidebarCollapsed]
  );
  return <AppUiContext.Provider value={value}>{children}</AppUiContext.Provider>;
}
