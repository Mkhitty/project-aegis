export type TradeOutcome = "Win" | "Loss" | "Breakeven";

export type Trade = {
  id: string;
  sessionId?: string | null;
  pair: string;
  direction: "Buy" | "Sell";
  entry: number;
  stopLoss: number;
  takeProfit: number;
  risk: number;
  outcome: TradeOutcome;
  notes?: string;  beforeEntryPath?: string | null;
  duringTradePath?: string | null;
  afterExitPath?: string | null;  createdAt: string;
};

export type ParsedPrice = number | null;

export const parsePrice = (value: string): ParsedPrice => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export const calculateRiskReward = (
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

import { formatDateTime } from "./date";

export const formatRR = (rr: number | null) => (rr ? `1:${rr.toFixed(2)}` : "—");

export const formatTradeDateTime = (value: string) => {
  try {
    return formatDateTime(value);
  } catch {
    return value;
  }
};
