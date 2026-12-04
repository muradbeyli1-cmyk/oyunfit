"use client";
import { useEffect, useRef, useState } from "react";
import type { EngineProps } from "./utils";
import type { GenFactory, Step } from "./generators";

export default function McqEngine({
  level,
  onStats,
  onDone,
  make,
  rounds = 10,
}: EngineProps & { make: GenFactory; rounds?: number }) {
  const [steps] = useState<Step[]>(() => {
    const gen = make(level);
    const out: Step[] = [];
    let guard = 0;
    while (out.length < rounds && guard++ < 100) out.push(...gen());
    return out.slice(0, rounds);
  });
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"memo" | "ask">(steps[0]?.memorize ? "memo" : "ask");
  const [picked, setPicked] = useState<string | null>(null);
  const st = useRef({ correct: 0, wrong: 0, total: rounds });
  const step = steps[idx];

  useEffect(() => {
    onStats({ ...st.current });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPicked(null);
    const s = steps[idx];
    if (s?.memorize) {
      setPhase("memo");
      s.memorize.onStart?.();
      const t = setTimeout(() => setPhase("ask"), s.memorize.ms);
      return () => {
        clearTimeout(t);
        if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
      };
    }
    setPhase("ask");
  }, [idx, steps]);

  function choose(id: string) {
    if (picked !== null || phase !== "ask" || !step) return;
    const ok = step.correct.includes(id);
    if (ok) st.current.correct++;
    else st.current.wrong++;
    onStats({ ...st.current });
    setPicked(id);
    setTimeout(
      () => {
        if (idx + 1 >= steps.length) onDone();
        else setIdx(idx + 1);
      },
      ok ? 350 : 950,
    );
  }

  if (!step) return null;
  const cols = step.cols ?? 2;

  return (
    <div className="w-full">
      <div className="mb-1 text-center text-xs font-semibold text-slate-400">
        {idx + 1} / {steps.length}
      </div>
      {phase === "memo" && step.memorize ? (
        <div className="rounded-2xl bg-indigo-50 p-4">
          <div className="mb-2 text-center text-sm font-bold text-indigo-600">Diqqətlə bax və yadda saxla!</div>
          {step.memorize.node}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-indigo-100">
            <div
              className="h-full rounded-full bg-indigo-500"
              style={{ animation: `shrinkbar ${step.memorize.ms}ms linear forwards` }}
            />
          </div>
        </div>
      ) : (
        <div>
          {step.header && <div className="mb-2 text-center text-lg font-bold text-slate-700">{step.header}</div>}
          {step.display}
          <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {step.options.map((o) => {
              const isCorrect = step.correct.includes(o.id);
              let cls = "border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50";
              if (picked !== null) {
                if (isCorrect) cls = "border-emerald-500 bg-emerald-100";
                else if (picked === o.id) cls = "border-rose-500 bg-rose-100";
                else cls = "border-slate-100 bg-slate-50 opacity-50";
              }
              return (
                <button
                  key={o.id}
                  onClick={() => choose(o.id)}
                  className={`flex min-h-14 items-center justify-center rounded-2xl border-2 p-3 transition active:scale-95 ${step.optClass ?? ""} ${cls}`}
                >
                  {o.node}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
