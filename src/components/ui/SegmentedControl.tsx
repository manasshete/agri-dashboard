import type { ReactNode } from "react";

export type Segment<T extends string> = { value: T; label: ReactNode };

export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
}: {
  segments: Segment<T>[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div
      className="flex flex-wrap gap-1 rounded-lg bg-surfaceWhite p-1"
      role="tablist"
      aria-label="Phase"
    >
      {segments.map((s) => {
        const active = s.value === value;
        return (
          <button
            key={s.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={`min-h-touch flex-1 rounded-md px-2 py-2 text-center text-xs font-semibold transition sm:text-sm ${
              active
                ? "bg-primaryBlue text-white shadow-sm"
                : "text-textSecondary hover:bg-cardWhite hover:text-textPrimary"
            }`}
            onClick={() => {
              onChange(s.value);
            }}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
