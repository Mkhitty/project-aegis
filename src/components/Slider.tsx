"use client";

import React from "react";

type Props = {
  label?: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
};

export default function Slider({ label, value, onChange, min = 0, max = 100, step = 1 }: Props) {
  return (
    <div className="w-full">
      {label && (
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-sm font-medium text-slate-600">{label}</span>
              <span className="text-sm text-slate-500">{Number.isFinite(value) ? `${value.toFixed(2)}%` : "—"}</span>
            </div>
          )}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  );
}
