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

type PageProps = {
  searchParams: {
    tradeId?: string;
  };
};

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

export default function NewTrade({ searchParams }: PageProps) {
  const { addTrade, updateTrade, trades } = useSession();
  const router = useRouter();
  const tradeId = React.useMemo(
    () => searchParams.tradeId ?? undefined,
    [searchParams]
  );

  const [pair, setPair] = React.useState<string>(WATCHLIST[0].value);
  const [direction, setDirection] = React.useState<"Buy" | "Sell">("Buy");
  const [entry, setEntry] = React.useState<string>("");
  const [stopLoss, setStopLoss] = React.useState<string>("");
  const [takeProfit, setTakeProfit] = React.useState<string>("");
  const [risk, setRisk] = React.useState<number>(0.5);
  const [outcome, setOutcome] = React.useState<TradeOutcome>(OUTCOME_OPTIONS[0]);
  const [notes, setNotes] = React.useState<string>("");
  const [hasTouchedPair, setHasTouchedPair] = React.useState(false);
  const [hasTouchedDirection, setHasTouchedDirection] = React.useState(false);
  const [hasTouchedEntry, setHasTouchedEntry] = React.useState(false);
  const [hasTouchedStopLoss, setHasTouchedStopLoss] = React.useState(false);
  const [hasTouchedTakeProfit, setHasTouchedTakeProfit] = React.useState(false);
  const [hasTouchedRisk, setHasTouchedRisk] = React.useState(false);
  const [hasTouchedOutcome, setHasTouchedOutcome] = React.useState(false);
  const [hasTouchedNotes, setHasTouchedNotes] = React.useState(false);

  const editingTrade = React.useMemo(
    () => (tradeId ? trades.find((trade) => trade.id === tradeId) ?? null : null),
    [tradeId, trades]
  );

  const effectivePair = editingTrade && !hasTouchedPair ? editingTrade.pair : pair;
  const effectiveDirection = editingTrade && !hasTouchedDirection ? editingTrade.direction : direction;
  const effectiveEntry = editingTrade && !hasTouchedEntry ? editingTrade.entry.toString() : entry;
  const effectiveStopLoss = editingTrade && !hasTouchedStopLoss ? editingTrade.stopLoss.toString() : stopLoss;
  const effectiveTakeProfit = editingTrade && !hasTouchedTakeProfit ? editingTrade.takeProfit.toString() : takeProfit;
  const effectiveRisk = editingTrade && !hasTouchedRisk ? editingTrade.risk : risk;
  const effectiveOutcome = editingTrade && !hasTouchedOutcome ? editingTrade.outcome : outcome;
  const effectiveNotes = editingTrade && !hasTouchedNotes ? editingTrade.notes ?? "" : notes;

  const parsedEffectiveEntry = React.useMemo(() => parsePrice(effectiveEntry), [effectiveEntry]);
  const parsedEffectiveStopLoss = React.useMemo(() => parsePrice(effectiveStopLoss), [effectiveStopLoss]);
  const parsedEffectiveTakeProfit = React.useMemo(() => parsePrice(effectiveTakeProfit), [effectiveTakeProfit]);

  const rr = React.useMemo(
    () => calculateRiskReward(parsedEffectiveEntry, parsedEffectiveStopLoss, parsedEffectiveTakeProfit, effectiveDirection),
    [parsedEffectiveEntry, parsedEffectiveStopLoss, parsedEffectiveTakeProfit, effectiveDirection]
  );

  const rrLabel = rr ? `1:${rr.toFixed(2)}` : "—";

  const isFormValid = React.useMemo(
    () => isTradeFormValid(effectivePair, parsedEffectiveEntry, parsedEffectiveStopLoss, parsedEffectiveTakeProfit, rr),
    [effectivePair, parsedEffectiveEntry, parsedEffectiveStopLoss, parsedEffectiveTakeProfit, rr]
  );

  const save = React.useCallback(() => {
    if (!isFormValid || parsedEffectiveEntry === null || parsedEffectiveStopLoss === null || parsedEffectiveTakeProfit === null || rr === null) {
      return;
    }

    if (editingTrade) {
      updateTrade({
        id: editingTrade.id,
        pair: effectivePair,
        direction: effectiveDirection,
        entry: parsedEffectiveEntry,
        stopLoss: parsedEffectiveStopLoss,
        takeProfit: parsedEffectiveTakeProfit,
        risk: effectiveRisk,
        outcome: effectiveOutcome,
        notes: effectiveNotes,
        createdAt: editingTrade.createdAt,
      });

      router.push(`/start-trading/trade/${editingTrade.id}`);
      return;
    }

    addTrade({
      pair: effectivePair,
      direction: effectiveDirection,
      entry: parsedEffectiveEntry,
      stopLoss: parsedEffectiveStopLoss,
      takeProfit: parsedEffectiveTakeProfit,
      risk: effectiveRisk,
      outcome: effectiveOutcome,
      notes: effectiveNotes,
    });

    router.push("/start-trading/continue");
  }, [addTrade, editingTrade, effectiveDirection, effectiveOutcome, effectivePair, effectiveNotes, effectiveRisk, isFormValid, parsedEffectiveEntry, parsedEffectiveStopLoss, parsedEffectiveTakeProfit, rr, router, updateTrade]);

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-xl px-5 py-6">
        <div className="rounded-2xl bg-white/90 p-5 shadow-md">
          <Header title="New Trade" subtitle="Record your next execution." />

          <div className="space-y-5 mt-4">
            <Selector
              label="Pair"
              options={WATCHLIST}
              value={effectivePair}
              onChange={(value) => {
                setPair(value);
                setHasTouchedPair(true);
              }}
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">Buy / Sell</label>
              <div className="flex gap-3">
                {(["Buy", "Sell"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setDirection(option);
                      setHasTouchedDirection(true);
                    }}
                    className={`flex-1 rounded-full px-4 py-3 text-sm font-medium transition ${
                      effectiveDirection === option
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
              <Input
                label="Entry Price"
                type="number"
                value={effectiveEntry}
                onChange={(value) => {
                  setEntry(value);
                  setHasTouchedEntry(true);
                }}
                placeholder="e.g. 1.2345"
              />
              <Input
                label="Stop Loss"
                type="number"
                value={effectiveStopLoss}
                onChange={(value) => {
                  setStopLoss(value);
                  setHasTouchedStopLoss(true);
                }}
                placeholder="e.g. 1.2320"
              />
              <Input
                label="Take Profit"
                type="number"
                value={effectiveTakeProfit}
                onChange={(value) => {
                  setTakeProfit(value);
                  setHasTouchedTakeProfit(true);
                }}
                placeholder="e.g. 1.2400"
              />
              <div className="sm:col-span-2">
                <Slider
                  label="Risk %"
                  value={effectiveRisk}
                  onChange={(value) => {
                    setRisk(value);
                    setHasTouchedRisk(true);
                  }}
                  min={0}
                  max={2}
                  step={0.01}
                />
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
                    onClick={() => {
                      setOutcome(option);
                      setHasTouchedOutcome(true);
                    }}
                    className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                      effectiveOutcome === option
                        ? "border-slate-950 bg-slate-950 text-white"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <TextArea
              label="Large Notes"
              value={effectiveNotes}
              onChange={(value) => {
                setNotes(value);
                setHasTouchedNotes(true);
              }}
              placeholder="What are you seeing?"
            />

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
