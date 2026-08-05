"use client";

import React from "react";
import { useSession } from "../../context/SessionContext";
import Header from "../../components/Header";
import { formatDateTime } from "../../utils/date";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function TradeDetailsPage() {
  const router = useRouter();
  const { trades, loading, error } = useSession();
  const trade = trades[0] ?? null;

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Trade Details" subtitle="Loading…" />
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Trade Details" subtitle="Unable to load" />
            <p className="mt-4 text-sm text-rose-600">{error}</p>
            <Link href="/dashboard">Back</Link>
          </div>
        </main>
      </div>
    );
  }

  if (!trade) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Trade Details" subtitle="No trade found" />
            <Link href="/dashboard">Back to Dashboard</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-3xl px-5 py-8">
        <Header title="Trade Details" subtitle={formatDateTime(trade.createdAt)} />

        <div className="grid gap-5 sm:grid-cols-2">
          <DetailCard label="Pair" value={trade.pair} />
          <DetailCard label="Direction" value={trade.direction} />
          <DetailCard label="Outcome" value={trade.outcome} />
          <DetailCard label="Entry" value={trade.entry.toString()} />
          <DetailCard label="Stop Loss" value={trade.stopLoss.toString()} />
          <DetailCard label="Take Profit" value={trade.takeProfit.toString()} />
          <DetailCard label="Risk" value={`${trade.risk.toFixed(2)}%`} />
          <DetailCard label="Confidence" value="N/A" />
          <DetailCard label="Emotion" value={trade.notes ? "Captured" : "N/A"} />
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <h2 className="mb-3 text-lg font-semibold">Notes</h2>
          <p className="text-sm leading-7 text-slate-700">{trade.notes ?? "No notes recorded."}</p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="button" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white" onClick={() => router.back()}>
            Close
          </button>
          <Link href="/dashboard" className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-950 text-center">
            Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}

function DetailCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
    </div>
  );
}
