"use client";

import React from "react";
import Header from "../../components/Header";
import Selector from "../../components/Selector";
import Slider from "../../components/Slider";
import TextArea from "../../components/TextArea";
import Checklist from "../../components/Checklist";
import Button from "../../components/Button";
import { useRouter } from "next/navigation";
import { useSession } from "../../context/SessionContext";
import { formatDate } from "../../utils/date";
import { WATCHLIST } from "../../constants/watchlist";

const BIASES = ["Bullish", "Bearish", "Neutral"];

export default function StartTrading() {
  const router = useRouter();
  const { session, setSession, loading, error } = useSession();

  const [pair, setPair] = React.useState<string>("");
  const [bias, setBias] = React.useState<string>("");
  const [confidence, setConfidence] = React.useState<number>(50);
  const [narrative, setNarrative] = React.useState<string>("");
  const [checked, setChecked] = React.useState<boolean[]>([]);
  const [hasTouchedPair, setHasTouchedPair] = React.useState(false);
  const [hasTouchedBias, setHasTouchedBias] = React.useState(false);
  const [hasTouchedConfidence, setHasTouchedConfidence] = React.useState(false);
  const [hasTouchedNarrative, setHasTouchedNarrative] = React.useState(false);
  const [hasTouchedChecklist, setHasTouchedChecklist] = React.useState(false);

  const checklistItems = [
    "HTF analysed",
    "Liquidity identified",
    "Session marked",
    "Risk calculated",
    "News checked",
    "Emotion neutral",
  ];

  const sessionPair = session?.pair ?? WATCHLIST[0].value;
  const sessionBias = session?.bias ?? BIASES[2];
  const sessionConfidence = session?.confidence ?? 50;
  const sessionNarrative = session?.narrative ?? "";
  const sessionChecklist = checklistItems.map((it) => !!session?.checklist?.[it]);

  const currentPair = hasTouchedPair ? pair : sessionPair;
  const currentBias = hasTouchedBias ? bias : sessionBias;
  const currentConfidence = hasTouchedConfidence ? confidence : sessionConfidence;
  const currentNarrative = hasTouchedNarrative ? narrative : sessionNarrative;
  const currentChecked = hasTouchedChecklist ? checked : sessionChecklist;

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-slate-950 antialiased">
        <main className="mx-auto max-w-xl px-5 py-8">
          <div className="rounded-2xl bg-white/90 p-5 shadow-md">
            <Header title="Pre-Market Preparation" subtitle="Loading session…" />
            <p className="mt-4 text-sm text-slate-600">Please wait while your current session loads.</p>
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
            <Header title="Pre-Market Preparation" subtitle="Unable to load session" />
            <p className="mt-4 text-sm text-rose-600">{error}</p>
            <div className="mt-4">
              <Button full onClick={() => router.push("/start-trading")}>Retry</Button>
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
          <Header title="Pre-Market Preparation" subtitle={formatDate(new Date())} />

          <div className="space-y-5">
            <Selector
              label="Select Pair"
              options={WATCHLIST}
              value={currentPair}
              onChange={(value) => {
                setPair(value);
                setHasTouchedPair(true);
              }}
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">Bias</label>
              <div className="flex gap-3">
                {BIASES.map((b) => (
                  <button
                    key={b}
                    onClick={() => {
                      setBias(b);
                      setHasTouchedBias(true);
                    }}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      currentBias === b ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <Slider
              label="Confidence"
              value={currentConfidence}
              onChange={(value) => {
                setConfidence(value);
                setHasTouchedConfidence(true);
              }}
            />

            <TextArea
              label="Narrative"
              value={currentNarrative}
              onChange={(value) => {
                setNarrative(value);
                setHasTouchedNarrative(true);
              }}
              placeholder="Write your plan and thesis..."
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">Checklist</label>
              <Checklist
                items={checklistItems}
                checked={currentChecked}
                onChange={(values) => {
                  setChecked(values);
                  setHasTouchedChecklist(true);
                }}
              />
            </div>

            <div className="mt-4">
              <Button
                full
                onClick={() => {
                  const checklistObj: Record<string, boolean> = {};
                  checklistItems.forEach((it, i) => (checklistObj[it] = !!currentChecked[i]));
                  setSession({
                    pair: currentPair,
                    bias: currentBias,
                    confidence: currentConfidence,
                    narrative: currentNarrative,
                    checklist: checklistObj,
                  });
                  router.push("/start-trading/continue");
                }}
              >
                Continue
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
