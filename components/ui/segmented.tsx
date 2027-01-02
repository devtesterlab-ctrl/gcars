"use client";

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T | null;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  onClear?: () => void;
  columns?: 2 | 3 | 4;
}

const COLUMN_CLASSES = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
} as const;

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  onClear,
  columns = 2,
}: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="space-y-1.5">
      <span className="block">
        {label}
      </span>
      <div className={`grid gap-2 ${COLUMN_CLASSES[columns]}`}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => (selected && onClear ? onClear() : onChange(option.value))}
              className={`h-10 rounded-xl border px-3 text-xs font-semibold ${
                selected
                  ? "border-[#1C1C21] bg-[#1C1C21] text-white"
                  : "border-[#E4E4E7] bg-white text-[#1C1C21] hover:border-black/30"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
