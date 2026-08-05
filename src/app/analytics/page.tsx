"use client";

import React from "react";
import Header from "../../components/Header";
import { useSession } from "../../context/SessionContext";
import { formatDate } from "../../utils/date";
import Link from "next/link";

const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

export default function AnalyticsPage() {
  const { sessions, trades, loading, error } = useSession();

  const monthlyTrades = React.useMemo(() => {
    const now = new Date();
    return trades.filter((trade) => {
      const date = new Date(trade.createdAt);
      return date.getUTCFullYear() === now.getUTCFullYear() && date.getUTCMonth() === now.getUTCMonth();
    });
  }, [trades]);

  const totalProfit = React.useMemo(() => {
    return monthlyTrades.reduce((sum, trade) => {
      const entry = Number(trade.entry);
      const takeProfit = Number(trade.takeProfit);
      const stopLoss = Number(trade.stopLoss);
      if (!Number.isFinite(entry) || !Number.isFinite(takeProfit) || !Number.isFinite(stopLoss)) return sum;
      const pnl = trade.outcome === "Win" ? takeProfit - entry : trade.outcome === "Loss" ? stopLoss - entry : 0;
      return sum + pnl;
    }, 0);
  }, [monthlyTrades]);

  const totalTrades = monthlyTrades.length;
  const wins = monthlyTrades.filter((trade) => trade.outcome === "Win").length;
  const winRate = totalTrades ? Math.round((wins / totalTrades) * 100) : 0;

  const averageRR = React.useMemo(() => {
    const rrValues = monthlyTrades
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
    if (!rrValues.length) return null;
    return rrValues.reduce((sum, rr) => sum + rr, 0) / rrValues.length;
  }, [monthlyTrades]);

  const bestPair = React.useMemo(() => {
    const performance: Record<string, number> = {};
    monthlyTrades.forEach((trade) => {
      const entry = Number(trade.entry);
      const takeProfit = Number(trade.takeProfit);
      const stopLoss = Number(trade.stopLoss);
      if (!Number.isFinite(entry) || !Number.isFinite(takeProfit) || !Number.isFinite(stopLoss)) return;
      const pnl = trade.outcome === "Win" ? takeProfit - entry : trade.outcome === "Loss" ? stopLoss - entry : 0;
      performance[trade.pair] = (performance[trade.pair] ?? 0) + pnl;
    });
    const pairs = Object.entries(performance);
    return pairs.sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  }, [monthlyTrades]);

  const worstPair = React.useMemo(() => {
    const performance: Record<string, number> = {};
    monthlyTrades.forEach((trade) => {
      const entry = Number(trade.entry);
      const takeProfit = Number(trade.takeProfit);
      const stopLoss = Number(trade.stopLoss);
      if (!Number.isFinite(entry) || !Number.isFinite(takeProfit) || !Number.isFinite(stopLoss)) return;
      const pnl = trade.outcome === "Win" ? takeProfit - entry : trade.outcome === "Loss" ? stopLoss - entry : 0;
      performance[trade.pair] = (performance[trade.pair] ?? 0) + pnl;
    });
    const pairs = Object.entries(performance);
    return pairs.sort((a, b) => a[1] - b[1])[0]?.[0] ?? "—";
  }, [monthlyTrades]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Analytics" subtitle="Loading analytics…" />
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
            <Header title="Analytics" subtitle="Unable to load analytics" />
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
        <Header title="Analytics" subtitle={formatDate(new Date())} />

        <div className="grid gap-5 lg:grid-cols-2">
          <MetricCard label="Monthly Trades" value={totalTrades.toString()} />
          <MetricCard label="Win Rate" value={`${winRate}%`} />
          <MetricCard label="Total Profit" value={formatCurrency(totalProfit)} />
          <MetricCard label="Avg. RR" value={averageRR ? `1:${averageRR.toFixed(2)}` : "—"} />
          <MetricCard label="Best Pair" value={bestPair} />
          <MetricCard label="Worst Pair" value={worstPair} />
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Daily P/L</h2>
            <span className="text-sm text-slate-500">{monthlyTrades.length} trades this month</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {monthlyTrades.slice(0, 10).map((trade) => {
              const entry = Number(trade.entry);
              const takeProfit = Number(trade.takeProfit);
              const stopLoss = Number(trade.stopLoss);
              const pnl = trade.outcome === "Win" ? takeProfit - entry : trade.outcome === "Loss" ? stopLoss - entry : 0;
              return (
                <div key={trade.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-semibold text-slate-950">{trade.pair}</p>
                  <p className="text-xs text-slate-500">{formatDate(trade.createdAt)}</p>
                  <p className={`mt-2 text-sm font-semibold ${pnl >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                    {formatCurrency(pnl)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Session History</h2>
          <div className="space-y-3">
            {sessions.length === 0 ? (
              <p className="text-sm text-slate-600">No session history yet.</p>
            ) : (
              sessions.map((session) => (
                <div key={session.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{formatDate(session.createdAt ?? new Date())}</p>
                      <p className="text-xs text-slate-500">{session.pair} · {session.bias}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">Saved</span>
                  </div>
                </div>
              ))
            )}
          </div>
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
