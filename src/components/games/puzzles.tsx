"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { COLORS, rnd, sample, shuffle, type EngineProps } from "./utils";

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

/* ───────────── Qüllələr (Hanoi) ───────────── */
export function HanoiEngine({ level, onStats, onDone }: EngineProps) {
  const sizes = [[2, 3, 3], [3, 3, 4], [3, 4, 4], [4, 4, 5], [4, 5, 5]][level - 1];
  const R = sizes.length;
  const bump = useStats(onStats, R);
  const [round, setRound] = useState(0);
  const n = sizes[round];
  const [pegs, setPegs] = useState<number[][]>(() => [Array.from({ length: sizes[0] }, (_, i) => sizes[0] - i), [], []]);
  const [sel, setSel] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const invalid = useRef(0);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    setPegs([Array.from({ length: n }, (_, i) => n - i), [], []]);
    setSel(null);
    setMoves(0);
    setSolved(false);
    invalid.current = 0;
  }, [round, n]);

  function next() {
    if (round + 1 >= R) onDone();
    else setRound(round + 1);
  }
  function click(p: number) {
    if (solved) return;
    if (sel === null) {
      if (pegs[p].length) setSel(p);
      return;
    }
    if (sel === p) return setSel(null);
    const disc = pegs[sel][pegs[sel].length - 1];
    const top = pegs[p][pegs[p].length - 1];
    if (top !== undefined && top < disc) {
      invalid.current++;
      if (invalid.current % 3 === 0) bump({ wrong: 1 });
      setSel(null);
      return;
    }
    const np = pegs.map((x) => [...x]);
    np[sel].pop();
    np[p].push(disc);
    setPegs(np);
    setSel(null);
    setMoves(moves + 1);
    if (np[2].length === n) {
      setSolved(true);
      bump({ correct: 1 });
      setTimeout(next, 1000);
    }
  }
  const hue = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6"];
  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Tapmaca {round + 1} / {R} · Hərəkət: {moves} (ən az: {2 ** n - 1})</div>
      <div className="mb-3 text-lg font-bold text-slate-700">Bütün diskləri sağdakı çubuğa daşı</div>
      <div className="mx-auto flex max-w-md justify-center gap-3">
        {pegs.map((peg, p) => (
          <button
            key={p}
            onClick={() => click(p)}
            className={`relative flex h-56 flex-1 flex-col-reverse items-center rounded-2xl border-2 pb-2 ${sel === p ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-slate-50"}`}
          >
            <div className="absolute bottom-0 top-6 w-2 rounded bg-amber-800/60" />
            {peg.map((d, i) => (
              <div
                key={i}
                className="z-10 mb-0.5 h-7 rounded-lg border border-white/60 shadow"
                style={{ width: `${30 + d * 14}%`, background: hue[(d - 1) % 5], outline: sel === p && i === peg.length - 1 ? "3px solid #6366f1" : undefined }}
              />
            ))}
          </button>
        ))}
      </div>
      <button onClick={next} className="mt-4 text-sm font-semibold text-slate-400 underline">Keç</button>
    </div>
  );
}

