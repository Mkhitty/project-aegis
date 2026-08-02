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
  const { session, setSession } = useSession();

  const [pair, setPair] = React.useState<string>(session?.pair ?? WATCHLIST[0].value);
  const [bias, setBias] = React.useState<string>(session?.bias ?? BIASES[2]);
  const [confidence, setConfidence] = React.useState<number>(session?.confidence ?? 50);
  const [narrative, setNarrative] = React.useState<string>(session?.narrative ?? "");
  const checklistItems = [
    "HTF analysed",
    "Liquidity identified",
    "Session marked",
    "Risk calculated",
    "News checked",
    "Emotion neutral",
  ];

  const initialChecked = checklistItems.map((it) => !!session?.checklist?.[it]);
  const [checked, setChecked] = React.useState<boolean[]>(initialChecked);

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto max-w-xl px-5 py-8">
        <div className="rounded-2xl bg-white/90 p-5 shadow-md">
          <Header title="Pre-Market Preparation" subtitle={formatDate(new Date())} />

          <div className="space-y-5">
            <Selector label="Select Pair" options={WATCHLIST} value={pair} onChange={setPair} />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">Bias</label>
              <div className="flex gap-3">
                {BIASES.map((b) => (
                  <button
                    key={b}
                    onClick={() => setBias(b)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      bias === b ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <Slider label="Confidence" value={confidence} onChange={setConfidence} />

            <TextArea label="Narrative" value={narrative} onChange={setNarrative} placeholder="Write your plan and thesis..." />

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">Checklist</label>
              <Checklist items={checklistItems} checked={checked} onChange={setChecked} />
            </div>

            <div className="mt-4">
              <Button
                full
                onClick={() => {
                  const checklistObj: Record<string, boolean> = {};
                  checklistItems.forEach((it, i) => (checklistObj[it] = !!checked[i]));
                  setSession({ pair, bias, confidence, narrative, checklist: checklistObj });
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
