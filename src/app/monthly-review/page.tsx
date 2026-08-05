"use client";

import React from "react";
import Header from "../../components/Header";
import { useSession } from "../../context/SessionContext";
import { formatDate } from "../../utils/date";
import Link from "next/link";

const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

export default function MonthlyReviewPage() {
  const { trades, loading, error } = useSession();

  const totalTrades = trades.length;
  const wins = trades.filter((trade) => trade.outcome === "Win").length;
  const winRate = totalTrades ? Math.round((wins / totalTrades) * 100) : 0;

  const totalProfit = trades.reduce((sum, trade) => {
    const entry = Number(trade.entry);
    const takeProfit = Number(trade.takeProfit);
    const stopLoss = Number(trade.stopLoss);
    if (!Number.isFinite(entry) || !Number.isFinite(takeProfit) || !Number.isFinite(stopLoss)) return sum;
    return sum + (trade.outcome === "Win" ? takeProfit - entry : trade.outcome === "Loss" ? stopLoss - entry : 0);
  }, 0);

  const averageRR = React.useMemo(() => {
    const rrValues = trades
      .map((trade) => {
        const entry = Number(trade.entry);
        const stopLoss = Number(trade.stopLoss);
        const takeProfit = Number(trade.takeProfit);
        if (!Number.isFinite(entry) || !Number.isFinite(stopLoss) || !Number.isFinite(takeProfit)) return null;
        const rr = trade.direction === "Buy"
          ? (takeProfit - entry) / (entry - stopLoss)
          : (entry - takeProfit) / (stopLoss - entry);
        return Number.isFinite(rr) && rr > 0 ? rr : null;
      })
      .filter((rr): rr is number => rr !== null);
    return rrValues.length ? rrValues.reduce((sum, rr) => sum + rr, 0) / rrValues.length : null;
  }, [trades]);

  const bestWeek = "TBD";
  const worstWeek = "TBD";
  const bestPair = "TBD";
  const biggestMistake = "Review your notes for patterns.";
  const mostImprovedHabit = "Stick to your plan regularly.";

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Monthly Review" subtitle="Loading…" />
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
            <Header title="Monthly Review" subtitle="Unable to load" />
            <p className="mt-4 text-sm text-rose-600">{error}</p>
            <div className="mt-4">
              <Link href="/">Back to Dashboard</Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-5xl px-5 py-8">
        <Header title="Monthly Review" subtitle={formatDate(new Date())} />

        <div className="grid gap-5 lg:grid-cols-3">
          <MetricCard label="Total Trades" value={totalTrades.toString()} />
          <MetricCard label="Total Profit" value={formatCurrency(totalProfit)} />
          <MetricCard label="Win Rate" value={`${winRate}%`} />
          <MetricCard label="Avg. RR" value={averageRR ? `1:${averageRR.toFixed(2)}` : "—"} />
          <MetricCard label="Best Week" value={bestWeek} />
          <MetricCard label="Worst Week" value={worstWeek} />
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Most Traded Pair</h2>
          <p className="mt-2 text-sm text-slate-600">{bestPair}</p>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Insights</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li>Biggest mistake: {biggestMistake}</li>
            <li>Most improved habit: {mostImprovedHabit}</li>
          </ul>
        </section>
      </main>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}
