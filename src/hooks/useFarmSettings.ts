import { useContext } from "react";
import { FarmSettingsContext } from "@/context/farmSettings";

export function useFarmSettings() {
  const v = useContext(FarmSettingsContext);
  if (!v) throw new Error("useFarmSettings must be used within FarmSettingsProvider");
  return v;
}
