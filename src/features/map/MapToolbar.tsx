import { Expand, Flame, Layers, Route } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";

export function MapToolbar({
  onFullscreen,
}: {
  onFullscreen: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="absolute start-3 top-3 z-[400] flex flex-wrap gap-2">
      <ToolbarChip icon={Layers} label={t("map.toolbarZones")} />
      <ToolbarChip icon={Route} label={t("map.toolbarPath")} />
      <ToolbarChip icon={Flame} label={t("map.toolbarHeat")} />
      <Button
        variant="secondary"
        className="!min-h-9 !px-3 !py-1.5 text-xs shadow-card"
        onClick={onFullscreen}
        type="button"
      >
        <Expand className="h-4 w-4" aria-hidden />
        {t("map.toolbarFs")}
      </Button>
    </div>
  );
}

function ToolbarChip({ icon: Icon, label }: { icon: typeof Layers; label: string }) {
  return (
    <button
      type="button"
      className="inline-flex items-center gap-1.5 rounded-full border border-borderDefault bg-cardWhite/95 px-3 py-1.5 text-xs font-semibold text-textPrimary shadow-card backdrop-blur hover:bg-cardWhite focus-visible:outline focus-visible:outline-2 focus-visible:outline-primaryBlue"
    >
      <Icon className="h-3.5 w-3.5 text-primaryBlue" aria-hidden />
      {label}
    </button>
  );
}
