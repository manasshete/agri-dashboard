import { useContext } from "react";
import { AppUiContext } from "@/context/appUi";

export function useAppUi() {
  const v = useContext(AppUiContext);
  if (!v) throw new Error("useAppUi must be used within AppUiProvider");
  return v;
}
