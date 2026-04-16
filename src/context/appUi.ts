import { createContext } from "react";

export type AppUi = {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  toggleSidebar: () => void;
};

export const AppUiContext = createContext<AppUi | null>(null);
