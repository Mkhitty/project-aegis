"use client";

import React from "react";

type Props = {
  items: string[];
  checked?: boolean[];
  onChange?: (checked: boolean[]) => void;
};

export default function Checklist({ items, checked: checkedProp, onChange }: Props) {
  const isControlled = checkedProp !== undefined;
  const [internal, setInternal] = React.useState<boolean[]>(items.map(() => false));

  const checked = isControlled ? (checkedProp as boolean[]) : internal;

  function toggle(i: number) {
    const next = checked.map((v, idx) => (idx === i ? !v : v));
    if (isControlled) {
      onChange?.(next);
    } else {
      setInternal(next);
      onChange?.(next);
    }
  }

  return (
    <div className="w-full">
      <ul className="space-y-3">
        {items.map((it, i) => (
          <li key={it} className="flex items-center gap-3">
            <label className="inline-flex items-center gap-3 w-full cursor-pointer">
              <input
                type="checkbox"
                checked={!!checked[i]}
                onChange={() => toggle(i)}
                className="h-5 w-5 rounded-md border-slate-200"
              />
              <span className="text-sm text-slate-700">{it}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
