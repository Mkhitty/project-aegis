"use client";

import React from "react";

type Props = {
  label?: string;
  value?: string | number;
  onChange?: (v: string) => void;
  type?: string;
  placeholder?: string;
};

export default function Input({ label, value, onChange, type = "text", placeholder }: Props) {
  return (
    <div className="w-full">
      {label && <label className="mb-2 block text-sm font-medium text-slate-600">{label}</label>}
      <input
        type={type}
        value={value === undefined ? "" : String(value)}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-base shadow-sm"
      />
    </div>
  );
}
