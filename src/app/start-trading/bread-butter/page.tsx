import React from "react";
import Header from "../../../components/Header";
import { formatDate } from "../../../utils/date";

export default function BreadButter() {
  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-xl px-5 py-8">
        <div className="rounded-2xl bg-white/90 p-5 shadow-md">
          <Header title="Bread & Butter Setup" subtitle={formatDate(new Date())} />
          <p className="text-sm text-slate-600">Placeholder for bread & butter setups.</p>
        </div>
      </main>
    </div>
  );
}
