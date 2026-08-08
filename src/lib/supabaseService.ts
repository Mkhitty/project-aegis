import { getSupabaseClient } from "./supabaseClient";
import { loadFromStorage, removeFromStorage } from "../utils/storage";
import { TradeOutcome } from "../utils/trade";

const LEGACY_SESSION_KEY = "aegis.session";
const LEGACY_TRADES_KEY = "aegis.trades";

export type Session = {
  id?: string;
  userId?: string;
  pair: string;
  bias: string;
  confidence: number;
  narrative: string;
  checklist?: Record<string, boolean>;
  createdAt?: string;
  updatedAt?: string;
};

export type Trade = {
  id: string;
  userId?: string;
  sessionId?: string | null;
  pair: string;
  direction: "Buy" | "Sell";
  entry: number;
  stopLoss: number;
  takeProfit: number;
  risk: number;
  outcome: TradeOutcome;
  notes?: string;
  beforeEntryPath?: string | null;
  duringTradePath?: string | null;
  afterExitPath?: string | null;
  createdAt: string;
  updatedAt?: string;
};

export type ScreenshotKind = "before_entry" | "during_trade" | "after_exit";

const SCREENSHOT_BUCKET = "trade-screenshots";

const buildScreenshotPath = (userId: string, tradeId: string, kind: ScreenshotKind, fileName: string) => {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "jpg";
  const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const timestamp = Date.now();
  return `${userId}/trades/${tradeId}/${kind}-${timestamp}-${sanitizedFileName}.${extension}`;
};

type SupabaseSessionRow = {
  id: string;
  user_id: string;
  pair: string;
  bias: string;
  confidence: number;
  narrative: string;
  checklist: Record<string, boolean>;
  created_at: string;
  updated_at: string;
};

type SupabaseTradeRow = {
  id: string;
  user_id: string;
  session_id: string | null;
  pair: string;
  direction: "Buy" | "Sell";
  entry: number;
  stop_loss: number;
  take_profit: number;
  risk: number;
  outcome: TradeOutcome;
  notes: string | null;
  before_entry_path: string | null;
  during_trade_path: string | null;
  after_exit_path: string | null;
  created_at: string;
  updated_at: string;
};

