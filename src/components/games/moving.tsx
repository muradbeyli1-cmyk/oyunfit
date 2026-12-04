"use client";
import { useEffect, useRef, useState } from "react";
import { COLORS, between, pick, rnd, sample, shuffle, wait, type EngineProps } from "./utils";

const W = 340;
const H = 270;
const BR = 16;

type Ball = { x: number; y: number; vx: number; vy: number; c: string; id: number };

function makeBalls(n: number, speed: number, colors: string[]): Ball[] {
  return Array.from({ length: n }, (_, id) => {
    const a = Math.random() * Math.PI * 2;
    return {
      id,
      x: BR + Math.random() * (W - 2 * BR),
      y: BR + Math.random() * (H - 2 * BR),
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      c: colors[id % colors.length],
    };
  });
}

function useSim(running: boolean, balls: React.MutableRefObject<Ball[]>) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(40, t - last) / 16.7;
      last = t;
      for (const b of balls.current) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx); }
        if (b.x > W - BR) { b.x = W - BR; b.vx = -Math.abs(b.vx); }
        if (b.y < BR) { b.y = BR; b.vy = Math.abs(b.vy); }
        if (b.y > H - BR) { b.y = H - BR; b.vy = -Math.abs(b.vy); }
      }
      setTick((x) => (x + 1) % 100000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, balls]);
}

function Arena({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto overflow-hidden rounded-2xl border-4 border-sky-200 bg-sky-50" style={{ width: W, height: H, maxWidth: "100%" }}>
      {children}
    </div>
  );
}

