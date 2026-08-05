"use client";

import React from "react";
import Link from "next/link";
import Header from "../../components/Header";
import { useSession } from "../../context/SessionContext";
import { formatDate } from "../../utils/date";

const VERSES = [
  { reference: "Philippians 4:13", text: "I can do all things through him who strengthens me." },
  { reference: "Proverbs 3:5-6", text: "Trust in the Lord with all your heart, and do not lean on your own understanding." },
  { reference: "Psalm 23:1", text: "The Lord is my shepherd; I shall not want." },
  { reference: "Isaiah 40:31", text: "But they who wait for the Lord shall renew their strength." },
  { reference: "Matthew 6:33", text: "Seek first the kingdom of God and his righteousness, and all these things will be added to you." },
];

const getDailyVerse = () => {
  const index = new Date().getDate() % VERSES.length;
  return VERSES[index];
};

export default function DashboardPage() {
  const { session, sessions, trades, loading, error } = useSession();
  const verse = getDailyVerse();

  const sessionTrades = React.useMemo(
    () => trades.filter((trade) => trade.sessionId === session?.id),
    [trades, session]
  );

  const wins = sessionTrades.filter((trade) => trade.outcome === "Win").length;
  const winRate = sessionTrades.length ? Math.round((wins / sessionTrades.length) * 100) : 0;

  const risk = session?.confidence ?? 0;

  const profit = sessionTrades.reduce((sum, trade) => {
    const entry = Number(trade.entry);
    const takeProfit = Number(trade.takeProfit);
    const stopLoss = Number(trade.stopLoss);
    if (!Number.isFinite(entry) || !Number.isFinite(takeProfit) || !Number.isFinite(stopLoss)) return sum;
    return sum + (trade.outcome === "Win" ? takeProfit - entry : trade.outcome === "Loss" ? stopLoss - entry : 0);
  }, 0);

  const streak = React.useMemo(() => {
    let winStreak = 0;
    let lossStreak = 0;
    let currentWin = 0;
    let currentLoss = 0;
    trades
      .filter((trade) => trade.sessionId === session?.id)
      .forEach((trade) => {
        if (trade.outcome === "Win") {
          currentWin += 1;
          currentLoss = 0;
          winStreak = Math.max(winStreak, currentWin);
        } else if (trade.outcome === "Loss") {
          currentLoss += 1;
          currentWin = 0;
          lossStreak = Math.max(lossStreak, currentLoss);
        }
      });
    return { winStreak, lossStreak };
  }, [session?.id, trades]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Dashboard" subtitle="Loading…" />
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
            <Header title="Dashboard" subtitle="Unable to load" />
            <p className="mt-4 text-sm text-rose-600">{error}</p>
          </div>
        </main>
      </div>
    );
  }

  const hasSession = Boolean(session);

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-5xl px-5 py-8">
        <Header title="Dashboard" subtitle={formatDate(new Date())} />

        <div className="grid gap-5 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Daily Verse</p>
            <p className="mt-3 text-base leading-7 text-slate-600">“{verse.text}”</p>
            <p className="mt-3 text-sm font-semibold text-slate-950">{verse.reference}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Current Session</p>
                <p className="mt-2 text-xl font-semibold text-slate-950">{session?.pair ?? "No active session"}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Link href="/start-trading" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white text-center">Quick Start Trading</Link>
                {hasSession ? (
                  <Link href="/start-trading/continue" className="rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-950 text-center">Continue Trading</Link>
                ) : null}
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <SummaryCard label="Today's P/L" value={`$${profit.toFixed(2)}`} />
              <SummaryCard label="Win Rate" value={`${winRate}%`} />
              <SummaryCard label="Trades" value={sessionTrades.length.toString()} />
              <SummaryCard label="Risk %" value={`${risk}%`} />
              <SummaryCard label="Winning Streak" value={streak.winStreak.toString()} />
              <SummaryCard label="Losing Streak" value={streak.lossStreak.toString()} />
            </div>
          </div>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Session History</p>
            <span className="text-sm text-slate-500">{sessions.length} sessions</span>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {sessions.map((item) => (
              <Link key={item.id} href={`/start-trading/continue?sessionId=${item.id}`} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-sm transition hover:bg-slate-50">
                <p className="font-semibold text-slate-950">{formatDate(item.updatedAt ?? item.createdAt ?? new Date())}</p>
                <p className="mt-1 text-sm text-slate-500">{item.pair} • {item.bias}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}