const mapSessionRow = (row: SupabaseSessionRow): Session => ({
  id: row.id,
  userId: row.user_id,
  pair: row.pair,
  bias: row.bias,
  confidence: row.confidence,
  narrative: row.narrative,
  checklist: row.checklist ?? {},
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapTradeRow = (row: SupabaseTradeRow): Trade => ({
  id: row.id,
  userId: row.user_id,
  sessionId: row.session_id,
  pair: row.pair,
  direction: row.direction,
  entry: Number(row.entry),
  stopLoss: Number(row.stop_loss),
  takeProfit: Number(row.take_profit),
  risk: Number(row.risk),
  outcome: row.outcome,
  notes: row.notes ?? undefined,
  beforeEntryPath: row.before_entry_path ?? null,
  duringTradePath: row.during_trade_path ?? null,
  afterExitPath: row.after_exit_path ?? null,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const hasLegacyStorage = (): boolean => {
  return Boolean(loadFromStorage(LEGACY_SESSION_KEY) || loadFromStorage(LEGACY_TRADES_KEY));
};

export const clearLegacyStorage = () => {
  removeFromStorage(LEGACY_SESSION_KEY);
  removeFromStorage(LEGACY_TRADES_KEY);
};

const generateTradeId = () => crypto.randomUUID?.() ?? String(Date.now());

const coerceNumber = (value: unknown): number => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const cleaned = value.replace("%", "").trim();
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

export async function uploadTradeScreenshot(
  userId: string,
  tradeId: string,
  kind: ScreenshotKind,
  file: File
): Promise<string> {
  const supabase = getSupabaseClient();
  const path = buildScreenshotPath(userId, tradeId, kind, file.name);

  const { error } = await supabase.storage.from(SCREENSHOT_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: true,
  });

  if (error) {
    console.error("[supabaseService] uploadTradeScreenshot failed", { error, path, bucket: SCREENSHOT_BUCKET });
    throw error;
  }

  return path;
}

export async function deleteStoredScreenshot(path: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.storage.from(SCREENSHOT_BUCKET).remove([path]);
  if (error) {
    console.error("[supabaseService] deleteStoredScreenshot failed", { error, path, bucket: SCREENSHOT_BUCKET });
    throw error;
  }
}

export async function getScreenshotUrl(path: string): Promise<string> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.storage.from(SCREENSHOT_BUCKET).createSignedUrl(path, 60);
  if (error || !data?.signedUrl) {
    console.error("[supabaseService] getScreenshotUrl failed", { error, data, path, bucket: SCREENSHOT_BUCKET });
    throw error ?? new Error("Unable to generate screenshot URL.");
  }
  return data.signedUrl;
}

export const normalizeLegacyTrades = (raw: unknown): Trade[] => {
  if (!Array.isArray(raw)) return [];

  const seenIds = new Set<string>();
  return raw.map((item) => {
    const trade = item as Partial<Trade>;
    let id = typeof trade.id === "string" ? trade.id.trim() : "";

    if (!id) {
      id = generateTradeId();
    }

    while (seenIds.has(id)) {
      id = generateTradeId();
    }

    seenIds.add(id);

    return {
      id,
      sessionId: null,
      pair: String(trade.pair ?? ""),
      direction: trade.direction === "Sell" ? "Sell" : "Buy",
      entry: coerceNumber(trade.entry),
      stopLoss: coerceNumber(trade.stopLoss),
      takeProfit: coerceNumber(trade.takeProfit),
      risk: coerceNumber(trade.risk),
      outcome: trade.outcome === "Loss" || trade.outcome === "Breakeven" ? trade.outcome : "Win",
      notes: typeof trade.notes === "string" ? trade.notes : undefined,
      createdAt:
        typeof trade.createdAt === "string" && trade.createdAt
          ? trade.createdAt
          : new Date().toISOString(),
    };
  });
};

export async function fetchSessionsAndTrades(userId: string): Promise<{ sessions: Session[]; trades: Trade[] }> {
  const supabase = getSupabaseClient();

  console.log("[Aegis] Loading trading sessions", { userId });
  const sessionResult = await supabase
    .from("trading_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  const sessionRows = sessionResult.data ?? [];
  console.log("[Aegis] Trading sessions result", {
    data: sessionRows,
    error: sessionResult.error,
    count: sessionRows.length,
  });

  if (sessionResult.error) {
    console.error("[supabaseService] fetchSessionsAndTrades session query failed", { userId, sessionResult });
    throw sessionResult.error;
  }

  console.log("[Aegis] Loading trades", { userId });
  const tradesResult = await supabase
    .from("trades")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  const tradeRows = tradesResult.data ?? [];
  console.log("[Aegis] Trades result", {
    data: tradeRows,
    error: tradesResult.error,
    count: tradeRows.length,
  });

  if (tradesResult.error) {
    console.error("[supabaseService] fetchSessionsAndTrades trades query failed", { userId, tradesResult });
    throw tradesResult.error;
  }

  return {
    sessions: sessionRows.map(mapSessionRow),
    trades: tradeRows.map(mapTradeRow),
  };
}

export async function saveSession(session: Session, userId: string): Promise<Session> {
  const supabase = getSupabaseClient();
  const payload = {
    user_id: userId,
    pair: session.pair,
    bias: session.bias,
    confidence: session.confidence,
    narrative: session.narrative,
    checklist: session.checklist ?? {},
  };

  const response = session.id
    ? await supabase
        .from("trading_sessions")
        .upsert({ id: session.id, ...payload }, { onConflict: "id" })
        .select()
        .single()
    : await supabase.from("trading_sessions").insert(payload).select().single();
  console.log("[supabaseService] saveSession: executed trading_sessions upsert/insert", { payload, response });

  if (response.error || !response.data) {
    console.error("[supabaseService] saveSession failed", { payload, response });
    throw response.error ?? new Error("Failed to save session.");
  }

  return mapSessionRow(response.data);
}

export async function saveTrade(trade: Trade, userId: string): Promise<Trade> {
  const supabase = getSupabaseClient();
  const payload = {
    id: trade.id,
    user_id: userId,
    session_id: trade.sessionId ?? null,
    pair: trade.pair,
    direction: trade.direction,
    entry: trade.entry,
    stop_loss: trade.stopLoss,
    take_profit: trade.takeProfit,
    risk: trade.risk,
    outcome: trade.outcome,
    notes: trade.notes ?? null,
    before_entry_path: trade.beforeEntryPath ?? null,
    during_trade_path: trade.duringTradePath ?? null,
    after_exit_path: trade.afterExitPath ?? null,
    created_at: trade.createdAt,
  };

  const response = await supabase.from("trades").insert(payload).select().single();
  console.log("[supabaseService] saveTrade: executed trades insert", { payload, response });

  if (response.error || !response.data) {
    console.error("[supabaseService] saveTrade failed", { payload, response });
    throw response.error ?? new Error("Failed to save trade.");
  }

  return mapTradeRow(response.data);
}

export async function updateTradeRecord(trade: Trade, userId: string): Promise<Trade> {
  const supabase = getSupabaseClient();
  const payload = {
    pair: trade.pair,
    direction: trade.direction,
    entry: trade.entry,
    stop_loss: trade.stopLoss,
    take_profit: trade.takeProfit,
    risk: trade.risk,
    outcome: trade.outcome,
    notes: trade.notes ?? null,
    before_entry_path: trade.beforeEntryPath ?? null,
    during_trade_path: trade.duringTradePath ?? null,
    after_exit_path: trade.afterExitPath ?? null,
  };

  const response = await supabase
    .from("trades")
    .update(payload)
    .eq("id", trade.id)
    .eq("user_id", userId)
    .select()
    .single();
  console.log("[supabaseService] updateTradeRecord: executed trades update", { tradeId: trade.id, userId, response });

  if (response.error || !response.data) {
    console.error("[supabaseService] updateTradeRecord failed", { tradeId: trade.id, userId, payload, response });
    throw response.error ?? new Error("Failed to update trade.");
  }

  return mapTradeRow(response.data);
}

export async function deleteTradeRecord(tradeId: string, userId: string): Promise<void> {
  const supabase = getSupabaseClient();

  const existing = await supabase
    .from("trades")
    .select("before_entry_path, during_trade_path, after_exit_path")
    .eq("id", tradeId)
    .eq("user_id", userId)
    .single();
  console.log("[supabaseService] deleteTradeRecord: fetched existing paths", { tradeId, userId, existing });

  if (existing.error) {
    console.error("[supabaseService] deleteTradeRecord fetching existing failed", { tradeId, userId, existing });
    throw existing.error;
  }

  const paths = [
    existing.data?.before_entry_path,
    existing.data?.during_trade_path,
    existing.data?.after_exit_path,
  ].filter(Boolean) as string[];

  if (paths.length > 0) {
    const { error: removeError } = await supabase.storage.from(SCREENSHOT_BUCKET).remove(paths);
    console.log("[supabaseService] deleteTradeRecord: remove screenshots result", { paths, removeError });
    if (removeError) {
      console.error("[supabaseService] deleteTradeRecord remove screenshots failed", { removeError, paths });
      throw removeError;
    }
  }

  const response = await supabase.from("trades").delete().eq("id", tradeId).eq("user_id", userId);
  console.log("[supabaseService] deleteTradeRecord: executed trades delete", { tradeId, userId, response });
  if (response.error) {
    console.error("[supabaseService] deleteTradeRecord delete failed", { tradeId, userId, response });
    throw response.error;
  }
}

export async function migrateLegacyData(userId: string): Promise<{ session: Session | null; trades: Trade[] }> {
  const storedSession = loadFromStorage<Session>(LEGACY_SESSION_KEY);
  const storedTrades = normalizeLegacyTrades(loadFromStorage<unknown>(LEGACY_TRADES_KEY));

  if (!storedSession && storedTrades.length === 0) {
    return { session: null, trades: [] };
  }

  const savedSession = storedSession ? await saveSession(storedSession, userId) : null;
  const tradeRows = storedTrades.map((trade) => ({
    ...trade,
    userId,
    sessionId: savedSession?.id ?? null,
  }));

  if (tradeRows.length > 0) {
    const supabase = getSupabaseClient();
    const payload = tradeRows.map((trade) => ({
      id: trade.id,
      user_id: trade.userId,
      session_id: trade.sessionId,
      pair: trade.pair,
      direction: trade.direction,
      entry: trade.entry,
      stop_loss: trade.stopLoss,
      take_profit: trade.takeProfit,
      risk: trade.risk,
      outcome: trade.outcome,
      notes: trade.notes ?? null,
      before_entry_path: trade.beforeEntryPath ?? null,
      during_trade_path: trade.duringTradePath ?? null,
      after_exit_path: trade.afterExitPath ?? null,
      created_at: trade.createdAt,
    }));

    const response = await supabase.from("trades").insert(payload);
    console.log("[supabaseService] migrateLegacyData: inserted legacy trades", { payload, response });
    if (response.error) {
      console.error("[supabaseService] migrateLegacyData: insert failed", { payload, response });
      throw response.error;
    }
  }

  removeFromStorage(LEGACY_SESSION_KEY);
  removeFromStorage(LEGACY_TRADES_KEY);

  return {
    session: savedSession,
    trades: tradeRows,
  };
}
