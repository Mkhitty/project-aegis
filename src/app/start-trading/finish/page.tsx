"use client";

import React from "react";
import Link from "next/link";
import Header from "../../../components/Header";
import { useRouter } from "next/navigation";
import { useSession } from "../../../context/SessionContext";
import { formatDate } from "../../../utils/date";

export default function FinishTrading() {
  const router = useRouter();
  const { session, trades, loading, error } = useSession();

  const sessionTrades = React.useMemo(
    () => trades.filter((trade) => trade.sessionId === session?.id),
    [session, trades]
  );

  const totalTrades = sessionTrades.length;
  const wins = sessionTrades.filter((trade) => trade.outcome === "Win").length;
  const losses = sessionTrades.filter((trade) => trade.outcome === "Loss").length;
  const winRate = totalTrades ? Math.round((wins / totalTrades) * 100) : 0;

  const totalProfit = sessionTrades.reduce((sum, trade) => {
    const entry = Number(trade.entry);
    const takeProfit = Number(trade.takeProfit);
    const stopLoss = Number(trade.stopLoss);
    if (!Number.isFinite(entry) || !Number.isFinite(takeProfit) || !Number.isFinite(stopLoss)) return sum;
    return sum + (trade.outcome === "Win" ? takeProfit - entry : trade.outcome === "Loss" ? stopLoss - entry : 0);
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Finish Trading Day" subtitle="Loading…" />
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
            <Header title="Finish Trading Day" subtitle="Unable to finish" />
            <p className="mt-4 text-sm text-rose-600">{error}</p>
            <div className="mt-4">
              <Link href="/start-trading/continue">Back to Dashboard</Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-xl px-5 py-8">
        <div className="rounded-2xl bg-white/90 p-5 shadow-md">
          <Header title="Finish Trading Day" subtitle={formatDate(new Date())} />
          <div className="mt-4 space-y-4">
            <p className="text-sm text-slate-600">Review your trading day before ending it.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Summary label="Total Trades" value={totalTrades.toString()} />
              <Summary label="Wins" value={wins.toString()} />
              <Summary label="Losses" value={losses.toString()} />
              <Summary label="Win Rate" value={`${winRate}%`} />
              <Summary label="Net P/L" value={`$${totalProfit.toFixed(2)}`} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
                onClick={() => router.push("/review")}
              >
                View Daily Review
              </button>
              <button
                type="button"
                className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-950"
                onClick={() => router.push("/dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
    </div>
  );
}
