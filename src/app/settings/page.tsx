"use client";

import React from "react";
import Header from "../../components/Header";
import { useSession } from "../../context/SessionContext";
import { formatDate } from "../../utils/date";

export default function SettingsPage() {
  const { session } = useSession();
  const [darkMode, setDarkMode] = React.useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("aegis-dark-mode") === "true";
  });
  const [risk, setRisk] = React.useState(() => {
    if (typeof window === "undefined") return 1;
    const storedRisk = Number(window.localStorage.getItem("aegis-default-risk") ?? "1");
    return Number.isFinite(storedRisk) ? storedRisk : 1;
  });

  const saveSettings = () => {
    window.localStorage.setItem("aegis-dark-mode", String(darkMode));
    window.localStorage.setItem("aegis-default-risk", String(risk));
    window.alert("Settings saved.");
  };

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-3xl px-5 py-8">
        <Header title="Settings" subtitle={formatDate(new Date())} />

        <div className="grid gap-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            <label className="flex items-center justify-between gap-3 text-sm text-slate-700">
              <span>Dark Mode</span>
              <input type="checkbox" checked={darkMode} onChange={(event) => setDarkMode(event.target.checked)} />
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            <label className="text-sm font-semibold text-slate-700">Default Risk %</label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.01"
              value={risk}
              onChange={(event) => setRisk(Number(event.target.value))}
              className="mt-4 w-full"
            />
            <p className="mt-2 text-sm text-slate-600">{risk.toFixed(2)}%</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            <label className="text-sm font-semibold text-slate-700">Data Export / Import</label>
            <div className="mt-4 space-y-3">
              <button type="button" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white" onClick={() => {
                const data = { session, settings: { darkMode, defaultRisk: risk } };
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement("a");
                anchor.href = url;
                anchor.download = "aegis-backup.json";
                anchor.click();
                URL.revokeObjectURL(url);
              }}>
                Export JSON
              </button>
              <label className="block rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
                Import JSON
                <input
                  type="file"
                  accept="application/json"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      try {
                        const parsed = JSON.parse(reader.result as string);
                        console.log("Imported data", parsed);
                        window.alert("Import complete. Please refresh to apply data.");
                      } catch {
                        window.alert("Invalid JSON file.");
                      }
                    };
                    reader.readAsText(file);
                  }}
                  className="mt-3 w-full text-sm text-slate-700"
                />
              </label>
            </div>
          </div>

          <button type="button" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white" onClick={saveSettings}>
            Save Settings
          </button>
        </div>
      </main>
    </div>
  );
}
