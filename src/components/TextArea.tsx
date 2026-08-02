"use client";

import React from "react";

type Props = {
  label?: string;
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
};

export default function TextArea({ label, value, onChange, placeholder }: Props) {
  return (
    <div className="w-full">
      {label && <label className="mb-2 block text-sm font-medium text-slate-600">{label}</label>}
      <textarea
        className="h-28 w-full rounded-xl border border-slate-200 p-3 text-sm shadow-sm"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
