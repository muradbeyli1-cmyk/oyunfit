"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { COLORS, ITEMS, pick, rnd, sample, shuffle, wait, type EngineProps } from "./utils";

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

/* ───────────── Yaddaş kartları ───────────── */
export function CardsEngine({ level, onStats, onDone }: EngineProps) {
  const pairs = [3, 4, 6, 8, 10][level - 1];
  const cols = [3, 4, 4, 4, 5][level - 1];
  const bump = useStats(onStats, pairs);
  const [cards] = useState(() => shuffle(sample(ITEMS, pairs).flatMap((it) => [it.e + "a", it.e + "b"])));
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [lock, setLock] = useState(false);

  function flip(i: number) {
    if (lock || open.includes(i) || done.has(i)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      setLock(true);
      const [a, b] = next;
      if (cards[a].slice(0, -1) === cards[b].slice(0, -1)) {
        setTimeout(() => {
          const nd = new Set(done);
          nd.add(a);
          nd.add(b);
          setDone(nd);
          setOpen([]);
          setLock(false);
          bump({ correct: 1 });
          if (nd.size === cards.length) setTimeout(onDone, 400);
        }, 450);
      } else {
        setTimeout(() => {
          setOpen([]);
          setLock(false);
          bump({ wrong: 1 });
        }, 850);
      }
    }
  }
  return (
    <div>
      <div className="mb-3 text-center text-lg font-bold text-slate-700">Eyni şəkilli cütləri tap</div>
      <div className="mx-auto grid max-w-md gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
        {cards.map((c, i) => {
          const shown = open.includes(i) || done.has(i);
          return (
            <button
              key={i}
              onClick={() => flip(i)}
              className={`flex aspect-square items-center justify-center rounded-2xl border-2 text-3xl transition-all duration-300 ${
                done.has(i)
                  ? "border-emerald-400 bg-emerald-100"
                  : shown
                    ? "border-indigo-400 bg-white"
                    : "border-indigo-600 bg-gradient-to-br from-indigo-500 to-violet-500 text-white hover:brightness-110"
              }`}
            >
              {shown ? c.slice(0, -1) : "?"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────── Ardıcıllıq (lampalar, alətlər, quşlar) ───────────── */
type AC = AudioContext;
function tone(ctx: AC, type: OscillatorType, f0: number, f1: number, dur: number, vol = 0.2, delay = 0) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function noise(ctx: AC, dur: number, vol: number, delay = 0) {
  const t = ctx.currentTime + delay;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  g.gain.value = vol;
  s.buffer = buf;
  s.connect(g).connect(ctx.destination);
  s.start(t);
}

type SeqItem = { icon: string; name: string; color?: string; play: (c: AC) => void };
const LAMPS: SeqItem[] = [
  { f: 261.6, c: "#ef4444", n: "Qırmızı" },
  { f: 329.6, c: "#3b82f6", n: "Mavi" },
  { f: 392, c: "#22c55e", n: "Yaşıl" },
  { f: 523.3, c: "#eab308", n: "Sarı" },
  { f: 293.7, c: "#a855f7", n: "Bənövşəyi" },
  { f: 440, c: "#f97316", n: "Narıncı" },
].map((x) => ({ icon: "", name: x.n, color: x.c, play: (c: AC) => tone(c, "sine", x.f, x.f, 0.5, 0.25) }));
const INSTRUMENTS: SeqItem[] = [
  { icon: "🎸", name: "Gitara", play: (c) => { tone(c, "triangle", 196, 196, 0.8, 0.3); tone(c, "sine", 392, 392, 0.5, 0.1); } },
  { icon: "🥁", name: "Nağara", play: (c) => { tone(c, "sine", 160, 45, 0.35, 0.6); noise(c, 0.12, 0.25); } },
  { icon: "🎹", name: "Piano", play: (c) => { tone(c, "sine", 523, 523, 0.9, 0.25); tone(c, "sine", 1046, 1046, 0.5, 0.08); } },
  { icon: "🎺", name: "Truba", play: (c) => { tone(c, "sawtooth", 392, 392, 0.55, 0.12); tone(c, "square", 784, 784, 0.4, 0.04); } },
  { icon: "🎻", name: "Skripka", play: (c) => { tone(c, "sawtooth", 659, 659, 0.8, 0.08); tone(c, "sine", 659, 672, 0.8, 0.12); } },
  { icon: "🔔", name: "Zəng", play: (c) => { tone(c, "sine", 1320, 1320, 1.1, 0.2); tone(c, "sine", 1980, 1980, 0.8, 0.1); } },
];
const BIRDS: SeqItem[] = [
  { icon: "🐦", name: "Sərçə", play: (c) => { [0, 0.14, 0.28].forEach((d) => tone(c, "sine", 2200, 3300, 0.09, 0.15, d)); } },
  { icon: "🦆", name: "Ördək", play: (c) => { tone(c, "sawtooth", 500, 300, 0.18, 0.2); tone(c, "sawtooth", 480, 280, 0.18, 0.2, 0.25); } },
  { icon: "🐓", name: "Xoruz", play: (c) => { tone(c, "sawtooth", 400, 900, 0.2, 0.18); tone(c, "sawtooth", 900, 500, 0.5, 0.18, 0.2); } },
  { icon: "🦉", name: "Bayquş", play: (c) => { tone(c, "sine", 420, 380, 0.35, 0.3); tone(c, "sine", 420, 380, 0.45, 0.3, 0.45); } },
  { icon: "🦜", name: "Tutu quşu", play: (c) => { tone(c, "square", 1500, 900, 0.1, 0.1); tone(c, "square", 1200, 1800, 0.12, 0.1, 0.14); } },
  { icon: "🕊️", name: "Göyərçin", play: (c) => { tone(c, "sine", 500, 450, 0.25, 0.25); tone(c, "sine", 560, 500, 0.35, 0.25, 0.3); } },
];

export function SeqEngine({
  level,
  onStats,
  onDone,
  kind,
}: EngineProps & { kind: "lamps" | "instruments" | "birds" }) {
  const R = 6;
  const bump = useStats(onStats, R);
  const items = kind === "lamps" ? LAMPS.slice(0, level < 3 ? 4 : 6) : kind === "instruments" ? INSTRUMENTS.slice(0, level < 3 ? 4 : 6) : BIRDS.slice(0, level < 3 ? 4 : 6);
  const base = 2 + Math.floor(level / 2);
  const seqs = useMemo(() => Array.from({ length: R }, (_, r) => Array.from({ length: base + Math.floor(r / 1.5) }, () => rnd(items.length))), [base, items.length]);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<"show" | "input" | "fb">("show");
  const [active, setActive] = useState<number | null>(null);
  const [pos, setPos] = useState(0);
  const [fb, setFb] = useState<"ok" | "bad" | null>(null);
  const ctxRef = useRef<AC | null>(null);

  function ctx(): AC | null {
    if (!ctxRef.current) {
      const W = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const AC = W.AudioContext ?? W.webkitAudioContext;
      if (!AC) return null;
      ctxRef.current = new AC();
    }
    void ctxRef.current.resume();
    return ctxRef.current;
  }
  const sound = (i: number) => {
    const c = ctx();
    if (c) items[i].play(c);
  };

  useEffect(() => () => { void ctxRef.current?.close(); }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setPhase("show");
      setFb(null);
      setPos(0);
      await wait(800);
      for (const it of seqs[round]) {
        if (cancelled) return;
        setActive(it);
        sound(it);
        await wait(650);
        setActive(null);
        await wait(250);
      }
      if (!cancelled) setPhase("input");
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  function tap(i: number) {
    if (phase !== "input") return;
    sound(i);
    setActive(i);
    setTimeout(() => setActive(null), 250);
    const seq = seqs[round];
    if (i === seq[pos]) {
      if (pos + 1 === seq.length) {
        setPhase("fb");
        setFb("ok");
        bump({ correct: 1 });
        setTimeout(next, 800);
      } else setPos(pos + 1);
    } else {
      setPhase("fb");
      setFb("bad");
      bump({ wrong: 1 });
      setTimeout(next, 1000);
    }
  }
  function next() {
    if (round + 1 >= R) onDone();
    else setRound(round + 1);
  }

  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Raund {round + 1} / {R}</div>
      <div className={`mb-4 text-lg font-bold ${fb === "ok" ? "text-emerald-600" : fb === "bad" ? "text-rose-600" : "text-slate-700"}`}>
        {fb === "ok" ? "Əla! ✔" : fb === "bad" ? "Səhv oldu ✘" : phase === "show" ? "İzlə və dinlə... 👀" : `İndi sənin növbən! (${pos}/${seqs[round].length})`}
      </div>
      <div className="mx-auto grid max-w-sm grid-cols-2 gap-4 sm:grid-cols-3">
        {items.map((it, i) => (
          <button
            key={i}
            onClick={() => tap(i)}
            aria-label={it.name}
            className={`flex aspect-square items-center justify-center rounded-3xl border-4 text-5xl transition ${
              active === i ? "scale-110 border-amber-400 shadow-xl brightness-110" : "border-white shadow"
            }`}
            style={{ background: it.color ? (active === i ? it.color : it.color + "88") : active === i ? "#fde68a" : "#f1f5f9" }}
          >
            {it.icon}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ───────────── Naxış / Xəritə / Çək görək ───────────── */
export function PatternEngine({
  level,
  onStats,
  onDone,
  mode,
}: EngineProps & { mode: "pattern" | "map" | "path" }) {
  if (mode === "pattern") return <PatternGame level={level} onStats={onStats} onDone={onDone} />;
  if (mode === "map") return <MapGame level={level} onStats={onStats} onDone={onDone} />;
  return <PathGame level={level} onStats={onStats} onDone={onDone} />;
}

function PatternGame({ level, onStats, onDone }: EngineProps) {
  const R = 5;
  const g = [3, 3, 4, 4, 5][level - 1];
  const k = Math.min(g * g - 2, 2 + level + (level > 2 ? 1 : 0));
  const bump = useStats(onStats, R);
  const [round, setRound] = useState(0);
  const [target, setTarget] = useState<number[]>([]);
  const [phase, setPhase] = useState<"show" | "input" | "fb">("show");
  const [sel, setSel] = useState<number[]>([]);
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    const t = sample(Array.from({ length: g * g }, (_, i) => i), k);
    setTarget(t);
    setSel([]);
    setOk(null);
    setPhase("show");
    const id = setTimeout(() => setPhase("input"), 1500 + k * 300);
    return () => clearTimeout(id);
  }, [round, g, k]);

  function toggle(i: number) {
    if (phase !== "input") return;
    const next = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i];
    setSel(next);
    if (next.length === k) {
      const good = next.every((x) => target.includes(x));
      setOk(good);
      setPhase("fb");
      bump(good ? { correct: 1 } : { wrong: 1 });
      setTimeout(() => (round + 1 >= R ? onDone() : setRound(round + 1)), good ? 700 : 1300);
    }
  }
  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Raund {round + 1} / {R}</div>
      <div className="mb-3 text-lg font-bold text-slate-700">
        {phase === "show" ? "Naxışı yadda saxla! 👀" : phase === "input" ? `${k} xananı işarələ (${sel.length}/${k})` : ok ? "Əla! ✔" : "Səhv ✘"}
      </div>
      <div className="mx-auto grid w-fit gap-2" style={{ gridTemplateColumns: `repeat(${g}, 56px)` }}>
        {Array.from({ length: g * g }, (_, i) => {
          const lit = phase === "show" ? target.includes(i) : phase === "fb" && !ok ? target.includes(i) : false;
          const chosen = sel.includes(i);
          return (
            <button
              key={i}
              onClick={() => toggle(i)}
              className={`h-14 w-14 rounded-xl border-2 transition ${
                lit ? "border-amber-500 bg-amber-400" : chosen ? (phase === "fb" ? (ok ? "border-emerald-500 bg-emerald-400" : "border-rose-400 bg-rose-300") : "border-indigo-500 bg-indigo-300") : "border-slate-200 bg-slate-100 hover:bg-slate-200"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

function MapGame({ level, onStats, onDone }: EngineProps) {
  const R = 3;
  const g = [4, 4, 5, 5, 6][level - 1];
  const n = 2 + level;
  const bump = useStats(onStats, R * n);
  const [round, setRound] = useState(0);
  const [places, setPlaces] = useState<{ e: string; cell: number }[]>([]);
  const [phase, setPhase] = useState<"show" | "ask" | "fb">("show");
  const [qi, setQi] = useState(0);
  const [last, setLast] = useState<{ cell: number; ok: boolean } | null>(null);
  const MAPS = ["🏠", "🏫", "🌳", "⛲", "🏥", "🏪", "⛪", "🚉", "🎡", "🏰", "🌉", "🛖"];

  useEffect(() => {
    const cells = sample(Array.from({ length: g * g }, (_, i) => i), n);
    const es = sample(MAPS, n);
    setPlaces(es.map((e, i) => ({ e, cell: cells[i] })));
    setQi(0);
    setLast(null);
    setPhase("show");
    const id = setTimeout(() => setPhase("ask"), 1800 + n * 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  function tap(cell: number) {
    if (phase !== "ask") return;
    const ok = places[qi].cell === cell;
    bump(ok ? { correct: 1 } : { wrong: 1 });
    setLast({ cell, ok });
    setPhase("fb");
    setTimeout(() => {
      setLast(null);
      if (qi + 1 >= n) {
        if (round + 1 >= R) onDone();
        else setRound(round + 1);
      } else {
        setQi(qi + 1);
        setPhase("ask");
      }
    }, ok ? 450 : 1000);
  }
  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Raund {round + 1} / {R}</div>
      <div className="mb-3 text-lg font-bold text-slate-700">
        {phase === "show" ? "Yerləri yadda saxla! 🗺️" : <>Hara idi? <span className="text-3xl">{places[qi]?.e}</span></>}
      </div>
      <div className="mx-auto grid w-fit gap-1.5 rounded-2xl bg-emerald-100 p-2" style={{ gridTemplateColumns: `repeat(${g}, ${g > 5 ? 46 : 52}px)` }}>
        {Array.from({ length: g * g }, (_, i) => {
          const pl = places.find((p) => p.cell === i);
          const showIt = phase === "show" && pl;
          const rev = phase === "fb" && last && !last.ok && pl && places[qi]?.cell === i;
          return (
            <button
              key={i}
              onClick={() => tap(i)}
              className={`flex aspect-square items-center justify-center rounded-lg text-2xl ${
                last?.cell === i ? (last.ok ? "bg-emerald-400" : "bg-rose-300") : rev ? "bg-amber-300" : "bg-emerald-50 hover:bg-white"
              }`}
            >
              {showIt || (last?.ok && last.cell === i) || rev ? pl?.e : ""}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PathGame({ level, onStats, onDone }: EngineProps) {
  const R = 5;
  const g = level <= 2 ? 3 : 4;
  const L = 2 + level;
  const sp = 64;
  const bump = useStats(onStats, R);
  const [round, setRound] = useState(0);
  const [path, setPath] = useState<number[]>([]);
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"show" | "input" | "fb">("show");
  const [pos, setPos] = useState(0);
  const [ok, setOk] = useState<boolean | null>(null);
  const xy = (i: number) => ({ x: 30 + (i % g) * sp, y: 30 + Math.floor(i / g) * sp });

  useEffect(() => {
    let cancelled = false;
    const p = sample(Array.from({ length: g * g }, (_, i) => i), L);
    setPath(p);
    setPos(0);
    setOk(null);
    setShown(0);
    setPhase("show");
    (async () => {
      await wait(600);
      for (let i = 1; i <= L; i++) {
        if (cancelled) return;
        setShown(i);
        await wait(550);
      }
      await wait(300);
      if (!cancelled) {
        setShown(0);
        setPhase("input");
      }
    })();
    return () => { cancelled = true; };
  }, [round, g, L]);

  function tap(i: number) {
    if (phase !== "input") return;
    if (i === path[pos]) {
      if (pos + 1 === L) {
        setPos(pos + 1);
        setOk(true);
        setPhase("fb");
        bump({ correct: 1 });
        setTimeout(() => (round + 1 >= R ? onDone() : setRound(round + 1)), 800);
      } else setPos(pos + 1);
    } else {
      setOk(false);
      setPhase("fb");
      setShown(L);
      bump({ wrong: 1 });
      setTimeout(() => (round + 1 >= R ? onDone() : setRound(round + 1)), 1400);
    }
  }
  const w = 60 + (g - 1) * sp;
  const upto = phase === "show" || (phase === "fb" && !ok) ? shown : phase === "input" || ok ? pos : 0;
  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Raund {round + 1} / {R}</div>
      <div className="mb-3 text-lg font-bold text-slate-700">
        {phase === "show" ? "Yolu izlə! ✏️" : phase === "input" ? "Nöqtələrə eyni sırayla toxun" : ok ? "Əla! ✔" : "Səhv ✘"}
      </div>
      <svg width={w} height={w} className="mx-auto rounded-2xl bg-slate-50" style={{ touchAction: "manipulation" }}>
        {path.slice(0, upto).map((p, i) => {
          if (i === 0) return null;
          const a = xy(path[i - 1]);
          const b = xy(p);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={phase === "fb" && !ok ? "#f43f5e" : "#6366f1"} strokeWidth="6" strokeLinecap="round" />;
        })}
        {Array.from({ length: g * g }, (_, i) => {
          const { x, y } = xy(i);
          const inPath = path.slice(0, upto).includes(i);
          return (
            <circle key={i} cx={x} cy={y} r={14} fill={inPath ? "#6366f1" : "#cbd5e1"} stroke="#fff" strokeWidth="3" onClick={() => tap(i)} style={{ cursor: "pointer" }} />
          );
        })}
        {Array.from({ length: g * g }, (_, i) => {
          const { x, y } = xy(i);
          return <circle key={`h${i}`} cx={x} cy={y} r={26} fill="transparent" onClick={() => tap(i)} style={{ cursor: "pointer" }} />;
        })}
      </svg>
    </div>
  );
}

/* ───────────── Axtarış (otaq, 10-u tap, sırala) ───────────── */
export function FindEngine({ level, onStats, onDone, mode }: EngineProps & { mode: "room" | "ten" | "order" }) {
  if (mode === "room") return <RoomGame level={level} onStats={onStats} onDone={onDone} />;
  if (mode === "ten") return <TenGame level={level} onStats={onStats} onDone={onDone} />;
  return <OrderGame level={level} onStats={onStats} onDone={onDone} />;
}

function RoomGame({ level, onStats, onDone }: EngineProps) {
  const R = 3;
  const k = [3, 3, 4, 4, 5][level - 1];
  const cols = level <= 2 ? 6 : 7;
  const rows = level <= 2 ? 5 : 6;
  const bump = useStats(onStats, R * k);
  const [round, setRound] = useState(0);
  const [board, setBoard] = useState<{ e: string; target: boolean }[]>([]);
  const [target, setTarget] = useState("");
  const [found, setFound] = useState<Set<number>>(new Set());
  const [bad, setBad] = useState<number | null>(null);

  useEffect(() => {
    const pool = sample(ITEMS, 14).map((i) => i.e);
    const t = pool[0];
    const others = pool.slice(1);
    const n = cols * rows;
    const idx = new Set(sample(Array.from({ length: n }, (_, i) => i), k));
    setTarget(t);
    setBoard(Array.from({ length: n }, (_, i) => (idx.has(i) ? { e: t, target: true } : { e: pick(others), target: false })));
    setFound(new Set());
  }, [round, cols, rows, k]);

  function tap(i: number) {
    if (found.has(i)) return;
    if (board[i].target) {
      const nf = new Set(found);
      nf.add(i);
      setFound(nf);
      bump({ correct: 1 });
      if (nf.size === k) setTimeout(() => (round + 1 >= R ? onDone() : setRound(round + 1)), 500);
    } else {
      bump({ wrong: 1 });
      setBad(i);
      setTimeout(() => setBad(null), 300);
    }
  }
  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Raund {round + 1} / {R}</div>
      <div className="mb-3 text-lg font-bold text-slate-700">
        Tap: <span className="text-3xl">{target}</span> — {found.size}/{k}
      </div>
      <div className="mx-auto grid w-fit gap-1 rounded-2xl bg-amber-50 p-2" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {board.map((c, i) => (
          <button
            key={i}
            onClick={() => tap(i)}
            className={`flex h-11 w-11 items-center justify-center rounded-lg text-2xl sm:h-12 sm:w-12 ${found.has(i) ? "bg-emerald-300" : bad === i ? "bg-rose-300" : "hover:bg-amber-100"}`}
          >
            {c.e}
          </button>
        ))}
      </div>
    </div>
  );
}

function TenGame({ level, onStats, onDone }: EngineProps) {
  const pairs = [4, 6, 8, 10, 12][level - 1];
  const bump = useStats(onStats, pairs);
  const [cells] = useState(() => {
    const arr: number[] = [];
    for (let i = 0; i < pairs; i++) {
      const a = 1 + rnd(9);
      arr.push(a, 10 - a || 5);
    }
    return shuffle(arr).map((v, i) => ({ v, i }));
  });
  const [removed, setRemoved] = useState<Set<number>>(new Set());
  const [sel, setSel] = useState<number | null>(null);
  const [bad, setBad] = useState<number[]>([]);

  function tap(i: number) {
    if (removed.has(i)) return;
    if (sel === null) return setSel(i);
    if (sel === i) return setSel(null);
    if (cells[sel].v + cells[i].v === 10) {
      const nr = new Set(removed);
      nr.add(sel);
      nr.add(i);
      setRemoved(nr);
      setSel(null);
      bump({ correct: 1 });
      if (nr.size === cells.length) setTimeout(onDone, 500);
    } else {
      bump({ wrong: 1 });
      setBad([sel, i]);
      setSel(null);
      setTimeout(() => setBad([]), 350);
    }
  }
  return (
    <div className="text-center">
      <div className="mb-3 text-lg font-bold text-slate-700">Cəmi 10 edən iki ədədi tap ({removed.size / 2}/{pairs})</div>
      <div className="mx-auto grid w-fit grid-cols-4 gap-2">
        {cells.map((c) => (
          <button
            key={c.i}
            onClick={() => tap(c.i)}
            disabled={removed.has(c.i)}
            className={`h-16 w-16 rounded-2xl border-2 text-2xl font-black transition ${
              removed.has(c.i) ? "invisible" : bad.includes(c.i) ? "border-rose-500 bg-rose-100" : sel === c.i ? "border-indigo-600 bg-indigo-200" : "border-slate-200 bg-white hover:border-indigo-400"
            }`}
          >
            {c.v}
          </button>
        ))}
      </div>
    </div>
  );
}

function OrderGame({ level, onStats, onDone }: EngineProps) {
  const n = 6 + level * 2;
  const bump = useStats(onStats, n);
  const [nums] = useState(() => {
    const set = new Set<number>();
    const max = 15 + level * 25;
    while (set.size < n) set.add(1 + rnd(max));
    return shuffle([...set]);
  });
  const sorted = useMemo(() => [...nums].sort((a, b) => a - b), [nums]);
  const [pos, setPos] = useState(0);
  const [bad, setBad] = useState<number | null>(null);
  function tap(v: number) {
    if (sorted.indexOf(v) < pos) return;
    if (v === sorted[pos]) {
      bump({ correct: 1 });
      if (pos + 1 === n) setTimeout(onDone, 400);
      setPos(pos + 1);
    } else {
      bump({ wrong: 1 });
      setBad(v);
      setTimeout(() => setBad(null), 300);
    }
  }
  return (
    <div className="text-center">
      <div className="mb-3 text-lg font-bold text-slate-700">Ədədlərə kiçikdən böyüyə toxun ({pos}/{n})</div>
      <div className="mx-auto grid w-fit grid-cols-4 gap-2">
        {nums.map((v) => {
          const done = sorted.indexOf(v) < pos;
          return (
            <button
              key={v}
              onClick={() => tap(v)}
              className={`h-16 w-16 rounded-2xl border-2 text-2xl font-black transition ${
                done ? "border-emerald-300 bg-emerald-100 text-emerald-400" : bad === v ? "border-rose-500 bg-rose-100" : "border-slate-200 bg-white hover:border-indigo-400"
              }`}
            >
              {v}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export { COLORS };
