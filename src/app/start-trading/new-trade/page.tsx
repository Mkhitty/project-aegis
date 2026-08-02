"use client";

import React from "react";
import Header from "../../../components/Header";
import Input from "../../../components/Input";
import Selector from "../../../components/Selector";
import Slider from "../../../components/Slider";
import TextArea from "../../../components/TextArea";
import Button from "../../../components/Button";
import { useSession } from "../../../context/SessionContext";
import { useRouter } from "next/navigation";
import { WATCHLIST } from "../../../constants/watchlist";
const OUTCOME_OPTIONS = ["Win", "Loss", "Breakeven"] as const;

type TradeOutcome = (typeof OUTCOME_OPTIONS)[number];

type ParsedPrice = number | null;

const parsePrice = (value: string): ParsedPrice => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const calculateRiskReward = (
  entry: ParsedPrice,
  stopLoss: ParsedPrice,
  takeProfit: ParsedPrice,
  direction: "Buy" | "Sell"
): number | null => {
  if (entry === null || stopLoss === null || takeProfit === null) return null;

  const riskValue = direction === "Buy" ? entry - stopLoss : stopLoss - entry;
  const rewardValue = direction === "Buy" ? takeProfit - entry : entry - takeProfit;

  if (riskValue <= 0 || rewardValue <= 0) return null;
  return rewardValue / riskValue;
};

const isTradeFormValid = (
  pair: string,
  entry: ParsedPrice,
  stopLoss: ParsedPrice,
  takeProfit: ParsedPrice,
  rr: number | null
) => {
  return Boolean(pair && entry !== null && stopLoss !== null && takeProfit !== null && rr !== null);
};

export default function NewTrade() {
  const { addTrade, updateTrade, trades } = useSession();
  const router = useRouter();
  const [tradeId, setTradeId] = React.useState<string | undefined>(undefined);

  const [pair, setPair] = React.useState<string>(WATCHLIST[0].value);
  const [direction, setDirection] = React.useState<"Buy" | "Sell">("Buy");
  const [entry, setEntry] = React.useState<string>("");
  const [stopLoss, setStopLoss] = React.useState<string>("");
  const [takeProfit, setTakeProfit] = React.useState<string>("");
  const [risk, setRisk] = React.useState<number>(0.5);
  const [outcome, setOutcome] = React.useState<TradeOutcome>(OUTCOME_OPTIONS[0]);
  const [notes, setNotes] = React.useState<string>("");

  const parsedEntry = React.useMemo(() => parsePrice(entry), [entry]);
  const parsedStopLoss = React.useMemo(() => parsePrice(stopLoss), [stopLoss]);
  const parsedTakeProfit = React.useMemo(() => parsePrice(takeProfit), [takeProfit]);

  const editingTrade = React.useMemo(
    () => (tradeId ? trades.find((trade) => trade.id === tradeId) ?? null : null),
    [tradeId, trades]
  );

  React.useEffect(() => {
    const search = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    setTradeId(search?.get("tradeId") ?? undefined);
  }, []);

  const rr = React.useMemo(
    () => calculateRiskReward(parsedEntry, parsedStopLoss, parsedTakeProfit, direction),
    [parsedEntry, parsedStopLoss, parsedTakeProfit, direction]
  );

  const rrLabel = rr ? `1:${rr.toFixed(2)}` : "—";

  const isFormValid = React.useMemo(
    () => isTradeFormValid(pair, parsedEntry, parsedStopLoss, parsedTakeProfit, rr),
    [pair, parsedEntry, parsedStopLoss, parsedTakeProfit, rr]
  );

  React.useEffect(() => {
    if (!editingTrade) return;

    setPair(editingTrade.pair);
    setDirection(editingTrade.direction);
    setEntry(editingTrade.entry.toString());
    setStopLoss(editingTrade.stopLoss.toString());
    setTakeProfit(editingTrade.takeProfit.toString());
    // Coerce legacy/string risk values into a numeric percentage
    try {
      const rawRisk = editingTrade.risk as unknown;
      let numericRisk = 0;
      if (typeof rawRisk === "number") numericRisk = rawRisk;
      else if (typeof rawRisk === "string") {
        const cleaned = rawRisk.replace("%", "").trim();
        const parsed = Number(cleaned);
        numericRisk = Number.isFinite(parsed) ? parsed : 0;
      }
      setRisk(numericRisk);
    } catch (e) {
      // Fallback to 0 on unexpected values
      console.warn("[NewTrade] failed to coerce editingTrade.risk", editingTrade.risk, e);
      setRisk(0);
    }
    setOutcome(editingTrade.outcome);
    setNotes(editingTrade.notes ?? "");
  }, [editingTrade]);

  const save = React.useCallback(() => {
    if (!isFormValid || parsedEntry === null || parsedStopLoss === null || parsedTakeProfit === null || rr === null) {
      return;
    }

    if (editingTrade) {
      updateTrade({
        id: editingTrade.id,
        pair,
        direction,
        entry: parsedEntry,
        stopLoss: parsedStopLoss,
        takeProfit: parsedTakeProfit,
        risk,
        outcome,
        notes,
        createdAt: editingTrade.createdAt,
      });

      router.push(`/start-trading/trade/${editingTrade.id}`);
      return;
    }

    addTrade({
      pair,
      direction,
      entry: parsedEntry,
      stopLoss: parsedStopLoss,
      takeProfit: parsedTakeProfit,
      risk,
      outcome,
      notes,
    });

    router.push("/start-trading/continue");
  }, [addTrade, direction, editingTrade, isFormValid, notes, outcome, pair, parsedEntry, parsedStopLoss, parsedTakeProfit, rr, risk, router, updateTrade]);

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-xl px-5 py-6">
        <div className="rounded-2xl bg-white/90 p-5 shadow-md">
          <Header title="New Trade" subtitle="Record your next execution." />

          <div className="space-y-5 mt-4">
            <Selector label="Pair" options={WATCHLIST} value={pair} onChange={setPair} />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">Buy / Sell</label>
              <div className="flex gap-3">
                {(["Buy", "Sell"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setDirection(option)}
                    className={`flex-1 rounded-full px-4 py-3 text-sm font-medium transition ${
                      direction === option
                        ? "bg-slate-950 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Entry Price" type="number" value={entry} onChange={setEntry} placeholder="e.g. 1.2345" />
              <Input label="Stop Loss" type="number" value={stopLoss} onChange={setStopLoss} placeholder="e.g. 1.2320" />
              <Input label="Take Profit" type="number" value={takeProfit} onChange={setTakeProfit} placeholder="e.g. 1.2400" />
              <div className="sm:col-span-2">
                <Slider label="Risk %" value={risk} onChange={setRisk} min={0} max={2} step={0.01} />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <div className="flex items-center justify-between gap-4">
                <span className="font-medium">RR</span>
                <span className="text-slate-900 font-semibold">{rrLabel}</span>
              </div>
              <p className="mt-2 text-slate-500">Auto-calculated from entry, stop loss, and take profit.</p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">Outcome</label>
              <div className="grid gap-3 sm:grid-cols-3">
                {OUTCOME_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setOutcome(option)}
                    className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                      outcome === option
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <TextArea label="Large Notes" value={notes} onChange={setNotes} placeholder="What are you seeing?" />

            <div className="mt-4">
              <Button full onClick={save} disabled={!isFormValid}>
                Save Trade
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
