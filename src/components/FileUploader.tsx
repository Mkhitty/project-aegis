"use client";

import React from "react";

type Props = {
  onFile?: (file: File | null) => void;
  label?: string;
};

export default function FileUploader({ onFile, label }: Props) {
  const [name, setName] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setName(f ? f.name : null);
    onFile?.(f);
  }

  return (
    <div>
      {label && <label className="mb-2 block text-sm font-medium text-slate-600">{label}</label>}
      <div className="relative">
        <div
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          className="flex h-40 w-full cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-white text-sm text-slate-500"
        >
          <div className="text-center">
            <div className="mb-2 text-base font-medium text-slate-700">Upload Screenshot</div>
            <div className="text-xs text-slate-400">PNG, JPG — max 5MB</div>
            {name && <div className="mt-2 text-xs text-slate-600">{name}</div>}
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
        >
          Upload Screenshot
        </button>
      </div>
    </div>
  );
}
