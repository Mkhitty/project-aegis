import React from "react";
import Header from "../../../components/Header";
import { formatDate } from "../../../utils/date";

export default function FinishTrading() {
  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-xl px-5 py-8">
        <div className="rounded-2xl bg-white/90 p-5 shadow-md">
          <Header title="Finish Trading Day" subtitle={formatDate(new Date())} />
          <p className="text-sm text-slate-600">Placeholder for ending the trading day.</p>
        </div>
      </main>
    </div>
  );
}
