"use client";

import React from "react";
import Header from "../../components/Header";
import { useSession } from "../../context/SessionContext";
import Link from "next/link";
import { formatDate } from "../../utils/date";

const gradeFromScore = (score: number) => {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 50) return "D";
  return "F";
};

export default function CoachPage() {
  const { session, trades, loading, error } = useSession();

  const ruleScore = React.useMemo(() => {
    if (!session) return 50;
    let score = 80;
    if (session.confidence < 40) score -= 10;
    const sessionTrades = trades.filter((trade) => trade.sessionId === session.id);
    const overtrading = sessionTrades.length > 5;
    if (overtrading) score -= 10;
    const revengeCount = sessionTrades.filter((trade) => trade.notes?.toLowerCase().includes("revenge")).length;
    if (revengeCount > 0) score -= 10;
    return Math.max(0, Math.min(100, score));
  }, [session, trades]);

  const strengths = React.useMemo(() => {
    if (!session) return ["Stay focused on your edge."];
    return [
      "You keep the session structured.",
      session.confidence >= 50 ? "Confidence is ahead of risk." : "Confidence is active and should stay consistent.",
    ];
  }, [session]);

  const weaknesses = React.useMemo(() => {
    if (!session) return ["No session loaded."];
    const notes = trades.filter((trade) => trade.notes?.toLowerCase().includes("mistake") || trade.notes?.toLowerCase().includes("revenge"));
    const issues = [] as string[];
    if (notes.length) issues.push("Watch for revenge trading in notes.");
    if (session.confidence < 40) issues.push("Confidence is low; review your setups.");
    if (!session.narrative) issues.push("Add more session notes and psychology reflections.");
    if (!issues.length) issues.push("Your discipline looks solid today.");
    return issues;
  }, [session, trades]);

  const improvements = React.useMemo(() => {
    return [
      "Review each trade note before you enter the next setup.",
      "Keep risk under 1.5% unless the setup is exceptional.",
      "Avoid entering back-to-back trades after a loss without a clear edge.",
    ];
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="AI Coach" subtitle="Loading coach review…" />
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
            <Header title="AI Coach" subtitle="Unable to load coach" />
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
      <main className="mx-auto max-w-3xl px-5 py-8">
        <Header title="AI Coach" subtitle={formatDate(new Date())} />

        <div className="grid gap-5 md:grid-cols-2">
          <MetricCard label="Overall Grade" value={gradeFromScore(ruleScore)} />
          <MetricCard label="Session Score" value={`${ruleScore}%`} />
        </div>

        <Section title="Strengths" items={strengths} />
        <Section title="Weaknesses" items={weaknesses} />
        <Section title="Improvements for Tomorrow" items={improvements} />

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <h2 className="mb-3 text-lg font-semibold">Motivational Summary</h2>
          <p className="text-sm leading-7 text-slate-600">
            Keep the process simple, stick to your rules, and treat every setup as data. Your edge grows stronger when you remain patient and review the plan after each trade.
          </p>
        </div>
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

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <ul className="space-y-2 text-sm text-slate-600">
        {items.map((item) => (
          <li key={item} className="list-disc pl-5">{item}</li>
        ))}
      </ul>
    </div>
  );
}
