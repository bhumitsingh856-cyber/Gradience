"use client";
import { useEffect, useState } from "react";
export function Range({
  label,
  value,
  onChange,
  min = -5,
  max = 5,
  step = 0.01,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  const [draft, set] = useState("" + value);
  useEffect(() => set("" + Number(value.toFixed(5))), [value]);
  return (
    <div className="range" role="group" aria-label={label + " controls"}>
      <span>{label}</span>
      <input
        aria-label={label + " value"}
        type="number"
        step={step}
        value={draft}
        min={min}
        max={max}
        onChange={(e) => {
          set(e.target.value);
          const v = e.target.valueAsNumber;
          if (v >= min && v <= max && (step !== 1 || Number.isInteger(v)))
            onChange(v);
        }}
        onBlur={() => set("" + Number(value.toFixed(5)))}
      />
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
    </div>
  );
}