/* ───────────── Məntiq topları (Mastermind) ───────────── */
export function MastermindEngine({ level, onStats, onDone }: EngineProps) {
  const R = 3;
  const L = [3, 3, 4, 4, 5][level - 1];
  const P = [4, 5, 5, 6, 6][level - 1];
  const maxTry = 8;
  const bump = useStats(onStats, R);
  const [round, setRound] = useState(0);
  const [secret, setSecret] = useState<number[]>([]);
  const [guess, setGuess] = useState<(number | null)[]>(Array(L).fill(null));
  const [hist, setHist] = useState<{ g: number[]; b: number; w: number }[]>([]);
  const [fin, setFin] = useState<"win" | "lose" | null>(null);

  useEffect(() => {
    setSecret(sample(Array.from({ length: P }, (_, i) => i), L));
    setGuess(Array(L).fill(null));
    setHist([]);
    setFin(null);
  }, [round, L, P]);

  function fill(c: number) {
    if (fin) return;
    const i = guess.findIndex((x) => x === null);
    if (i === -1 || guess.includes(c)) return;
    const g = [...guess];
    g[i] = c;
    setGuess(g);
  }
  function submit() {
    if (fin || guess.includes(null)) return;
    const g = guess as number[];
    const b = g.filter((c, i) => c === secret[i]).length;
    const w = g.filter((c) => secret.includes(c)).length - b;
    const nh = [...hist, { g, b, w }];
    setHist(nh);
    setGuess(Array(L).fill(null));
    if (b === L) {
      setFin("win");
      bump({ correct: 1 });
      setTimeout(next, 1200);
    } else if (nh.length >= maxTry) {
      setFin("lose");
      bump({ wrong: 1 });
      setTimeout(next, 1800);
    }
  }
  function next() {
    if (round + 1 >= R) onDone();
    else setRound(round + 1);
  }
  const dot = (c: number | null, size = 32) => (
    <span className="inline-block rounded-full border-2 border-white shadow" style={{ width: size, height: size, background: c === null ? "#e2e8f0" : COLORS[c].hex }} />
  );
  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Tapmaca {round + 1} / {R} · Cəhd {hist.length}/{maxTry}</div>
      <div className="mb-2 text-sm text-slate-600">
        Gizli sıranı tap! 🟢 = düz rəng, düz yer · 🟡 = düz rəng, yanlış yer. Rənglər təkrarlanmır.
      </div>
      <div className="mx-auto mb-3 max-h-40 max-w-xs space-y-1 overflow-y-auto rounded-xl bg-slate-50 p-2">
        {hist.length === 0 && <div className="py-2 text-xs text-slate-400">Hələ cəhd yoxdur</div>}
        {hist.map((h, i) => (
          <div key={i} className="flex items-center justify-between gap-2">
            <div className="flex gap-1">{h.g.map((c, k) => <span key={k}>{dot(c, 26)}</span>)}</div>
            <div className="text-sm font-bold">{"🟢".repeat(h.b)}{"🟡".repeat(h.w)}{h.b + h.w === 0 ? "—" : ""}</div>
          </div>
        ))}
      </div>
      {fin === "lose" && (
        <div className="mb-2 flex items-center justify-center gap-1 text-sm font-semibold text-rose-600">Cavab: {secret.map((c, i) => <span key={i}>{dot(c, 24)}</span>)}</div>
      )}
      {fin === "win" && <div className="mb-2 text-sm font-bold text-emerald-600">Əla! Tapdın ✔</div>}
      <div className="mb-3 flex justify-center gap-2">
        {guess.map((c, i) => (
          <button key={i} onClick={() => { const g = [...guess]; g[i] = null; setGuess(g); }}>{dot(c, 40)}</button>
        ))}
      </div>
      <div className="mb-3 flex justify-center gap-2">
        {Array.from({ length: P }, (_, c) => (
          <button key={c} onClick={() => fill(c)} className={guess.includes(c) ? "opacity-30" : ""}>{dot(c, 40)}</button>
        ))}
      </div>
      <button onClick={submit} disabled={guess.includes(null) || !!fin} className="rounded-xl bg-indigo-600 px-6 py-2 font-bold text-white disabled:opacity-40">
        Yoxla
      </button>
    </div>
  );
}

/* ───────────── Tangram ───────────── */
type Cell = [number, number];
const norm = (cells: Cell[]): Cell[] => {
  const mr = Math.min(...cells.map((c) => c[0]));
  const mc = Math.min(...cells.map((c) => c[1]));
  return cells.map(([r, c]) => [r - mr, c - mc] as Cell);
};
const rotate = (cells: Cell[], times: number): Cell[] => {
  let cur = cells;
  for (let i = 0; i < times; i++) cur = norm(cur.map(([r, c]) => [c, -r] as Cell));
  return cur;
};
const sortRC = (cells: Cell[]) => [...cells].sort((a, b) => a[0] - b[0] || a[1] - b[1]);

function partition(R: number, C: number, p: number): Cell[][] {
  const grid: number[] = Array(R * C).fill(-1);
  const seeds = sample(Array.from({ length: R * C }, (_, i) => i), p);
  seeds.forEach((s, id) => (grid[s] = id));
  let left = R * C - p;
  let guard = 0;
  while (left > 0 && guard++ < 5000) {
    const id = rnd(p);
    const mine = grid.map((v, i) => (v === id ? i : -1)).filter((i) => i >= 0);
    const i = mine[rnd(mine.length)];
    const r = Math.floor(i / C);
    const c = i % C;
    const [dr, dc] = [[0, 1], [1, 0], [0, -1], [-1, 0]][rnd(4)];
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
    if (grid[nr * C + nc] !== -1) continue;
    grid[nr * C + nc] = id;
    left--;
  }
  return Array.from({ length: p }, (_, id) =>
    grid.map((v, i) => (v === id ? ([Math.floor(i / C), i % C] as Cell) : null)).filter((x): x is Cell => x !== null),
  );
}

