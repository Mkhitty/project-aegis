"use client";

import React from "react";
import { loadFromStorage, saveToStorage } from "../utils/storage";

type Session = {
  pair: string;
  bias: string;
  confidence: number;
  narrative: string;
  checklist?: Record<string, boolean>;
};

type TradeOutcome = "Win" | "Loss" | "Breakeven";

type Trade = {
  id: string;
  pair: string;
  direction: "Buy" | "Sell";
  entry: number;
  stopLoss: number;
  takeProfit: number;
  risk: number;
  outcome: TradeOutcome;
  notes?: string;
  createdAt: string;
};

type SessionContextType = {
  session: Session | null;
  setSession: (s: Session) => void;
  updateSession: (s: Partial<Session>) => void;
  clear: () => void;
  trades: Trade[];
  addTrade: (t: Omit<Trade, 'id' | 'createdAt'>) => void;
  updateTrade: (trade: Trade) => void;
  deleteTrade: (tradeId: string) => void;
};

const SessionContext = React.createContext<SessionContextType | undefined>(undefined);

const generateTradeId = () => crypto.randomUUID?.() ?? String(Date.now());

const normalizeTrades = (raw: unknown): { trades: Trade[]; migrated: boolean } => {
  if (!Array.isArray(raw)) return { trades: [], migrated: false };

  const seenIds = new Set<string>();
  let migrated = false;

  const trades = raw.map((item) => {
    const trade = item as Trade;
    const rawId = trade.id;
    let id = "";

    if (typeof rawId === "string") {
      id = rawId.trim();
    } else if (rawId !== undefined && rawId !== null) {
      id = String(rawId).trim();
    }

    if (!id) {
      id = generateTradeId();
      migrated = true;
    }

    if (typeof rawId !== "string" || id !== rawId) {
      migrated = true;
    }

    while (seenIds.has(id)) {
      id = generateTradeId();
      migrated = true;
    }

    seenIds.add(id);
    // Coerce numeric fields that may have been stored as strings (e.g. "0.5%" or "0.5")
    const coerceNumber = (v: unknown) => {
      if (typeof v === "number") return v;
      if (typeof v === "string") {
        const cleaned = v.replace("%", "").trim();
        const parsed = Number(cleaned);
        return Number.isFinite(parsed) ? parsed : 0;
      }
      return 0;
    };

    const normalizedTrade: Trade = {
      ...trade,
      id,
      entry: coerceNumber((trade as any).entry),
      stopLoss: coerceNumber((trade as any).stopLoss),
      takeProfit: coerceNumber((trade as any).takeProfit),
      risk: coerceNumber((trade as any).risk),
      createdAt: typeof trade.createdAt === "string" ? trade.createdAt : new Date().toISOString(),
    };

    if (
      typeof (trade as any).entry !== "number" ||
      typeof (trade as any).stopLoss !== "number" ||
      typeof (trade as any).takeProfit !== "number" ||
      typeof (trade as any).risk !== "number"
    ) {
      migrated = true;
    }

    return normalizedTrade;
  });

  return { trades, migrated };
};

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSessionState] = React.useState<Session | null>(() => {
    try {
      return loadFromStorage<Session>("aegis.session");
    } catch {
      return null;
    }
  });
  const [trades, setTrades] = React.useState<Trade[]>(() => {
    try {
      const stored = loadFromStorage<Trade[]>("aegis.trades") ?? [];
      const { trades: normalizedTrades, migrated } = normalizeTrades(stored);
      if (migrated) {
        saveToStorage("aegis.trades", normalizedTrades);
      }
      return normalizedTrades;
    } catch {
      return [];
    }
  });
  React.useEffect(() => {
    if (session) saveToStorage("aegis.session", session);
    else if (typeof window !== "undefined") localStorage.removeItem("aegis.session");
  }, [session]);

  React.useEffect(() => {
    try {
      console.debug("[SessionContext] saving trades", { countBeforeSave: trades.length });
      saveToStorage("aegis.trades", trades);
      console.debug("[SessionContext] saved trades", { countAfterSave: trades.length });
    } catch (e) {
      console.error("[SessionContext] saveToStorage threw", e);
    }
  }, [trades]);

  const setSession = (s: Session) => setSessionState(s);
  const updateSession = (s: Partial<Session>) =>
    setSessionState((prev) => ({ ...(prev ?? {}), ...s } as Session));
  const clear = () => setSessionState(null);

  const addTrade = (t: Omit<Trade, 'id' | 'createdAt'>) => {
    const trade: Trade = {
      ...t,
      id: crypto.randomUUID?.() ?? String(Date.now()),
      createdAt: new Date().toISOString(),
    };
    setTrades((s) => {
      try {
        console.debug("[SessionContext] addTrade before", { currentCount: s.length });
        const next = [trade, ...s];
        console.debug("[SessionContext] addTrade after", { nextCount: next.length });
        return next;
      } catch (e) {
        console.error("[SessionContext] addTrade failed", e);
        return s;
      }
    });
  };

  const updateTrade = (updatedTrade: Trade) => {
    setTrades((currentTrades) =>
      currentTrades.map((trade) => (trade.id === updatedTrade.id ? updatedTrade : trade))
    );
  };

  const deleteTrade = (tradeId: string) => {
    setTrades((currentTrades) => currentTrades.filter((trade) => trade.id !== tradeId));
  };

  return (
    <SessionContext.Provider value={{ session, setSession, updateSession, clear, trades, addTrade, updateTrade, deleteTrade }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = React.useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
