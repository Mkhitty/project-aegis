"use client";

import React from "react";
import { useRouter, useParams } from "next/navigation";
import Header from "../../../../components/Header";
import Button from "../../../../components/Button";
import { useSession } from "../../../../context/SessionContext";
import { loadFromStorage } from "../../../../utils/storage";
import { Trade, formatRR, formatTradeDateTime, parsePrice } from "../../../../utils/trade";

export default function TradeDetails() {
  const router = useRouter();
  const params = useParams();
  const tradeId = params?.id as string | undefined;
  const { deleteTrade } = useSession();
  const [trade, setTrade] = React.useState<Trade | null>(null);

  React.useEffect(() => {
    if (!tradeId) {
      setTrade(null);
      return;
    }

    const storedTrades = loadFromStorage<Trade[]>("aegis.trades") ?? [];
    const matchedTrade = storedTrades.find((entry) => entry.id === tradeId) ?? null;

    setTrade(matchedTrade);
  }, [tradeId]);

  if (!trade) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-[32px] bg-white/95 p-6 shadow-xl shadow-slate-200/70">
            <Header title="Trade Details" subtitle="Trade not found" />
            <p className="mt-4 text-sm text-slate-600">This trade may have been removed or the link is invalid.</p>
            <div className="mt-6">
              <Button full onClick={() => router.push("/start-trading/continue")}>Back to Dashboard</Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const entryValue = parsePrice(String(trade.entry));
  const stopLossValue = parsePrice(String(trade.stopLoss));
  const takeProfitValue = parsePrice(String(trade.takeProfit));
  const riskValue = Number(trade.risk);
  const riskLabel = Number.isFinite(riskValue) ? `${riskValue.toFixed(2)}%` : "—";
  const rrValue =
    entryValue !== null && stopLossValue !== null && takeProfitValue !== null
      ? trade.direction === "Buy"
        ? (takeProfitValue - entryValue) / (entryValue - stopLossValue)
        : (entryValue - takeProfitValue) / (stopLossValue - entryValue)
      : null;
  const createdDate = new Date(trade.createdAt);
  const createdAtLabel =
    !Number.isNaN(createdDate.getTime()) ? formatTradeDateTime(trade.createdAt) : "—";

  const handleDelete = () => {
    const confirmed = window.confirm("Delete this trade? This action cannot be undone.");
    if (!confirmed) return;
    deleteTrade(trade.id);
    router.push("/start-trading/continue");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 antialiased">
      <main className="mx-auto max-w-xl px-5 py-8">
        <div className="rounded-[32px] bg-white p-6 shadow-xl shadow-slate-200/70">
          <div className="flex flex-col gap-5">
            <div className="space-y-3">
              <p className="text-sm font-medium uppercase tracking-[0.28em] text-slate-500">Trade Details</p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-4xl font-semibold tracking-tight text-slate-950">{trade.pair || "—"}</h1>
                  <p className="mt-1 text-sm text-slate-500">{trade.direction} · {trade.outcome}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={trade.direction === "Buy" ? "primary" : "secondary"}>
                    {trade.direction}
                  </Badge>
                  <Badge variant={trade.outcome === "Win" ? "success" : trade.outcome === "Loss" ? "danger" : "accent"}>
                    {trade.outcome}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <StatCard label="Entry" value={entryValue !== null ? entryValue.toString() : "—"} />
              <StatCard label="Stop Loss" value={stopLossValue !== null ? stopLossValue.toString() : "—"} />
              <StatCard label="Take Profit" value={takeProfitValue !== null ? takeProfitValue.toString() : "—"} />
              <StatCard label="Risk %" value={riskLabel} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InfoCard title="Risk / Reward" value={formatRR(rrValue)} />
              <InfoCard title="Recorded" value={createdAtLabel} />
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.17em] text-slate-500">Notes</p>
              <p className="text-sm leading-7 text-slate-700">{trade.notes || "No notes added."}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Button full onClick={() => router.push(`/start-trading/new-trade?tradeId=${trade.id}`)}>Edit Trade</Button>
              <Button full className="bg-rose-600 hover:bg-rose-500" onClick={handleDelete}>
                Delete Trade
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Badge({
  children,
  variant,
}: {
  children: React.ReactNode;
  variant: "primary" | "secondary" | "success" | "danger" | "accent";
}) {
  const styles = {
    primary: "bg-slate-950 text-white",
    secondary: "bg-slate-100 text-slate-950",
    success: "bg-emerald-100 text-emerald-800",
    danger: "bg-rose-100 text-rose-800",
    accent: "bg-amber-100 text-amber-800",
  };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[variant]}`}>
      {children}
    </span>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{title}</p>
      <p className="mt-3 text-base font-semibold text-slate-950">{value}</p>
    </div>
  );
}