export function TangramEngine({ level, onStats, onDone }: EngineProps) {
  const Rn = 3;
  const [dimR, dimC, p] = [[3, 3, 2], [3, 4, 3], [4, 4, 3], [4, 5, 4], [5, 5, 5]][level - 1];
  const bump = useStats(onStats, Rn);
  const [round, setRound] = useState(0);
  const [pieces, setPieces] = useState<{ base: Cell[]; rot: number }[]>([]);
  const [placed, setPlaced] = useState<Record<number, Cell[]>>({});
  const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const parts = partition(dimR, dimC, p).map((cells) => ({ base: norm(cells), rot: rnd(4) }));
    setPieces(parts);
    setPlaced({});
    setSel(0);
    setMsg("");
  }, [round, dimR, dimC, p]);

  const occ = useMemo(() => {
    const m = new Map<string, number>();
    Object.entries(placed).forEach(([id, cells]) => cells.forEach(([r, c]) => m.set(`${r},${c}`, Number(id))));
    return m;
  }, [placed]);

  function tapCell(r: number, c: number) {
    const o = occ.get(`${r},${c}`);
    if (o !== undefined) {
      const np = { ...placed };
      delete np[o];
      setPlaced(np);
      setSel(o);
      setMsg("");
      return;
    }
    if (sel === null || placed[sel]) return;
    const shape = sortRC(rotate(pieces[sel].base, pieces[sel].rot));
    const [fr, fc] = shape[0];
    const cells = shape.map(([a, b]) => [r + a - fr, c + b - fc] as Cell);
    const ok = cells.every(([a, b]) => a >= 0 && b >= 0 && a < dimR && b < dimC && !occ.has(`${a},${b}`));
    if (!ok) {
      setMsg("Bura sığmır! Hissəni çevirməyi sına (↻).");
      return;
    }
    const np = { ...placed, [sel]: cells };
    setPlaced(np);
    setMsg("");
    const rest = pieces.findIndex((_, i) => !np[i]);
    setSel(rest === -1 ? null : rest);
    if (Object.keys(np).length === pieces.length) {
      bump({ correct: 1 });
      setMsg("Əla! Lövhə tamamlandı ✔");
      setTimeout(() => (round + 1 >= Rn ? onDone() : setRound(round + 1)), 1100);
    }
  }
  function rot() {
    if (sel === null || placed[sel]) return;
    setPieces(pieces.map((pc, i) => (i === sel ? { ...pc, rot: (pc.rot + 1) % 4 } : pc)));
  }
  const cs = 44;
  return (
    <div className="text-center">
      <div className="mb-1 text-xs font-semibold text-slate-400">Tapmaca {round + 1} / {Rn}</div>
      <div className="mb-2 text-lg font-bold text-slate-700">Hissələri yerləşdirib lövhəni doldur</div>
      <div className="mx-auto grid w-fit gap-1 rounded-2xl bg-slate-100 p-2" style={{ gridTemplateColumns: `repeat(${dimC}, ${cs}px)` }}>
        {Array.from({ length: dimR * dimC }, (_, i) => {
          const r = Math.floor(i / dimC);
          const c = i % dimC;
          const o = occ.get(`${r},${c}`);
          return (
            <button
              key={i}
              onClick={() => tapCell(r, c)}
              className="rounded-lg border-2 border-white"
              style={{ width: cs, height: cs, background: o !== undefined ? COLORS[o].hex : "#fff" }}
            />
          );
        })}
      </div>
      <div className="mt-2 h-5 text-sm font-semibold text-indigo-600">{msg}</div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        {pieces.map((pc, i) => {
          if (placed[i]) return null;
          const shape = rotate(pc.base, pc.rot);
          const rr = Math.max(...shape.map((c) => c[0])) + 1;
          const cc = Math.max(...shape.map((c) => c[1])) + 1;
          const set = new Set(shape.map((c) => c.join(",")));
          return (
            <button key={i} onClick={() => setSel(i)} className={`rounded-xl border-2 p-2 ${sel === i ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-white"}`}>
              <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${cc}, 18px)` }}>
                {Array.from({ length: rr * cc }, (_, k) => (
                  <div key={k} style={{ width: 18, height: 18, borderRadius: 3, background: set.has(`${Math.floor(k / cc)},${k % cc}`) ? COLORS[i].hex : "transparent" }} />
                ))}
              </div>
            </button>
          );
        })}
        <button onClick={rot} className="rounded-xl bg-indigo-600 px-4 py-3 text-xl font-bold text-white">↻</button>
      </div>
      <div className="mt-2 hidden">{shuffle([1]).length}</div>
    </div>
  );
}
