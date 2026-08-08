"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  clearLegacyStorage,
  fetchSessionsAndTrades,
  hasLegacyStorage,
  migrateLegacyData,
  saveSession,
  saveTrade,
  updateTradeRecord,
  deleteTradeRecord,
  type Session,
  type Trade,
} from "../lib/supabaseService";
import {
  getAuthUser,
  signOutUser,
  upsertProfile,
  type AuthUser,
} from "../lib/supabaseAuth";

type SessionContextType = {
  user: AuthUser | null;
  session: Session | null;
  sessions: Session[];
  selectedSessionId: string | null;
  setSession: (session: Session) => void;
  updateSession: (updates: Partial<Session>) => void;
  selectSession: (sessionId: string) => void;
  clear: () => void;
  trades: Trade[];
  addTrade: (trade: Omit<Trade, "id" | "createdAt" | "updatedAt" | "sessionId">) => void;
  updateTrade: (trade: Trade) => void;
  deleteTrade: (tradeId: string) => void;
  logout: () => Promise<void>;
  loading: boolean;
  error: string | null;
};

const SessionContext = React.createContext<SessionContextType | undefined>(undefined);

const generateTradeId = () => crypto.randomUUID?.() ?? String(Date.now());

const PUBLIC_PATHS = ["/", "/login", "/signup"];

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [session, setSessionState] = React.useState<Session | null>(null);
  const [sessions, setSessions] = React.useState<Session[]>([]);
  const [selectedSessionId, setSelectedSessionId] = React.useState<string | null>(null);
  const [trades, setTrades] = React.useState<Trade[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const getErrorMessage = (cause: unknown) => {
    if (!cause) return "Unknown error";
    if (cause instanceof Error) return cause.message;

    if (typeof cause === "object" && cause !== null) {
      const candidate = cause as {
        message?: string;
        details?: string;
        hint?: string;
        code?: string;
      };
      if (candidate.message) {
        return [candidate.message, candidate.details, candidate.hint, candidate.code]
          .filter(Boolean)
          .join(" | ");
      }
    }

    try {
      return typeof cause === "string" ? cause : JSON.stringify(cause);
    } catch {
      return String(cause);
    }
  };

  const reportClientError = async (where: string, cause: unknown) => {
    try {
      const payload = { where, cause };
      await fetch('/api/log/error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.error('[SessionContext] reportClientError failed', err);
    }
  };

  React.useEffect(() => {
    let isMounted = true;

    

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const authUser = await getAuthUser();
        if (!isMounted) return;

        setUser(authUser);

        const isPublicPath = Boolean(pathname && PUBLIC_PATHS.includes(pathname));
        const isAuthPage = pathname === "/login" || pathname === "/signup";

        if (!authUser) {
          if (!isPublicPath) {
            router.push("/login");
          }
          return;
        }

        if (authUser && isAuthPage) {
          router.push("/start-trading");
        }

        await upsertProfile(authUser);

        if (hasLegacyStorage()) {
          const migrated = await migrateLegacyData(authUser.id);
          if (!isMounted) return;
          setSessionState(migrated.session);
          setTrades(migrated.trades);
          clearLegacyStorage();
          return;
        }

        const remoteData = await fetchSessionsAndTrades(authUser.id);
        if (!isMounted) return;

        console.log("[Aegis] Trading data loaded successfully", {
          sessionsCount: remoteData.sessions.length,
          tradesCount: remoteData.trades.length,
        });

        setSessions(remoteData.sessions);
        setTrades(remoteData.trades);
        setSessionState(remoteData.sessions[0] ?? null);
        setSelectedSessionId(remoteData.sessions[0]?.id ?? null);
      } catch (cause) {
        console.error("[SessionContext] load failed", cause);
        if (!isMounted) return;
        setError(getErrorMessage(cause));
        void reportClientError('SessionContext.loadData', cause);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [pathname, router]);

  const logout = React.useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await signOutUser();
      setUser(null);
      setSessionState(null);
      setTrades([]);
      router.push("/login");
    } catch (cause) {
      console.error("[SessionContext] logout failed", cause);
      setError(getErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [router]);

  const selectSession = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    const selected = sessions.find((item) => item.id === sessionId) ?? null;
    setSessionState(selected);
  };

  const setSession = (sessionPayload: Session) => {
    if (!user) {
      setError("Authentication required.");
      return;
    }

    const next = { ...sessionPayload, userId: user.id };
    setSessionState(next);
    setError(null);

    saveSession(next, user.id)
      .then((saved) => {
        setSessionState(saved);
        setSessions((current) => [saved, ...current.filter((item) => item.id !== saved.id)]);
        setSelectedSessionId(saved.id ?? null);
      })
      .catch((cause) => {
        console.error("[SessionContext] saveSession failed", cause);
        setError(getErrorMessage(cause));
      });
  };

  const updateSession = (updates: Partial<Session>) => {
    if (!user) {
      setError("Authentication required.");
      return;
    }

    const nextSession = { ...(session ?? {}), ...updates, userId: user.id } as Session;
    setSessionState(nextSession);
    setError(null);

    saveSession(nextSession, user.id)
      .then((saved) => {
        setSessionState(saved);
        setSessions((current) => current.map((item) => (item.id === saved.id ? saved : item)));
      })
      .catch((cause) => {
        console.error("[SessionContext] updateSession failed", cause);
        setError(getErrorMessage(cause));
      });
  };

  const clear = () => {
    setSessionState(null);
    setError(null);
  };

  const addTrade = (tradePayload: Omit<Trade, "id" | "createdAt" | "updatedAt" | "sessionId">) => {
    if (!user) {
      setError("Authentication required.");
      return;
    }

    const trade: Trade = {
      id: generateTradeId(),
      userId: user.id,
      sessionId: session?.id ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...tradePayload,
    };

    setTrades((current) => [trade, ...current]);
    setError(null);

    saveTrade(trade, user.id)
      .then((saved) => {
        setTrades((current) => current.map((item) => (item.id === saved.id ? saved : item)));
      })
      .catch((cause) => {
        console.error("[SessionContext] saveTrade failed", cause);
        setError(getErrorMessage(cause));
      });
  };

  const updateTrade = (updatedTrade: Trade) => {
    if (!user) {
      setError("Authentication required.");
      return;
    }

    setTrades((currentTrades) =>
      currentTrades.map((trade) => (trade.id === updatedTrade.id ? updatedTrade : trade))
    );
    setError(null);

    updateTradeRecord(updatedTrade, user.id)
      .then((saved) => {
        setTrades((currentTrades) =>
          currentTrades.map((trade) => (trade.id === saved.id ? saved : trade))
        );
      })
      .catch((cause) => {
        console.error("[SessionContext] updateTrade failed", cause);
        setError(getErrorMessage(cause));
      });
  };

  const deleteTrade = (tradeId: string) => {
    if (!user) {
      setError("Authentication required.");
      return;
    }

    setTrades((currentTrades) => currentTrades.filter((trade) => trade.id !== tradeId));
    setError(null);

    deleteTradeRecord(tradeId, user.id).catch((cause) => {
      console.error("[SessionContext] deleteTrade failed", cause);
      setError(getErrorMessage(cause));
    });
  };

  return (
    <SessionContext.Provider
      value={{
        user,
        session,
        sessions,
        selectedSessionId,
        setSession,
        updateSession,
        selectSession,
        clear,
        trades,
        addTrade,
        updateTrade,
        deleteTrade,
        logout,
        loading,
        error,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = React.useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
