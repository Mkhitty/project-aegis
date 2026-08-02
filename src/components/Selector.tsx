"use client";

import React from "react";

type WatchlistOption = {
  value: string;
  label: string;
};

type Props = {
  label?: string;
  options: Array<string | WatchlistOption>;
  value?: string;
  onChange?: (v: string) => void;
};

export default function Selector({ label, options, value, onChange }: Props) {
  const renderOption = (option: string | WatchlistOption) => {
    if (typeof option === "string") {
      return { value: option, label: option };
    }
    return option;
  };

  return (
    <div className="w-full">
      {label && <label className="mb-2 block text-sm font-medium text-slate-600">{label}</label>}
      <select
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-base shadow-sm"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
      >
        {options.map((option) => {
          const { value: optionValue, label: optionLabel } = renderOption(option);
          return (
            <option key={optionValue} value={optionValue}>
              {optionLabel}
            </option>
          );
        })}
      </select>
    </div>
  );
}
