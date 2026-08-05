"use client";

import React from "react";
import Header from "../../../components/Header";
import Button from "../../../components/Button";
import Link from "next/link";
import { useSession } from "../../../context/SessionContext";
import { useRouter } from "next/navigation";
import { formatDate } from "../../../utils/date";
import { formatRR } from "../../../utils/trade";

const formatTimeOnly = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${date.getUTCHours().toString().padStart(2, "0")}:${date.getUTCMinutes().toString().padStart(2, "0")}`;
};

export default function SessionDashboard() {
  const router = useRouter();
  const { session, trades, loading, error } = useSession();

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Session Dashboard" subtitle="Loading session…" />
            <p className="mt-4 text-sm text-slate-600">Loading your current trading session.</p>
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
            <Header title="Session Dashboard" subtitle="Error" />
            <p className="mt-4 text-sm text-rose-600">{error}</p>
            <div className="mt-4">
              <Button full onClick={() => router.push('/start-trading')}>Back to Setup</Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const totalTrades = trades.length;
  const wins = trades.filter((trade) => trade.outcome === "Win").length;
  const losses = trades.filter((trade) => trade.outcome === "Loss").length;
  const breakevens = trades.filter((trade) => trade.outcome === "Breakeven").length;
  const winRate = totalTrades ? Math.round((wins / totalTrades) * 100) : 0;

  const rrValues = trades
    .map((trade) => {
      const entry = Number(trade.entry);
      const stopLoss = Number(trade.stopLoss);
      const takeProfit = Number(trade.takeProfit);
      if (!Number.isFinite(entry) || !Number.isFinite(stopLoss) || !Number.isFinite(takeProfit)) return null;
      if (trade.direction === "Buy") {
        const rr = (takeProfit - entry) / (entry - stopLoss);
        return Number.isFinite(rr) && rr > 0 ? rr : null;
      }
      const rr = (entry - takeProfit) / (stopLoss - entry);
      return Number.isFinite(rr) && rr > 0 ? rr : null;
    })
    .filter((rr): rr is number => rr !== null);
  const averageRR = rrValues.length ? rrValues.reduce((sum, rr) => sum + rr, 0) / rrValues.length : null;
  const totalRiskTaken = trades.reduce((sum, trade) => {
    const riskValue = Number(trade.risk ?? 0);
    return sum + (Number.isFinite(riskValue) ? riskValue : 0);
  }, 0);

  if (!session) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Session Dashboard" subtitle={formatDate(new Date())} />
            <p className="text-sm text-slate-600">No session data found. Return to setup.</p>
            <div className="mt-4">
              <Button full onClick={() => router.push('/start-trading')}>Back to Setup</Button>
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
          <Header title="Session Dashboard" subtitle={formatDate(new Date())} />

          <div className="mb-5 rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold">Session Stats</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <StatBox label="Total Trades" value={totalTrades.toString()} />
              <StatBox label="Wins" value={wins.toString()} tone="success" />
              <StatBox label="Losses" value={losses.toString()} tone="danger" />
              <StatBox label="Breakevens" value={breakevens.toString()} tone="accent" />
              <StatBox label="Win Rate" value={`${winRate}%`} />
              <StatBox label="Avg. RR" value={averageRR ? `1:${averageRR.toFixed(2)}` : "—"} />
              <StatBox label="Total Risk" value={`${totalRiskTaken.toFixed(2)}%`} className="sm:col-span-3" />
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Trades</h2>
              <span className="text-sm text-slate-500">{trades.length} saved</span>
            </div>
            {trades.length === 0 ? (
              <p className="text-sm text-slate-600">No trades recorded yet. Add a new trade to see it here.</p>
            ) : (
              <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm">
                <div className="hidden grid-cols-6 gap-4 border-b border-slate-200 bg-slate-100 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 sm:grid">
                  <div className="col-span-2">Pair</div>
                  <div>Bias</div>
                  <div>Outcome</div>
                  <div>RR</div>
                  <div>Risk</div>
                  <div>Time</div>
                </div>
                <ul className="divide-y divide-slate-200">
                  {trades.map((trade) => {
                    const entryValue = Number(trade.entry);
                    const stopLossValue = Number(trade.stopLoss);
                    const takeProfitValue = Number(trade.takeProfit);
                    const riskValue = Number(trade.risk ?? 0);
                    const validEntry = Number.isFinite(entryValue);
                    const validStopLoss = Number.isFinite(stopLossValue);
                    const validTakeProfit = Number.isFinite(takeProfitValue);
                    const rrValue = validEntry && validStopLoss && validTakeProfit
                      ? trade.direction === "Buy"
                        ? (takeProfitValue - entryValue) / (entryValue - stopLossValue)
                        : (entryValue - takeProfitValue) / (stopLossValue - entryValue)
                      : null;
                    const riskLabel = Number.isFinite(riskValue) ? `${riskValue.toFixed(2)}%` : "—";
                    const timeLabel = trade.createdAt ? formatTimeOnly(trade.createdAt) : "—";

                    return (
                      <li key={trade.id}>
                        <Link
                          href={`/start-trading/trade/${trade.id}`}
                          className="grid gap-4 px-4 py-4 transition hover:bg-slate-50 sm:grid-cols-6 sm:items-center"
                        >
                          {/* Pair column */}
                          <div className="sm:col-span-1">
                            <p className="text-sm font-semibold text-slate-950">{trade.pair || "—"}</p>
                            {/* Mobile: show badges under pair */}
                            <div className="mt-2 flex flex-wrap gap-2 text-xs sm:hidden">
                              <span className={`rounded-full px-2 py-1 ${
                                trade.direction === "Buy"
                                  ? "bg-slate-900 text-white"
                                  : "bg-slate-100 text-slate-900"
                              }`}>
                                {trade.direction}
                              </span>
                              <span className={`rounded-full px-2 py-1 ${
                                trade.outcome === "Win"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : trade.outcome === "Loss"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}>
                                {trade.outcome}
                              </span>
                            </div>
                          </div>

                          {/* Bias (Buy/Sell) column - desktop only */}
                          <div className="hidden items-center sm:flex">
                            <span className={`rounded-full px-2 py-1 ${
                              trade.direction === "Buy" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-900"
                            }`}>{trade.direction}</span>
                          </div>

                          {/* Outcome column - desktop only */}
                          <div className="hidden items-center sm:flex">
                            <span className={`rounded-full px-2 py-1 ${
                              trade.outcome === "Win"
                                ? "bg-emerald-100 text-emerald-800"
                                : trade.outcome === "Loss"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                            }`}>{trade.outcome}</span>
                          </div>

                          {/* RR */}
                          <div className="text-sm font-medium text-slate-700">{formatRR(rrValue)}</div>

                          {/* Risk % */}
                          <div className="text-sm font-medium text-slate-700">{riskLabel}</div>

                          {/* Time */}
                          <div className="text-sm font-medium text-slate-500">{timeLabel}</div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Session Summary */}
          <div className="mb-6 rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold">Session Summary</h2>
            {trades.length === 0 ? (
              <div className="text-sm text-slate-600">No trades yet. Summary will appear here once you add trades.</div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                {/* compute metrics */}
                {(() => {
                  // Build per-trade metrics
                  const metrics = trades.map((t) => {
                    const entry = Number(t.entry);
                    const stopLoss = Number(t.stopLoss);
                    const takeProfit = Number(t.takeProfit);
                    const risk = Number(t.risk ?? 0);
                    const valid = Number.isFinite(entry) && Number.isFinite(stopLoss) && Number.isFinite(takeProfit);
                    const rr = valid
                      ? t.direction === "Buy"
                        ? (takeProfit - entry) / (entry - stopLoss)
                        : (entry - takeProfit) / (stopLoss - entry)
                      : null;
                    return { id: t.id, pair: t.pair, outcome: t.outcome, rr: Number.isFinite(Number(rr)) ? (rr as number) : null, risk: Number.isFinite(risk) ? risk : 0 };
                  });

                  const wins = metrics.filter((m) => m.outcome === "Win" && m.rr !== null) as Array<{rr:number,pair?:string}>;
                  const losses = metrics.filter((m) => m.outcome === "Loss" && m.rr !== null) as Array<{rr:number,pair?:string}>;
                  const highestRisk = metrics.reduce((max, m) => Math.max(max, m.risk ?? 0), 0);
                  const totalRRWon = wins.reduce((s, w) => s + (w.rr ?? 0), 0);
                  const totalRRLost = losses.reduce((s, l) => s + (l.rr ?? 0), 0);
                  const netRR = totalRRWon - totalRRLost;

                  const bestTrade = wins.length ? wins.reduce((a, b) => (a.rr > b.rr ? a : b)) : null;
                  const worstTrade = losses.length ? losses.reduce((a, b) => (a.rr > b.rr ? a : b)) : null;

                  const formatPairWithRR = (p?: string, r?: number | null) => {
                    if (!p || r == null || !Number.isFinite(r)) return "—";
                    return `${p} — 1:${r.toFixed(2)}`;
                  };

                  return (
                    <>
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Best Trade</p>
                        <p className="mt-2 text-sm font-semibold text-slate-950">{bestTrade ? formatPairWithRR(bestTrade.pair, bestTrade.rr) : "—"}</p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Worst Trade</p>
                        <p className="mt-2 text-sm font-semibold text-slate-950">{worstTrade ? formatPairWithRR(worstTrade.pair, worstTrade.rr) : "—"}</p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Highest Risk Taken</p>
                        <p className="mt-2 text-sm font-semibold text-slate-950">{Number.isFinite(highestRisk) ? `${highestRisk.toFixed(2)}%` : "—"}</p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Total RR Won</p>
                        <p className="mt-2 text-sm font-semibold text-slate-950">{totalRRWon ? `1:${totalRRWon.toFixed(2)}` : "—"}</p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Total RR Lost</p>
                        <p className="mt-2 text-sm font-semibold text-slate-950">{totalRRLost ? `1:${totalRRLost.toFixed(2)}` : "—"}</p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Net RR</p>
                        <p className={`mt-2 text-sm font-semibold ${netRR >= 0 ? "text-emerald-900" : "text-rose-900"}`}>{`1:${netRR.toFixed(2)}`}</p>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          <div className="grid gap-3">
            <Link href="/start-trading/new-trade" className="w-full block">
              <div className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-center text-white transition hover:bg-slate-800">New Trade</div>
            </Link>

            <Link href="/start-trading/missed-setup" className="w-full block">
              <div className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-center text-white transition hover:bg-slate-800">Missed Setup</div>
            </Link>

            <Link href="/start-trading/bread-butter" className="w-full block">
              <div className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-center text-white transition hover:bg-slate-800">Bread &amp; Butter Setup</div>
            </Link>

            <Link href="/start-trading/finish" className="w-full block">
              <div className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-center text-white transition hover:bg-slate-800">Finish Trading Day</div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatBox({
  label,
  value,
  tone = "neutral",
  className = "",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "success" | "danger" | "accent";
  className?: string;
}) {
  const toneStyles = {
    neutral: "bg-white text-slate-950",
    success: "bg-emerald-100 text-emerald-900",
    danger: "bg-rose-100 text-rose-900",
    accent: "bg-amber-100 text-amber-900",
  };

  return (
    <div className={`rounded-2xl border border-slate-200 bg-slate-50 p-4 ${className}`}>
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className={`mt-2 text-xl font-semibold ${toneStyles[tone]}`}>{value}</p>
    </div>
  );
}