function useStats(onStats: EngineProps["onStats"], total: number) {
  const st = useRef({ correct: 0, wrong: 0, total });
  useEffect(() => {
    onStats({ ...st.current });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (d: { correct?: number; wrong?: number }) => {
    st.current.correct += d.correct ?? 0;
    st.current.wrong += d.wrong ?? 0;
    onStats({ ...st.current });
  };
}

/* ───────────── İzlə ───────────── */
export function TrackEngine({ level, onStats, onDone }: EngineProps) {
  const R = 3;
  const n = 5 + level;
  const t = [2, 2, 3, 3, 4][level - 1];
  const bump = useStats(onStats, R * t);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<"show" | "move" | "pick" | "reveal">("show");
  const balls = useRef<Ball[]>([]);
  const targets = useRef<number[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  useSim(phase === "move", balls);

  useEffect(() => {
    let cancelled = false;
    balls.current = makeBalls(n, 1.3 + level * 0.45, ["#3b82f6"]);
    targets.current = sample(Array.from({ length: n }, (_, i) => i), t);
    setPicked([]);
    setPhase("show");
    (async () => {
      await wait(2200);
      if (cancelled) return;
      setPhase("move");
      await wait(4500 + level * 700);
      if (!cancelled) setPhase("pick");
    })();
    return () => { cancelled = true; };
  }, [round, n, t, level]);

  function tap(id: number) {
    if (phase !== "pick" || picked.includes(id)) return;
    const np = [...picked, id];
    setPicked(np);
    if (np.length === t) {
      const hit = np.filter((x) => targets.current.includes(x)).length;
      bump({ correct: hit, wrong: t - hit });
      setPhase("reveal");
      setTimeout(() => (round + 1 >= R ? onDone() : setRound(round + 1)), 1500);
    }
  }
  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Raund {round + 1} / {R}</div>
      <div className="mb-3 text-lg font-bold text-slate-700">
        {phase === "show" ? "Narıncı topları yadda saxla! 🟠" : phase === "move" ? "Topları izlə... 👀" : phase === "pick" ? `Hədəf topları tap (${picked.length}/${t})` : "Nəticə"}
      </div>
      <Arena>
        {balls.current.map((b) => {
          const isT = targets.current.includes(b.id);
          let bg = "#3b82f6";
          if (phase === "show" && isT) bg = "#f97316";
          if (phase === "pick" && picked.includes(b.id)) bg = "#a855f7";
          if (phase === "reveal") bg = isT ? (picked.includes(b.id) ? "#22c55e" : "#f97316") : picked.includes(b.id) ? "#ef4444" : "#3b82f6";
          return (
            <button
              key={b.id}
              onClick={() => tap(b.id)}
              className="absolute rounded-full border-2 border-white shadow"
              style={{ width: BR * 2, height: BR * 2, left: b.x - BR, top: b.y - BR, background: bg }}
            />
          );
        })}
      </Arena>
    </div>
  );
}

/* ───────────── Hərəkətli toplar ───────────── */
export function CountEngine({ level, onStats, onDone }: EngineProps) {
  const R = 4;
  const bump = useStats(onStats, R);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<"move" | "ask" | "fb">("move");
  const balls = useRef<Ball[]>([]);
  const [info, setInfo] = useState<{ color: (typeof COLORS)[number]; count: number; opts: number[] }>({ color: COLORS[0], count: 0, opts: [] });
  const [picked, setPicked] = useState<number | null>(null);
  useSim(phase === "move", balls);

  useEffect(() => {
    let cancelled = false;
    const cols = sample(COLORS.slice(0, 4), 3);
    const total = 5 + level * 2;
    const count = between(2, 2 + level + 1);
    const arr: string[] = Array(count).fill(cols[0].hex);
    while (arr.length < total) arr.push(pick([cols[1].hex, cols[2].hex]));
    const sh = shuffle(arr);
    balls.current = sh.map((c, id) => {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.2 + level * 0.35;
      return { id, c, x: BR + Math.random() * (W - 2 * BR), y: BR + Math.random() * (H - 2 * BR), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp };
    });
    const set = new Set<number>([count]);
    while (set.size < 4) set.add(Math.max(1, count + between(-2, 2)));
    setInfo({ color: cols[0], count, opts: shuffle([...set]) });
    setPicked(null);
    setPhase("move");
    (async () => {
      await wait(4200 + level * 400);
      if (!cancelled) setPhase("ask");
    })();
    return () => { cancelled = true; };
  }, [round, level]);

  function choose(v: number) {
    if (phase !== "ask") return;
    setPicked(v);
    setPhase("fb");
    bump(v === info.count ? { correct: 1 } : { wrong: 1 });
    setTimeout(() => (round + 1 >= R ? onDone() : setRound(round + 1)), 1000);
  }
  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Raund {round + 1} / {R}</div>
      <div className="mb-3 text-lg font-bold text-slate-700">
        {phase === "move" ? (
          <>
            <span className="rounded-lg px-2 text-white" style={{ background: info.color.hex }}>{info.color.name}</span> topları say!
          </>
        ) : (
          <>
            Neçə <span className="rounded-lg px-2 text-white" style={{ background: info.color.hex }}>{info.color.name}</span> top var idi?
          </>
        )}
      </div>
      {phase === "move" ? (
        <Arena>
          {balls.current.map((b) => (
            <div key={b.id} className="absolute rounded-full border-2 border-white shadow" style={{ width: BR * 2, height: BR * 2, left: b.x - BR, top: b.y - BR, background: b.c }} />
          ))}
        </Arena>
      ) : (
        <div className="mx-auto grid max-w-xs grid-cols-4 gap-2 py-6">
          {info.opts.map((o) => (
            <button
              key={o}
              onClick={() => choose(o)}
              className={`h-16 rounded-2xl border-2 text-2xl font-black ${picked === null ? "border-slate-200 bg-white hover:border-indigo-400" : o === info.count ? "border-emerald-500 bg-emerald-100" : picked === o ? "border-rose-500 bg-rose-100" : "opacity-50"}`}
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────── Uçan quşlar ───────────── */
type Bird = { id: number; start: number; dur: number; y: number; dir: 1 | -1; e: string; target: boolean; tapped: boolean };

export function BirdsEngine({ level, onStats, onDone }: EngineProps) {
  const birds = useRef<Bird[]>([]);
  const [, setTick] = useState(0);
  const [ready, setReady] = useState(false);
  const t0 = useRef(0);
  const doneRef = useRef(false);
  const st = useRef({ correct: 0, wrong: 0, total: 1 });

  useEffect(() => {
    const interval = 1150 - level * 120;
    const dur = 4300 - level * 480;
    const count = 22;
    const list: Bird[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      start: 700 + i * interval + rnd(250),
      dur,
      y: 10 + rnd(5) * 44,
      dir: rnd(2) ? 1 : -1,
      target: i === 0 || rnd(100) < 40,
      e: "🐦",
      tapped: false,
    }));
    list.forEach((b) => { if (!b.target) b.e = pick(["🦆", "🦉", "🦅", "🐓", "🦜"]); });
    birds.current = list;
    st.current.total = list.filter((b) => b.target).length;
    onStats({ ...st.current });
    t0.current = performance.now();
    setReady(true);
    let raf = 0;
    const loop = () => {
      const now = performance.now() - t0.current;
      const last = list[list.length - 1];
      if (now > last.start + last.dur + 300 && !doneRef.current) {
        doneRef.current = true;
        onDone();
        return;
      }
      setTick((x) => (x + 1) % 100000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function tap(b: Bird) {
    if (b.tapped) return;
    b.tapped = true;
    if (b.target) st.current.correct++;
    else st.current.wrong++;
    onStats({ ...st.current });
  }
  const now = performance.now() - t0.current;
  return (
    <div className="text-center">
      <div className="mb-3 text-lg font-bold text-slate-700">Yalnız <span className="text-3xl">🐦</span> quşlara toxun!</div>
      <Arena>
        <div className="absolute inset-0 bg-gradient-to-b from-sky-200 to-sky-50" />
        {ready &&
          birds.current.map((b) => {
            const p = (now - b.start) / b.dur;
            if (p < 0 || p > 1 || b.tapped) return null;
            const x = b.dir === 1 ? -30 + p * (W + 60) : W + 30 - p * (W + 60);
            return (
              <button
                key={b.id}
                onClick={() => tap(b)}
                className="absolute flex h-12 w-12 items-center justify-center text-4xl"
                style={{ left: x - 24, top: b.y, transform: b.dir === 1 ? "scaleX(-1)" : undefined }}
              >
                {b.e}
              </button>
            );
          })}
      </Arena>
      <div className="mt-2 text-sm text-slate-500">Tutulan: {st.current.correct} · Səhv: {st.current.wrong}</div>
    </div>
  );
}
