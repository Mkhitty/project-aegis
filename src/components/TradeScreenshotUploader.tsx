"use client";

import React from "react";
import Button from "./Button";
import type { ScreenshotKind } from "../lib/supabaseService";

const LABELS: Record<ScreenshotKind, string> = {
  before_entry: "Before Entry",
  during_trade: "During Trade",
  after_exit: "After Exit",
};

type Props = {
  kind: ScreenshotKind;
  currentPath?: string | null;
  onUpload: (file: File) => void;
  onDelete: () => void;
  loading?: boolean;
  error?: string | null;
};

export default function TradeScreenshotUploader({
  kind,
  currentPath,
  onUpload,
  onDelete,
  loading = false,
  error = null,
}: Props) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = React.useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    setFileName(file.name);
    onUpload(file);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-950">{LABELS[kind]}</p>
          <p className="text-xs text-slate-500">Upload a screenshot from desktop or mobile.</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => inputRef.current?.click()}
            className="bg-slate-950 text-white"
            disabled={loading}
          >
            {currentPath ? "Replace" : "Upload"}
          </Button>
          {currentPath ? (
            <Button onClick={onDelete} className="bg-white text-slate-950 border border-slate-200" disabled={loading}>
              Delete
            </Button>
          ) : null}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {currentPath ? (
        <p className="mt-3 text-sm text-slate-600">Stored screenshot available.</p>
      ) : (
        <p className="mt-3 text-sm text-slate-600">Supported formats: PNG, JPG, WEBP. Max 5 MB.</p>
      )}

      {fileName ? (
        <p className="mt-2 text-sm text-slate-700">Selected: {fileName}</p>
      ) : null}

      {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
      {loading ? <p className="mt-3 text-sm text-slate-500">Uploading…</p> : null}
    </div>
  );
}
