"use client";

import React from "react";
import Header from "../../components/Header";
import { useSession } from "../../context/SessionContext";
import Link from "next/link";
import { formatDate, formatDateTime } from "../../utils/date";

const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

export default function ReviewPage() {
  const { session, trades, loading, error } = useSession();

  const sessionTrades = React.useMemo(
    () => trades.filter((trade) => trade.sessionId === session?.id),
    [trades, session]
  );

  const totalTrades = sessionTrades.length;
  const wins = sessionTrades.filter((trade) => trade.outcome === "Win").length;
  const losses = sessionTrades.filter((trade) => trade.outcome === "Loss").length;
  const winRate = totalTrades ? Math.round((wins / totalTrades) * 100) : 0;

  const totalPnl = React.useMemo(() => {
    return sessionTrades.reduce((sum, trade) => {
      const entry = Number(trade.entry);
      const takeProfit = Number(trade.takeProfit);
      const stopLoss = Number(trade.stopLoss);
      if (!Number.isFinite(entry) || !Number.isFinite(takeProfit) || !Number.isFinite(stopLoss)) return sum;
      return sum + (trade.outcome === "Win" ? takeProfit - entry : trade.outcome === "Loss" ? stopLoss - entry : 0);
    }, 0);
  }, [sessionTrades]);

  const averageRR = React.useMemo(() => {
    const values = sessionTrades.map((trade) => {
      const entry = Number(trade.entry);
      const stopLoss = Number(trade.stopLoss);
      const takeProfit = Number(trade.takeProfit);
      if (!Number.isFinite(entry) || !Number.isFinite(stopLoss) || !Number.isFinite(takeProfit)) return null;
      const rr = trade.direction === "Buy"
        ? (takeProfit - entry) / (entry - stopLoss)
        : (entry - takeProfit) / (stopLoss - entry);
      return Number.isFinite(rr) && rr > 0 ? rr : null;
    }).filter((rr): rr is number => rr !== null);
    return values.length ? values.reduce((sum, rr) => sum + rr, 0) / values.length : null;
  }, [sessionTrades]);

  const mistakes = React.useMemo(() => {
    return sessionTrades.filter((trade) => trade.notes?.toLowerCase().includes("mistake") || trade.notes?.toLowerCase().includes("error"));
  }, [sessionTrades]);

  const bestTrade = React.useMemo(
    () => sessionTrades.filter((trade) => trade.outcome === "Win").sort((a, b) => Number(b.takeProfit) - Number(a.takeProfit))[0] ?? null,
    [sessionTrades]
  );

  const worstTrade = React.useMemo(
    () => sessionTrades.filter((trade) => trade.outcome === "Loss").sort((a, b) => Number(a.stopLoss) - Number(b.stopLoss))[0] ?? null,
    [sessionTrades]
  );

  const lessons = React.useMemo(() => {
    return sessionTrades
      .map((trade) => trade.notes)
      .filter((note): note is string => Boolean(note))
      .slice(0, 3);
  }, [sessionTrades]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Daily Review" subtitle="Loading review…" />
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
            <Header title="Daily Review" subtitle="Unable to load review" />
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
        <Header title="Daily Review" subtitle={formatDate(new Date())} />

        <div className="grid gap-5 lg:grid-cols-2">
          <MetricCard label="Total Trades" value={totalTrades.toString()} />
          <MetricCard label="Wins" value={wins.toString()} />
          <MetricCard label="Losses" value={losses.toString()} />
          <MetricCard label="Win Rate" value={`${winRate}%`} />
          <MetricCard label="Net P/L" value={formatCurrency(totalPnl)} />
          <MetricCard label="Avg. RR" value={averageRR ? `1:${averageRR.toFixed(2)}` : "—"} />
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Trade Gallery</h2>
          {sessionTrades.length === 0 ? (
            <p className="text-sm text-slate-600">No trades recorded for this session.</p>
          ) : (
            <div className="space-y-3">
              {sessionTrades.map((trade) => (
                <div key={trade.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-sm font-semibold text-slate-950">{trade.pair}</p>
                  <p className="text-xs text-slate-500">{formatDateTime(trade.createdAt)}</p>
                  <p className="mt-2 text-sm text-slate-600">Outcome: {trade.outcome}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Lessons Learned</h2>
          {lessons.length ? (
            <ul className="space-y-2 text-sm text-slate-600">
              {lessons.map((lesson) => (
                <li key={lesson} className="list-disc pl-5">{lesson}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600">Capture trade notes to build your review.</p>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <SummaryCard label="Best Trade" value={bestTrade ? bestTrade.pair : "—"} />
            <SummaryCard label="Worst Trade" value={worstTrade ? worstTrade.pair : "—"} />
          </div>
          {mistakes.length > 0 ? (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <p className="font-semibold">Mistakes identified:</p>
              <ul className="mt-2 list-disc pl-5">
                {mistakes.map((trade) => (
                  <li key={trade.id}>{trade.notes}</li>
                ))}
              </ul>
            </div>
          ) : null}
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

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-3 text-xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}
