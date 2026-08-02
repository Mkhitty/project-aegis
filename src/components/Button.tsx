"use client";

import React from "react";

type Props = {
  children: React.ReactNode;
  onClick?: () => void;
  full?: boolean;
  disabled?: boolean;
  className?: string;
};

export default function Button({
  children,
  onClick,
  full = false,
  disabled = false,
  className = "",
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${full ? "w-full" : "inline-block"} rounded-2xl px-5 py-3 text-white transition ${
        disabled
          ? "cursor-not-allowed bg-slate-300 text-slate-600"
          : "bg-slate-950 hover:bg-slate-800"
      } ${className}`.trim()}
    >
      {children}
    </button>
  );
}
