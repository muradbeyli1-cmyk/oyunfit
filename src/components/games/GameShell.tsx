"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { GAME_MAP, CATEGORY_MAP } from "@/lib/catalog";
import { ENGINES, timeLimitOf } from "./registry";
import type { Stats } from "./utils";

type Result = { score: number; rawScore: number; stars: number; coins: number; nextLevel: number };

export default function GameShell({
  gameId,
  level: initialLevel,
  profileName,
  nextHref,
}: {
  gameId: string;
  level: number;
  profileName: string;
  nextHref: string | null;
}) {
  const game = GAME_MAP[gameId];
  const cat = CATEGORY_MAP[game.cat];
  const Engine = ENGINES[gameId];
  const [level, setLevel] = useState(initialLevel);
  const [phase, setPhase] = useState<"intro" | "play" | "result">("intro");
  const [runId, setRunId] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [live, setLive] = useState<Stats>({ correct: 0, wrong: 0, total: 1 });
  const [result, setResult] = useState<Result | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const stats = useRef<Stats>({ correct: 0, wrong: 0, total: 1 });
  const startAt = useRef(0);
  const finished = useRef(false);
  const limit = timeLimitOf(gameId, game.cat);

  const finish = useCallback(
    async (timeUp: boolean) => {
      if (finished.current) return;
      finished.current = true;
      setPhase("result");
      setSaving(true);
      setError("");
      const durationSec = Math.min(limit, Math.round((Date.now() - startAt.current) / 1000));
      void timeUp;
      try {
        const res = await fetch("/api/results", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gameId, level, ...stats.current, durationSec }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Xəta");
        setResult(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Nəticə yadda saxlanmadı");
      } finally {
        setSaving(false);
      }
    },
    [gameId, level, limit],
  );

  useEffect(() => {
    if (phase !== "play") return;
    const id = setInterval(() => {
      const el = (Date.now() - startAt.current) / 1000;
      setElapsed(el);
      if (el >= limit) finish(true);
    }, 250);
    return () => clearInterval(id);
  }, [phase, limit, finish]);

  function start() {
    finished.current = false;
    stats.current = { correct: 0, wrong: 0, total: 1 };
    setLive({ correct: 0, wrong: 0, total: 1 });
    setElapsed(0);
    setResult(null);
    startAt.current = Date.now();
    setRunId((x) => x + 1);
    setPhase("play");
  }

  const onStats = useCallback((s: Stats) => {
    stats.current = s;
    setLive(s);
  }, []);
  const onDone = useCallback(() => finish(false), [finish]);

  function again() {
    if (result) setLevel(result.nextLevel);
    start();
  }

  const pct = Math.min(100, (elapsed / limit) * 100);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between">
        <Link href="/panel/oyunlar" className="text-sm font-semibold text-slate-500 hover:text-indigo-600">
          ← Oyunlar
        </Link>
        <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: cat.color }}>
          {cat.icon} {cat.name}
        </span>
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
        <div className="flex items-center gap-3 px-5 py-4 text-white" style={{ background: cat.color }}>
          <span className="text-3xl">{game.icon}</span>
          <div className="flex-1">
            <div className="text-lg font-extrabold leading-tight">{game.name}</div>
            <div className="text-xs opacity-90">Səviyyə {level} · {profileName}</div>
          </div>
          {phase === "play" && (
            <div className="text-right text-sm font-bold">
              <div>✔ {live.correct} &nbsp; ✘ {live.wrong}</div>
              <div className="opacity-90">⏱ {Math.max(0, Math.ceil(limit - elapsed))} s</div>
            </div>
          )}
        </div>
        {phase === "play" && (
          <div className="h-1.5 bg-slate-100">
            <div className="h-full bg-amber-400 transition-all" style={{ width: `${pct}%` }} />
          </div>
        )}

        <div className="p-5">
          {phase === "intro" && (
            <div className="text-center">
              <div className="mb-2 text-7xl">{game.icon}</div>
              <p className="mb-4 text-slate-600">{game.desc}</p>
              <div className="mx-auto mb-4 max-w-md rounded-2xl bg-slate-50 p-4 text-left text-sm text-slate-700">
                <div className="mb-1 font-bold text-slate-900">📖 Necə oynanır?</div>
                {game.how}
              </div>
              <div className="mb-5 flex flex-wrap justify-center gap-2">
                {game.skills.map((s) => (
                  <span key={s} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {s}
                  </span>
                ))}
              </div>
              <div className="mb-5 flex justify-center gap-1.5" aria-label="Səviyyə">
                {[1, 2, 3, 4, 5].map((l) => (
                  <span key={l} className={`h-2.5 w-8 rounded-full ${l <= level ? "bg-indigo-500" : "bg-slate-200"}`} />
                ))}
              </div>
              <button onClick={start} className="rounded-2xl bg-gradient-to-r from-orange-500 to-pink-500 px-10 py-3 text-lg font-extrabold text-white shadow-lg transition hover:scale-105">
                ▶ Başla
              </button>
            </div>
          )}

          {phase === "play" && <Engine key={runId} level={level} onStats={onStats} onDone={onDone} />}

          {phase === "result" && (
            <div className="py-4 text-center">
              {saving && <div className="text-slate-500">Nəticə yadda saxlanır...</div>}
              {error && <div className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-600">{error}</div>}
              {result && (
                <>
                  <div className="text-5xl tracking-widest">
                    {[1, 2, 3].map((i) => (
                      <span key={i} className={i <= result.stars ? "" : "opacity-20 grayscale"}>⭐</span>
                    ))}
                  </div>
                  <div className="mt-2 text-2xl font-extrabold text-slate-800">
                    {result.stars === 3 ? "Möhtəşəm!" : result.stars === 2 ? "Əla iş!" : result.stars === 1 ? "Yaxşı cəhd!" : "Yenidən cəhd et!"}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-2xl bg-indigo-50 p-3">
                      <div className="text-2xl font-black text-indigo-600">{result.score}</div>
                      <div className="text-xs font-semibold text-slate-500">Xal</div>
                    </div>
                    <div className="rounded-2xl bg-emerald-50 p-3">
                      <div className="text-2xl font-black text-emerald-600">{stats.current.correct}/{stats.current.total}</div>
                      <div className="text-xs font-semibold text-slate-500">Düzgün</div>
                    </div>
                    <div className="rounded-2xl bg-amber-50 p-3">
                      <div className="text-2xl font-black text-amber-600">+{result.coins} 🪙</div>
                      <div className="text-xs font-semibold text-slate-500">Qazanc</div>
                    </div>
                  </div>
                  {result.nextLevel !== level && (
                    <div className="mt-3 text-sm font-semibold text-indigo-600">
                      {result.nextLevel > level ? `🚀 Növbəti dəfə səviyyə ${result.nextLevel} olacaq!` : `Növbəti dəfə səviyyə ${result.nextLevel} olacaq.`}
                    </div>
                  )}
                </>
              )}
              {!saving && (
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button onClick={again} className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white hover:bg-indigo-700">
                    🔁 Yenidən oyna
                  </button>
                  {nextHref && (
                    <Link href={nextHref} className="rounded-xl bg-emerald-500 px-5 py-2.5 font-bold text-white hover:bg-emerald-600">
                      Növbəti oyun ➜
                    </Link>
                  )}
                  <Link href="/panel/hesabat" className="rounded-xl bg-slate-100 px-5 py-2.5 font-bold text-slate-700 hover:bg-slate-200">
                    📊 Hesabat
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
