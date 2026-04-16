import { useTranslation } from "react-i18next";

const swatches: { key: string; class: string }[] = [
  { key: "legendHigh", class: "bg-threatRed" },
  { key: "legendMed", class: "bg-threatAmber" },
  { key: "legendOk", class: "bg-agriGreen" },
  { key: "legendSprayed", class: "bg-sprayCyan" },
];

export function MapLegend() {
  const { t } = useTranslation();
  return (
    <div className="pointer-events-none absolute bottom-3 start-3 z-[400] rounded-lg border border-borderDefault bg-cardWhite/95 px-3 py-2 text-xs shadow-card backdrop-blur">
      <ul className="flex flex-col gap-1">
        {swatches.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-textPrimary">
            <span className={`h-2.5 w-2.5 rounded-sm ${s.class}`} aria-hidden />
            {t(`map.${s.key}`)}
          </li>
        ))}
      </ul>
    </div>
  );
}
