"use client";
import type { ReactNode } from "react";
import {
  AZ_LETTERS,
  CATS,
  COLORS,
  ITEMS,
  SHAPE_TYPES,
  between,
  itemsOf,
  pick,
  rnd,
  sample,
  shuffle,
  type ShapeType,
} from "./utils";
import { Cells, HandSvg, IsoCubes, Shape } from "./visuals";

export type Option = { id: string; node: ReactNode };
export type Step = {
  header?: ReactNode;
  memorize?: { node: ReactNode; ms: number; onStart?: () => void };
  display?: ReactNode;
  options: Option[];
  correct: string[];
  cols?: number;
  optClass?: string;
};
export type GenFactory = (lv: number) => () => Step[];

const emo = (e: string, size = 40) => <span style={{ fontSize: size, lineHeight: 1 }}>{e}</span>;
const txt = (s: string | number, cls = "text-2xl font-extrabold") => <span className={cls}>{s}</span>;
const YN: Option[] = [
  { id: "y", node: txt("Bəli", "text-xl font-bold") },
  { id: "n", node: txt("Xeyr", "text-xl font-bold") },
];
const AZ_LOWER = AZ_LETTERS.map((l) => (l === "İ" ? "i" : l === "I" ? "ı" : l.toLowerCase()));

function numOptions(correct: number, spread = 3): Option[] {
  const set = new Set<number>([correct]);
  let guard = 0;
  while (set.size < 4 && guard++ < 100) {
    const d = between(1, spread) * (rnd(2) ? 1 : -1);
    const v = correct + d;
    if (v >= 0) set.add(v);
    else set.add(correct + Math.abs(d) + spread);
  }
  return shuffle([...set]).map((n) => ({ id: String(n), node: txt(n) }));
}

function textOptions(correct: string, others: string[], cls = "text-xl font-bold"): Option[] {
  const arr = [correct, ...others.filter((o) => o !== correct)].slice(0, 4);
  return shuffle(arr).map((w) => ({ id: w, node: txt(w, cls) }));
}

/* ───────────────────────── DİQQƏT ───────────────────────── */

export const gozumdenQacmaz: GenFactory = (lv) => () => {
  const pairs = [
    ["🙂", "🙃"], ["😀", "😃"], ["🍎", "🍅"], ["🧡", "❤️"], ["🐶", "🐕"], ["🔵", "🟣"], ["🟩", "🟢"],
    ["🌕", "🌝"], ["🍊", "🏀"], ["😊", "☺️"], ["🐱", "😺"], ["⭐", "🌟"], ["🍓", "🍒"], ["🟥", "🟧"],
  ];
  const [a, b] = pick(pairs);
  const cols = [4, 5, 5, 6, 7][lv - 1];
  const rows = [3, 3, 4, 5, 6][lv - 1];
  const n = cols * rows;
  const t = rnd(n);
  return [
    {
      header: "Fərqli olanı tap!",
      options: Array.from({ length: n }, (_, i) => ({ id: String(i), node: emo(i === t ? b : a, 30) })),
      correct: [String(t)],
      cols,
      optClass: "p-1 min-w-0",
    },
  ];
};

export const deveCuce: GenFactory = (lv) => () => {
  const big = rnd(2) === 1;
  const reversed = lv >= 3 && rnd(100) < 25 + lv * 5;
  const e = pick(["🐘", "🦒", "🐻", "🦁", "🐯", "🐴", "🐄"]);
  return [
    {
      header: reversed ? (
        <span className="text-rose-600 font-extrabold">TƏRS! Böyük = Cırtdan, Kiçik = Dev</span>
      ) : (
        <span>Böyük = Dev, Kiçik = Cırtdan</span>
      ),
      display: (
        <div className="flex h-36 items-center justify-center">{emo(e, big ? 120 : 44)}</div>
      ),
      options: [
        { id: "dev", node: txt("🏔️ Dev", "text-xl font-bold") },
        { id: "cirt", node: txt("🐜 Cırtdan", "text-xl font-bold") },
      ],
      correct: [big !== reversed ? "dev" : "cirt"],
      cols: 2,
    },
  ];
};

export const rengQarisigi: GenFactory = (lv) => () => {
  const pool = COLORS.slice(0, lv <= 2 ? 4 : lv <= 4 ? 5 : 6);
  const word = pick(pool);
  const ink = lv === 1 && rnd(3) === 0 ? word : pick(pool.filter((c) => c.id !== word.id));
  return [
    {
      header: "Sözün yazıldığı RƏNGİ seç",
      display: (
        <div className="flex h-28 items-center justify-center text-6xl font-black" style={{ color: ink.hex }}>
          {word.name.toUpperCase()}
        </div>
      ),
      options: shuffle(pool).map((c) => ({ id: c.id, node: txt(c.name, "text-lg font-bold") })),
      correct: [ink.id],
      cols: 2,
    },
  ];
};

export const pesPese: GenFactory = (lv) => {
  const types = SHAPE_TYPES.slice(0, lv <= 2 ? 4 : 6);
  const cols = COLORS.slice(0, lv <= 2 ? 3 : 5);
  type S = { t: ShapeType; c: string };
  const rand = (): S => ({ t: pick(types), c: pick(cols).hex });
  let prev: S | null = null;
  const view = (s: S) => (
    <div className="flex h-32 items-center justify-center">
      <Shape type={s.t} color={s.c} size={96} />
    </div>
  );
  return () => {
    const first = prev === null;
    const p: S = prev ?? rand();
    let cur: S;
    if (rnd(100) < 40) cur = { ...p };
    else {
      cur = rand();
      let guard = 0;
      while (cur.t === p.t && cur.c === p.c && guard++ < 20) cur = rand();
      if (lv >= 3 && rnd(2)) cur = rnd(2) ? { t: p.t, c: pick(cols.filter((x) => x.hex !== p.c)).hex } : { t: pick(types.filter((x) => x !== p.t)), c: p.c };
    }
    const same = cur.t === p.t && cur.c === p.c;
    prev = cur;
    return [
      {
        header: "Əvvəlki fiqurla eynidir?",
        memorize: first ? { node: <div><div className="mb-2 text-center text-sm font-semibold text-slate-500">Yadda saxla</div>{view(p)}</div>, ms: 1100 } : undefined,
        display: view(cur),
        options: YN,
        correct: [same ? "y" : "n"],
        cols: 2,
      },
    ];
  };
};

export const tekCut: GenFactory = (lv) => () => {
  const ranges: [number, number][] = [[1, 20], [10, 99], [100, 999], [1000, 9999], [10000, 99999]];
  const [a, b] = ranges[lv - 1];
  const n = between(a, b);
  return [
    {
      header: "Tək, yoxsa cüt?",
      display: <div className="flex h-28 items-center justify-center text-7xl font-black text-indigo-600">{n}</div>,
      options: [
        { id: "tek", node: txt("Tək", "text-xl font-bold") },
        { id: "cut", node: txt("Cüt", "text-xl font-bold") },
      ],
      correct: [n % 2 === 0 ? "cut" : "tek"],
      cols: 2,
    },
  ];
};

export const cutuYoxdur: GenFactory = (lv) => () => {
  const pairs = 2 + lv;
  const combos = shuffle(SHAPE_TYPES.flatMap((t) => COLORS.slice(0, 6).map((c) => ({ t, c: c.hex })))).slice(0, pairs + 1);
  const single = combos[pairs];
  const list = shuffle([...combos.slice(0, pairs), ...combos.slice(0, pairs), single]);
  const idx = list.findIndex((x, i) => x === single && i >= 0);
  return [
    {
      header: "Cütü olmayan fiquru tap",
      options: list.map((s, i) => ({ id: String(i), node: <Shape type={s.t} color={s.c} size={44} /> })),
      correct: [String(idx)],
      cols: Math.min(6, Math.ceil(Math.sqrt(list.length + 1))),
      optClass: "p-1 min-w-0",
    },
  ];
};

export const eyniTap: GenFactory = (lv) => () => {
  const t = pick(SHAPE_TYPES);
  const c = pick(COLORS.slice(0, 6));
  const opts: { t: ShapeType; c: string }[] = [{ t, c: c.hex }];
  let guard = 0;
  while (opts.length < (lv <= 2 ? 3 : 4) && guard++ < 50) {
    const v =
      lv <= 2
        ? { t: pick(SHAPE_TYPES), c: pick(COLORS.slice(0, 6)).hex }
        : rnd(2)
          ? { t, c: pick(COLORS.slice(0, 6)).hex }
          : { t: pick(SHAPE_TYPES), c: c.hex };
    if (!opts.some((o) => o.t === v.t && o.c === v.c)) opts.push(v);
  }
  const list = shuffle(opts);
  const idx = list.findIndex((o) => o.t === t && o.c === c.hex);
  return [
    {
      header: "Nümunə ilə eyni olanı tap",
      display: (
        <div className="flex h-24 items-center justify-center">
          <Shape type={t} color={c.hex} size={72} />
        </div>
      ),
      options: list.map((s, i) => ({ id: String(i), node: <Shape type={s.t} color={s.c} size={52} /> })),
      correct: [String(idx)],
      cols: list.length,
    },
  ];
};

/* ───────────────────────── YADDAŞ ───────────────────────── */

function mutate(tokens: string[], pool: string[], n = 3): string[][] {
  const out: string[][] = [];
  const keys = new Set<string>([tokens.join("|")]);
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const v = [...tokens];
    const kind = rnd(3);
    if (kind === 0 || v.length < 2) {
      const i = rnd(v.length);
      v[i] = pick(pool.filter((p) => p !== v[i]));
    } else if (kind === 1) {
      const i = rnd(v.length - 1);
      [v[i], v[i + 1]] = [v[i + 1], v[i]];
    } else {
      const i = rnd(v.length);
      const j = rnd(v.length);
      v[i] = pick(pool.filter((p) => p !== v[i]));
      if (j !== i) v[j] = pick(pool.filter((p) => p !== v[j]));
    }
    const k = v.join("|");
    if (!keys.has(k)) {
      keys.add(k);
      out.push(v);
    }
  }
  return out;
}

const DIGIT_WORDS = ["sıfır", "bir", "iki", "üç", "dörd", "beş", "altı", "yeddi", "səkkiz", "doqquz"];

function speak(words: string[]) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const syn = window.speechSynthesis;
  syn.cancel();
  const voices = syn.getVoices();
  const v =
    voices.find((x) => x.lang.toLowerCase().startsWith("az")) ??
    voices.find((x) => x.lang.toLowerCase().startsWith("tr"));
  words.forEach((w) => {
    const u = new SpeechSynthesisUtterance(w);
    u.lang = v?.lang ?? "tr-TR";
    if (v) u.voice = v;
    u.rate = 0.8;
    syn.speak(u);
  });
}

export const reqemleriXatirla =
  (kind: "digits" | "letters" | "speech"): GenFactory =>
  (lv) =>
  () => {
    const len = 2 + lv + (lv > 3 ? 0 : 1) - (lv === 5 ? 0 : 0);
    const pool = kind === "letters" ? AZ_LETTERS : "0123456789".split("");
    const tokens = Array.from({ length: len }, () => pick(pool));
    const vars = mutate(tokens, pool, 3);
    const fmt = (arr: string[]) => arr.join(kind === "letters" ? " " : " ");
    const options = shuffle([tokens, ...vars]).map((a) => ({ id: a.join("|"), node: txt(fmt(a), "text-xl font-bold tracking-widest") }));
    const hasSpeech = typeof window !== "undefined" && "speechSynthesis" in window;
    return [
      {
        header: kind === "speech" ? "Eşitdiyin rəqəmlərin ardıcıllığını seç" : "Göstərilən ardıcıllığı seç",
        memorize: {
          node:
            kind === "speech" && hasSpeech ? (
              <div className="flex h-28 items-center justify-center text-6xl">🔊 <span className="ml-3 text-2xl font-bold text-slate-500">Dinlə...</span></div>
            ) : (
              <div className="flex h-28 items-center justify-center text-5xl font-black tracking-[0.2em] text-indigo-600">{fmt(tokens)}</div>
            ),
          ms: kind === "speech" ? len * 1000 + 900 : len * 650 + 700,
          onStart: kind === "speech" ? () => speak(tokens.map((d) => DIGIT_WORDS[Number(d)])) : undefined,
        },
        options,
        correct: [tokens.join("|")],
        cols: 2,
      },
    ];
  };

const WORDS = ["kitab", "məktəb", "qələm", "ağac", "günəş", "ulduz", "çiçək", "balıq", "pişik", "dovşan", "təyyarə", "velosiped", "portağal", "qarpız", "çətir", "gilas", "armud", "banan", "stul", "pəncərə", "dəftər", "çanta", "dəniz", "dağ", "meşə", "çay", "bulud", "yağış"];

export const sozYaddasi: GenFactory = (lv) => () => {
  const n = 2 + lv;
  const shown = sample(WORDS, n);
  const rest = WORDS.filter((w) => !shown.includes(w));
  const [a, b] = sample(shown, 2);
  const mk = (c: string): Step => ({
    header: "Hansı söz göstərilmişdi?",
    options: textOptions(c, sample(rest, 3)),
    correct: [c],
    cols: 2,
  });
  const s1 = mk(a);
  s1.memorize = {
    node: (
      <div className="flex min-h-28 flex-wrap items-center justify-center gap-2 py-2">
        {shown.map((w) => (
          <span key={w} className="rounded-xl bg-indigo-100 px-3 py-1.5 text-xl font-bold text-indigo-700">{w}</span>
        ))}
      </div>
    ),
    ms: n * 800 + 800,
  };
  return [s1, mk(b)];
};

export const gorselXatirlama: GenFactory = (lv) => () => {
  const n = 3 + lv;
  const items = sample(ITEMS, n);
  const missing = rnd(n);
  const remaining = items.filter((_, i) => i !== missing);
  return [
    {
      header: "Hansı şəkil yoxa çıxdı?",
      memorize: {
        node: <div className="flex min-h-28 flex-wrap items-center justify-center gap-3 py-2">{items.map((it) => <span key={it.e}>{emo(it.e, 44)}</span>)}</div>,
        ms: n * 600 + 1000,
      },
      display: <div className="flex min-h-20 flex-wrap items-center justify-center gap-3 py-2">{remaining.map((it) => <span key={it.e}>{emo(it.e, 40)}</span>)}</div>,
      options: shuffle(items).map((it) => ({ id: it.e, node: emo(it.e, 34) })),
      correct: [items[missing].e],
      cols: Math.min(4, n),
    },
  ];
};

const FACES = ["👦", "👧", "👨", "👩", "👴", "👵", "🧔", "👱", "👲", "👳", "🧒", "👸", "🤴", "👮", "👷", "💂", "🕵️", "🧑‍🍳", "🧑‍🏫", "🧑‍🎨", "🧑‍🚀", "🧑‍🚒", "🧑‍🎤", "🧑‍🔬", "👩‍🦰", "👨‍🦰", "👩‍🦳", "👨‍🦲", "👩‍🦱", "👱‍♀️"];

export const gordumGormedim =
  (pool: "items" | "faces"): GenFactory =>
  (lv) =>
  () => {
    const all = pool === "faces" ? FACES : ITEMS.map((i) => i.e);
    const n = 2 + lv;
    const set = sample(all, n);
    const rest = all.filter((x) => !set.includes(x));
    const probes = shuffle([...sample(set, 2), ...sample(rest, 2)]);
    return probes.map((p, i): Step => ({
      header: pool === "faces" ? "Bu üzü əvvəl görmüsən?" : "Bu şəkli əvvəl görmüsən?",
      memorize:
        i === 0
          ? {
              node: <div className="flex min-h-28 flex-wrap items-center justify-center gap-3 py-2">{set.map((e) => <span key={e}>{emo(e, 46)}</span>)}</div>,
              ms: n * 650 + 900,
            }
          : undefined,
      display: <div className="flex h-28 items-center justify-center">{emo(p, 80)}</div>,
      options: YN,
      correct: [set.includes(p) ? "y" : "n"],
      cols: 2,
    }));
  };

export const sekillerVeReng: GenFactory = (lv) => () => {
  const n = 2 + lv;
  const all = SHAPE_TYPES.flatMap((t) => COLORS.slice(0, 6).map((c) => ({ t, c: c.hex })));
  const set = sample(all, n);
  const rest = all.filter((a) => !set.some((s) => s.t === a.t && s.c === a.c));
  const mk = (s: { t: ShapeType; c: string }): Step => {
    const opts = shuffle([s, ...sample(rest, 3)]);
    return {
      header: "Hansı fiqur göstərilmişdi?",
      options: opts.map((o, i) => ({ id: String(i), node: <Shape type={o.t} color={o.c} size={50} /> })),
      correct: [String(opts.indexOf(s))],
      cols: 4,
    };
  };
  const [a, b] = sample(set, 2);
  const s1 = mk(a);
  s1.memorize = {
    node: <div className="flex min-h-28 flex-wrap items-center justify-center gap-3 py-2">{set.map((s, i) => <Shape key={i} type={s.t} color={s.c} size={50} />)}</div>,
    ms: n * 750 + 900,
  };
  return [s1, mk(b)];
};

export const sekilTanima: GenFactory = (lv) => () => {
  const t = pick(ITEMS);
  const others = lv >= 3 ? sample(itemsOf(t.cat).filter((i) => i.e !== t.e), 3) : sample(ITEMS.filter((i) => i.cat !== t.cat), 3);
  const fill = others.length < 3 ? sample(ITEMS.filter((i) => i.e !== t.e && !others.includes(i)), 3 - others.length) : [];
  const opts = shuffle([t, ...others, ...fill]);
  return [
    {
      header: "Göstərilən şəkil hansı idi?",
      memorize: { node: <div className="flex h-32 items-center justify-center">{emo(t.e, 100)}</div>, ms: 1500 - lv * 150 },
      options: opts.map((o) => ({ id: o.e, node: emo(o.e, 38) })),
      correct: [t.e],
      cols: 4,
    },
  ];
};

export const coxluIs: GenFactory = (lv) => () => {
  const nl = 2 + lv;
  const letters = sample(AZ_LETTERS, nl);
  const a = between(2, 4 + lv * 3);
  const b = between(2, 4 + lv * 3);
  const vars = mutate(letters, AZ_LETTERS, 3);
  return [
    {
      header: "Cəmi neçədir?",
      memorize: {
        node: (
          <div className="flex min-h-28 flex-col items-center justify-center gap-3 py-2">
            <div className="text-5xl font-black tracking-[0.2em] text-purple-600">{letters.join(" ")}</div>
            <div className="text-4xl font-extrabold text-slate-700">{a} + {b} = ?</div>
          </div>
        ),
        ms: 3200 + nl * 400,
      },
      options: numOptions(a + b, 4),
      correct: [String(a + b)],
      cols: 4,
    },
    {
      header: "Hansı hərflər göstərilmişdi?",
      options: shuffle([letters, ...vars]).map((x) => ({ id: x.join("|"), node: txt(x.join(" "), "text-xl font-bold tracking-widest") })),
      correct: [letters.join("|")],
      cols: 2,
    },
  ];
};

/* ───────────────────────── MƏNTİQ / RİYAZİYYAT ───────────────────────── */

type Op = "+" | "-" | "×";
function mkExpr(lv: number) {
  const ops: Op[] = lv === 1 ? ["+"] : lv <= 3 ? ["+", "-"] : ["+", "-", "×"];
  const max = [9, 15, 30, 20, 40][lv - 1];
  const op = pick(ops);
  let a: number, b: number;
  if (op === "×") {
    a = between(2, lv === 4 ? 9 : 12);
    b = between(2, lv === 4 ? 9 : 12);
  } else {
    a = between(1, max);
    b = between(1, max);
    if (op === "-" && b > a) [a, b] = [b, a];
  }
  const v = op === "+" ? a + b : op === "-" ? a - b : a * b;
  return { a, b, op, v };
}

export const emeliyyatiDogrula: GenFactory = (lv) => () => {
  const { a, b, op, v } = mkExpr(lv);
  const ok = rnd(2) === 0;
  const shown = ok ? v : Math.max(0, v + between(1, 3) * (rnd(2) ? 1 : -1)) || v + 1;
  const truth = shown === v;
  return [
    {
      header: "Bu bərabərlik doğrudur?",
      display: <div className="flex h-28 items-center justify-center text-5xl font-black text-slate-800">{a} {op} {b} = {shown}</div>,
      options: [
        { id: "y", node: txt("✔ Doğru", "text-xl font-bold") },
        { id: "n", node: txt("✘ Səhv", "text-xl font-bold") },
      ],
      correct: [truth ? "y" : "n"],
      cols: 2,
    },
  ];
};

export const riyaziyyatOyunu: GenFactory = (lv) => () => {
  const { a, b, op, v } = mkExpr(lv);
  const hidden = lv >= 3 && rnd(3) === 0;
  const ans = hidden ? b : v;
  return [
    {
      header: "Düzgün cavabı seç",
      display: (
        <div className="flex h-28 items-center justify-center text-5xl font-black text-slate-800">
          {hidden ? `${a} ${op} ? = ${v}` : `${a} ${op} ${b} = ?`}
        </div>
      ),
      options: numOptions(ans, lv < 3 ? 3 : 5),
      correct: [String(ans)],
      cols: 4,
    },
  ];
};

export const muqayise: GenFactory = (lv) => () => {
  const l = mkExpr(lv);
  let c: number, d: number;
  const kind = rnd(3);
  const v = l.v;
  if (kind === 0) {
    c = rnd(v + 1);
    d = v - c;
  } else {
    const target = Math.max(0, v + between(1, 3) * (rnd(2) ? 1 : -1));
    c = rnd(target + 1);
    d = target - c;
  }
  const rv = c + d;
  const rel = v < rv ? "<" : v > rv ? ">" : "=";
  return [
    {
      header: "İşarəni seç",
      display: (
        <div className="flex h-28 items-center justify-center gap-4 text-4xl font-black text-slate-800">
          <span>{l.a} {l.op} {l.b}</span>
          <span className="rounded-lg bg-amber-100 px-3 text-amber-600">?</span>
          <span>{c} + {d}</span>
        </div>
      ),
      options: ["<", "=", ">"].map((s) => ({ id: s, node: txt(s, "text-3xl font-black") })),
      correct: [rel],
      cols: 3,
    },
  ];
};

export const rengCoxlugu: GenFactory = (lv) => () => {
  const k = lv < 3 ? 3 : 4;
  const cols = sample(COLORS.slice(0, 6), k);
  const base = 3 + lv * 2;
  const counts = new Set<number>();
  while (counts.size < k) counts.add(between(base - 2 > 1 ? base - 2 : 1, base + 4));
  const arr = shuffle([...counts]);
  const dots = shuffle(cols.flatMap((c, i) => Array.from({ length: arr[i] }, () => c.hex)));
  const best = cols[arr.indexOf(Math.max(...arr))];
  return [
    {
      header: "Hansı rəngdən daha çoxdur?",
      display: (
        <div className="flex min-h-28 flex-wrap items-center justify-center gap-1.5 p-2">
          {dots.map((h, i) => (
            <span key={i} className="inline-block h-7 w-7 rounded-full" style={{ background: h }} />
          ))}
        </div>
      ),
      options: cols.map((c) => ({ id: c.id, node: <span className="inline-block h-9 w-9 rounded-full" style={{ background: c.hex }} /> })),
      correct: [best.id],
      cols: k,
    },
  ];
};

export const kubSayi: GenFactory = (lv) => () => {
  const n = lv <= 2 ? 2 : 3;
  const h: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const top = lv + 1;
  for (let x = 0; x < n; x++)
    for (let y = 0; y < n; y++) {
      if (x === 0 && y === 0) h[x][y] = top;
      else {
        const m = Math.min(x > 0 ? h[x - 1][y] : 99, y > 0 ? h[x][y - 1] : 99);
        h[x][y] = Math.max(0, m - between(0, 2));
      }
    }
  const total = h.flat().reduce((s, v) => s + v, 0);
  return [
    {
      header: "Neçə kub var?",
      display: <div className="flex justify-center py-2"><IsoCubes heights={h} /></div>,
      options: numOptions(total, 3),
      correct: [String(total)],
      cols: 4,
    },
  ];
};

export const sertliIfadeler: GenFactory = (lv) => {
  const t = pick(SHAPE_TYPES.slice(0, 4));
  const tn: Record<string, string> = { circle: "dairə", square: "kvadrat", triangle: "üçbucaq", star: "ulduz" };
  const c = pick(COLORS.slice(0, 4));
  const mode = lv <= 2 ? 0 : lv <= 4 ? 1 : 2;
  const rule =
    mode === 0
      ? `Əgər fiqur ${tn[t]}dirsə → SOL, əks halda → SAĞ`
      : mode === 1
        ? `Əgər fiqur ${c.name.toLowerCase()} rəngdədirsə → SOL, əks halda → SAĞ`
        : `Əgər fiqur ${c.name.toLowerCase()} VƏ ${tn[t]}dirsə → SOL, əks halda → SAĞ`;
  return () => {
    const forceYes = rnd(2) === 0;
    let s = { t: pick(SHAPE_TYPES.slice(0, 4)), c: pick(COLORS.slice(0, 4)) };
    if (forceYes) s = { t: mode === 1 ? pick(SHAPE_TYPES.slice(0, 4)) : t, c: mode === 0 ? pick(COLORS.slice(0, 4)) : c };
    const cond = mode === 0 ? s.t === t : mode === 1 ? s.c.id === c.id : s.t === t && s.c.id === c.id;
    return [
      {
        header: <span className="text-base font-bold text-indigo-700">{rule}</span>,
        display: <div className="flex h-28 items-center justify-center"><Shape type={s.t} color={s.c.hex} size={84} /></div>,
        options: [
          { id: "sol", node: txt("⬅ Sol", "text-xl font-bold") },
          { id: "sag", node: txt("Sağ ➡", "text-xl font-bold") },
        ],
        correct: [cond ? "sol" : "sag"],
        cols: 2,
      },
    ];
  };
};

export const interaktivZeka: GenFactory = (lv) => () => {
  if (rnd(3) === 0) {
    // fiqur dövrü
    const period = lv <= 2 ? 2 : 3;
    const types = sample(SHAPE_TYPES, period);
    const cols = sample(COLORS.slice(0, 6), period);
    const seq = Array.from({ length: period * 2 + 1 }, (_, i) => ({ t: types[i % period], c: cols[(i * (lv >= 4 ? 1 : 0)) % period] ?? cols[0] }));
    const ans = { t: types[(period * 2) % period], c: cols[(period * 2 * (lv >= 4 ? 1 : 0)) % period] ?? cols[0] };
    seq.pop();
    const opts = [ans];
    let g = 0;
    while (opts.length < 4 && g++ < 50) {
      const v = { t: pick(SHAPE_TYPES), c: pick(cols) };
      if (!opts.some((o) => o.t === v.t && o.c.id === v.c.id)) opts.push(v);
    }
    const list = shuffle(opts);
    return [
      {
        header: "Növbəti fiqur hansıdır?",
        display: (
          <div className="flex min-h-24 items-center justify-center gap-2 py-2">
            {seq.map((s, i) => <Shape key={i} type={s.t} color={s.c.hex} size={40} />)}
            <span className="ml-1 text-3xl font-black text-amber-500">?</span>
          </div>
        ),
        options: list.map((o, i) => ({ id: String(i), node: <Shape type={o.t} color={o.c.hex} size={46} /> })),
        correct: [String(list.indexOf(ans))],
        cols: 4,
      },
    ];
  }
  const kind = lv <= 2 ? 0 : rnd(lv <= 3 ? 3 : 5);
  let seq: number[] = [];
  const len = 5;
  const start = between(1, 10);
  if (kind === 0) {
    const d = between(1, lv + 2);
    seq = Array.from({ length: len + 1 }, (_, i) => start + d * i);
  } else if (kind === 1) {
    const m = between(2, 3);
    seq = Array.from({ length: len + 1 }, (_, i) => Math.max(1, start % 4 + 1) * m ** i);
  } else if (kind === 2) {
    const a = between(1, 5);
    const b = between(1, 5);
    seq = [start];
    for (let i = 1; i <= len; i++) seq.push(seq[i - 1] + (i % 2 ? a : b));
  } else if (kind === 3) {
    seq = [start];
    for (let i = 1; i <= len; i++) seq.push(seq[i - 1] + i);
  } else {
    seq = Array.from({ length: len + 1 }, (_, i) => (i + 1) ** 2 + start);
  }
  const ans = seq[len];
  return [
    {
      header: "Növbəti ədəd hansıdır?",
      display: (
        <div className="flex min-h-24 flex-wrap items-center justify-center gap-2 py-2 text-3xl font-black text-slate-800">
          {seq.slice(0, len).map((n, i) => <span key={i} className="rounded-lg bg-slate-100 px-2">{n}</span>)}
          <span className="rounded-lg bg-amber-100 px-3 text-amber-600">?</span>
        </div>
      ),
      options: numOptions(ans, 6),
      correct: [String(ans)],
      cols: 4,
    },
  ];
};

/* ───────────────────────── VİZUAL ───────────────────────── */

export const ferqliSekliTap: GenFactory = (lv) => () => {
  const e = pick(["🐢", "🐘", "🚗", "✈️", "🐴", "🦆", "🚲", "🐱", "🦋", "🚀", "🐟", "🦒"]);
  const variants = [
    ["hue-rotate(150deg)", "hue-rotate(80deg)"],
    ["hue-rotate(90deg)", "hue-rotate(60deg) saturate(1.2)"],
    ["scaleX(-1)", "scaleX(-1)"],
    ["scaleY(-1)", "rotate(180deg)"],
    ["rotate(25deg)", "rotate(-25deg)"],
  ][lv - 1];
  const v = pick(variants);
  const isFilter = v.startsWith("hue");
  const n = [6, 8, 9, 12, 12][lv - 1];
  const t = rnd(n);
  return [
    {
      header: "Fərqli şəkli tap!",
      options: Array.from({ length: n }, (_, i) => ({
        id: String(i),
        node: (
          <span
            style={{
              fontSize: 40,
              lineHeight: 1,
              display: "inline-block",
              filter: i === t && isFilter ? v : undefined,
              transform: i === t && !isFilter ? v : undefined,
            }}
          >
            {e}
          </span>
        ),
      })),
      correct: [String(t)],
      cols: n <= 6 ? 3 : n === 8 ? 4 : lv >= 4 ? 4 : 3,
    },
  ];
};

export const kolgeniTap: GenFactory = (lv) => () => {
  const t = pick(ITEMS);
  const others = lv >= 3 ? sample(itemsOf(t.cat).filter((i) => i.e !== t.e), 3) : [];
  const more = sample(ITEMS.filter((i) => i.e !== t.e && !others.includes(i)), 3 - others.length);
  const opts = shuffle([t, ...others, ...more]);
  return [
    {
      header: "Bu şəklin kölgəsi hansıdır?",
      display: <div className="flex h-28 items-center justify-center">{emo(t.e, 84)}</div>,
      options: opts.map((o) => ({
        id: o.e,
        node: <span style={{ fontSize: 46, lineHeight: 1, filter: "brightness(0)" }}>{o.e}</span>,
      })),
      correct: [t.e],
      cols: 4,
    },
  ];
};

/* Naxış / poliomino alətləri */
type Cell = [number, number];
const keyOf = (cells: Cell[]) => normalize(cells).map((c) => c.join(",")).sort().join(";");
export function normalize(cells: Cell[]): Cell[] {
  const mr = Math.min(...cells.map((c) => c[0]));
  const mc = Math.min(...cells.map((c) => c[1]));
  return cells.map(([r, c]) => [r - mr, c - mc] as Cell);
}
const rot90 = (cells: Cell[]): Cell[] => normalize(cells.map(([r, c]) => [c, -r] as Cell));
const mirrorH = (cells: Cell[]): Cell[] => normalize(cells.map(([r, c]) => [r, -c] as Cell));
const dims = (cells: Cell[]) => ({
  rows: Math.max(...cells.map((c) => c[0])) + 1,
  cols: Math.max(...cells.map((c) => c[1])) + 1,
});
function randomPoly(k: number): Cell[] {
  const cells: Cell[] = [[0, 0]];
  const has = (r: number, c: number) => cells.some((x) => x[0] === r && x[1] === c);
  let guard = 0;
  while (cells.length < k && guard++ < 200) {
    const [r, c] = pick(cells);
    const [dr, dc] = pick([[0, 1], [1, 0], [0, -1], [-1, 0]]);
    if (!has(r + dr, c + dc)) cells.push([r + dr, c + dc]);
  }
  return normalize(cells);
}
function allRotations(cells: Cell[]): Cell[][] {
  const out: Cell[][] = [normalize(cells)];
  for (let i = 0; i < 3; i++) out.push(rot90(out[i]));
  return out;
}

export const aynalama: GenFactory = (lv) => () => {
  const g = lv <= 2 ? 3 : lv <= 4 ? 4 : 5;
  let cells: Cell[] = [];
  let mirror: Cell[] = [];
  const full = (cs: Cell[]) => cs.map(([r, c]) => [r, g - 1 - c] as Cell);
  const sk = (cs: Cell[]) => cs.map((c) => c.join(",")).sort().join(";");
  let guard = 0;
  do {
    cells = [];
    for (let r = 0; r < g; r++) for (let c = 0; c < g; c++) if (rnd(100) < 40) cells.push([r, c]);
    mirror = full(cells);
  } while ((cells.length < 3 || sk(cells) === sk(mirror)) && guard++ < 100);
  const flipV = (cs: Cell[]) => cs.map(([r, c]) => [g - 1 - r, c] as Cell);
  const transpose = (cs: Cell[]) => cs.map(([r, c]) => [c, r] as Cell);
  const rot180 = (cs: Cell[]) => cs.map(([r, c]) => [g - 1 - r, g - 1 - c] as Cell);
  const nudge = (cs: Cell[]) => {
    const m = cs.map((x) => [...x] as Cell);
    const i = rnd(m.length);
    const nr = rnd(g);
    const nc = rnd(g);
    if (!m.some((x) => x[0] === nr && x[1] === nc)) m[i] = [nr, nc];
    else m.splice(i, 1);
    return m;
  };
  const cand = [cells, flipV(cells), transpose(cells), rot180(cells), nudge(mirror), nudge(mirror), flipV(mirror)];
  const keys = new Set([sk(mirror)]);
  const wrong: Cell[][] = [];
  for (const c of cand) {
    if (!keys.has(sk(c)) && wrong.length < 3) {
      keys.add(sk(c));
      wrong.push(c);
    }
  }
  while (wrong.length < 3) {
    const c = nudge(mirror);
    if (!keys.has(sk(c))) { keys.add(sk(c)); wrong.push(c); }
  }
  const opts = shuffle([mirror, ...wrong]);
  const cs = g === 5 ? 18 : 22;
  return [
    {
      header: "Güzgüdəki (üfüqi) əksini tap",
      display: (
        <div className="flex items-center justify-center gap-4 py-2">
          <Cells cells={cells} rows={g} cols={g} size={cs + 4} />
          <div className="h-24 w-1 rounded bg-sky-300" />
        </div>
      ),
      options: opts.map((o, i) => ({ id: String(i), node: <Cells cells={o} rows={g} cols={g} size={cs} color="#10b981" /> })),
      correct: [String(opts.indexOf(mirror))],
      cols: 4,
    },
  ];
};

export const cevirTap: GenFactory = (lv) => () => {
  const k = 4 + Math.min(lv, 3);
  let poly: Cell[] = [];
  let guard = 0;
  do {
    poly = randomPoly(k);
    guard++;
  } while (allRotations(poly).some((r) => keyOf(r) === keyOf(mirrorH(poly))) && guard < 100);
  const rots = allRotations(poly);
  const correct = rots[1 + rnd(3)];
  const mir = allRotations(mirrorH(poly));
  const wrongs = sample(mir, 3);
  const opts = shuffle([correct, ...wrongs]);
  const dim = Math.max(...opts.map((o) => Math.max(dims(o).rows, dims(o).cols)), dims(poly).rows, dims(poly).cols);
  return [
    {
      header: "Fiqurun fırlanmış halını tap (güzgü əksi yox!)",
      display: <div className="flex justify-center py-2"><Cells cells={poly} rows={dim} cols={dim} size={24} color="#6366f1" bg="transparent" /></div>,
      options: opts.map((o, i) => ({ id: String(i), node: <Cells cells={o} rows={dim} cols={dim} size={18} color="#10b981" bg="transparent" /> })),
      correct: [String(opts.indexOf(correct))],
      cols: 2,
    },
  ];
};

export const sagElSolEl: GenFactory = (lv) => () => {
  const hand = rnd(2) ? "sag" : "sol";
  const palm = lv === 1 ? true : rnd(2) === 0;
  const rotate = lv === 1 ? 0 : lv === 2 ? between(-40, 40) : lv === 3 ? between(-100, 100) : between(0, 359);
  return [
    {
      header: "Bu hansı əldir?",
      display: <div className="flex h-40 items-center justify-center"><HandSvg hand={hand as "sag" | "sol"} palm={palm} rotate={rotate} /></div>,
      options: [
        { id: "sol", node: txt("🤚 Sol əl", "text-xl font-bold") },
        { id: "sag", node: txt("Sağ əl 🤚", "text-xl font-bold") },
      ],
      correct: [hand],
      cols: 2,
    },
  ];
};

export const murekkebFiqurlar: GenFactory = (lv) => () => {
  const k = lv <= 2 ? 3 : lv <= 4 ? 4 : 5;
  const g = lv <= 3 ? 4 : 5;
  const target = randomPoly(k);
  const contains = (cells: Cell[]) => {
    const set = new Set(cells.map((c) => c.join(",")));
    for (let dr = -4; dr <= g; dr++)
      for (let dc = -4; dc <= g; dc++)
        if (target.every(([r, c]) => set.has(`${r + dr},${c + dc}`))) return true;
    return false;
  };
  const count = k + 4 + (lv > 3 ? 1 : 0);
  const fits = (cells: Cell[]) => cells.every(([r, c]) => r >= 0 && c >= 0 && r < g && c < g);
  const build = (): Cell[] => {
    let tries = 0;
    while (tries++ < 100) {
      const d = dims(target);
      if (d.rows > g || d.cols > g) return [];
      const or = rnd(g - d.rows + 1);
      const oc = rnd(g - d.cols + 1);
      const set = new Map<string, Cell>();
      target.forEach(([r, c]) => set.set(`${r + or},${c + oc}`, [r + or, c + oc]));
      while (set.size < count) {
        const c: Cell = [rnd(g), rnd(g)];
        set.set(c.join(","), c);
      }
      const cells = [...set.values()];
      if (fits(cells)) return cells;
    }
    return [];
  };
  const randomNo = (): Cell[] => {
    let tries = 0;
    while (tries++ < 300) {
      const set = new Map<string, Cell>();
      while (set.size < count) {
        const c: Cell = [rnd(g), rnd(g)];
        set.set(c.join(","), c);
      }
      const cells = [...set.values()];
      if (!contains(cells)) return cells;
    }
    return [[0, 0]];
  };
  const good = build();
  const opts = shuffle([good, randomNo(), randomNo(), randomNo()]);
  const td = dims(target);
  return [
    {
      header: "Nümunə hansı fiqurun içindədir?",
      display: <div className="flex justify-center py-2"><Cells cells={target} rows={td.rows} cols={td.cols} size={24} color="#f59e0b" bg="transparent" /></div>,
      options: opts.map((o, i) => ({ id: String(i), node: <Cells cells={o} rows={g} cols={g} size={g === 5 ? 18 : 22} color="#6366f1" /> })),
      correct: [String(opts.indexOf(good))],
      cols: 2,
    },
  ];
};

export const eksikHisse: GenFactory = (lv) => () => {
  const S = sample(SHAPE_TYPES, 3);
  const C = sample(COLORS.slice(0, 6), 3);
  const f = (i: number, j: number) => {
    switch (lv) {
      case 1: return { t: S[(i + j) % 3], c: C[0] };
      case 2: return { t: S[j], c: C[i] };
      case 3: return { t: S[(i + j) % 3], c: C[i] };
      case 4: return { t: S[(2 * i + j) % 3], c: C[(i + j) % 3] };
      default: return { t: S[(2 * i + j) % 3], c: C[(i + 2 * j) % 3] };
    }
  };
  const ans = f(2, 2);
  const opts = [ans];
  let g = 0;
  while (opts.length < 4 && g++ < 80) {
    const v = rnd(2) ? { t: pick(S), c: ans.c } : { t: ans.t, c: pick(C) };
    const w = rnd(4) === 0 ? { t: pick(S), c: pick(C) } : v;
    if (!opts.some((o) => o.t === w.t && o.c.id === w.c.id)) opts.push(w);
  }
  const list = shuffle(opts);
  const cells = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const hidden = i === 2 && j === 2;
      const s = f(i, j);
      cells.push(
        <div key={`${i}${j}`} className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-100">
          {hidden ? <span className="text-3xl font-black text-amber-500">?</span> : <Shape type={s.t} color={s.c.hex} size={42} />}
        </div>,
      );
    }
  return [
    {
      header: "Əskik hissəni tap",
      display: <div className="mx-auto grid w-fit grid-cols-3 gap-1.5 py-2">{cells}</div>,
      options: list.map((o, i) => ({ id: String(i), node: <Shape type={o.t} color={o.c.hex} size={44} /> })),
      correct: [String(list.indexOf(ans))],
      cols: 4,
    },
  ];
};

/* ───────────────────────── SÖZLÜ ───────────────────────── */

export const adlandirma: GenFactory = (lv) => () => {
  const t = pick(ITEMS);
  const same = lv >= 3 ? sample(itemsOf(t.cat).filter((i) => i.e !== t.e), 3) : [];
  const rest = sample(ITEMS.filter((i) => i.e !== t.e && !same.includes(i)), 3 - same.length);
  return [
    {
      header: "Bu şəklin adı nədir?",
      display: <div className="flex h-28 items-center justify-center">{emo(t.e, 84)}</div>,
      options: textOptions(t.w, [...same, ...rest].map((x) => x.w)),
      correct: [t.w],
      cols: 2,
    },
  ];
};

const ANTONYMS: [string, string][] = [
  ["böyük", "kiçik"], ["uzun", "qısa"], ["isti", "soyuq"], ["gec", "tez"], ["yaxşı", "pis"], ["ağ", "qara"],
  ["yuxarı", "aşağı"], ["açıq", "qapalı"], ["sevinc", "kədər"], ["ağır", "yüngül"], ["geniş", "dar"], ["qalın", "nazik"],
  ["şirin", "acı"], ["təmiz", "çirkli"], ["yeni", "köhnə"], ["dolu", "boş"], ["güclü", "zəif"], ["sürətli", "yavaş"],
  ["zəngin", "kasıb"], ["gündüz", "gecə"], ["doğru", "yanlış"], ["işıq", "qaranlıq"], ["bahalı", "ucuz"], ["almaq", "vermək"],
  ["gənc", "yaşlı"], ["uzaq", "yaxın"], ["başlamaq", "bitirmək"], ["gülmək", "ağlamaq"],
];
const SYNONYMS: [string, string][] = [
  ["gözəl", "qəşəng"], ["böyük", "iri"], ["kiçik", "xırda"], ["cəsur", "igid"], ["ağıllı", "zəki"], ["dost", "yoldaş"],
  ["kədər", "qəm"], ["çalışqan", "zəhmətkeş"], ["tənbəl", "ərinçək"], ["sürətli", "cəld"], ["qorxaq", "ürkək"], ["sevinc", "şadlıq"],
  ["təmiz", "pak"], ["ev", "yurd"], ["yol", "cığır"],
];

export const eyniZidd: GenFactory = () => () => {
  const anto = rnd(2) === 0;
  const list = anto ? ANTONYMS : SYNONYMS;
  const [a, b] = pick(list);
  const wrongPool = list.flatMap((p) => p).filter((w) => w !== a && w !== b);
  return [
    {
      header: anto ? "Əks mənalı sözü seç" : "Eyni mənalı sözü seç",
      display: <div className="flex h-24 items-center justify-center text-5xl font-black text-pink-600">{a}</div>,
      options: textOptions(b, sample(wrongPool, 3)),
      correct: [b],
      cols: 2,
    },
  ];
};

export const sozuTamamla: GenFactory = (lv) => () => {
  const pool = WORDS.filter((w) => (lv <= 2 ? w.length <= 5 : lv <= 4 ? w.length >= 5 : w.length >= 6));
  const w = pick(pool.length ? pool : WORDS);
  const i = rnd(w.length);
  const letter = w[i];
  const shownWord = w
    .split("")
    .map((ch, k) => (k === i ? "_" : ch))
    .join(" ");
  const wrongs = sample(AZ_LOWER.filter((l) => l !== letter), 3);
  const opts = shuffle([letter, ...wrongs]);
  return [
    {
      header: "Çatışmayan hərfi tap",
      display: <div className="flex h-24 items-center justify-center text-5xl font-black tracking-[0.15em] text-slate-800">{shownWord}</div>,
      options: opts.map((l) => ({ id: l, node: txt(l, "text-2xl font-extrabold") })),
      correct: [letter],
      cols: 4,
    },
  ];
};

export const gizliSoz: GenFactory = (lv) => () => {
  const pool = WORDS.filter((w) => w.length <= 3 + lv + 1);
  const w = pick(pool);
  const noise = (n: number) => Array.from({ length: n }, () => pick(AZ_LOWER)).join("");
  const line = `${noise(between(1, 2 + lv))}${w}${noise(between(1, 2 + lv))}`;
  const others = sample(WORDS.filter((x) => x !== w && !line.includes(x)), 3);
  return [
    {
      header: "Hərflərin içində gizlənmiş sözü tap",
      display: <div className="flex h-24 items-center justify-center text-4xl font-black tracking-[0.25em] text-slate-700">{line.toUpperCase()}</div>,
      options: textOptions(w, others),
      correct: [w],
      cols: 2,
    },
  ];
};

const RELATED: Record<string, string> = { meyvə: "tərəvəz", tərəvəz: "meyvə", heyvan: "quş", quş: "heyvan", nəqliyyat: "əşya", geyim: "əşya", "musiqi aləti": "əşya", təbiət: "əşya" };

export const tesnifat: GenFactory = (lv) => () => {
  const cat = pick(CATS);
  const three = sample(itemsOf(cat), 3);
  const oCat = lv >= 4 && itemsOf(RELATED[cat]).length ? RELATED[cat] : pick(CATS.filter((c) => c !== cat));
  const odd = pick(itemsOf(oCat));
  const opts = shuffle([...three, odd]);
  return [
    {
      header: "Hansı artıqdır?",
      options: opts.map((o) => ({
        id: o.e,
        node: (
          <div className="flex flex-col items-center gap-1">
            {emo(o.e, 40)}
            <span className="text-sm font-bold text-slate-600">{o.w}</span>
          </div>
        ),
      })),
      correct: [odd.e],
      cols: 4,
    },
  ];
};

const ANALOGIES: [string, string, string, string][] = [
  ["Quş", "uçur", "Balıq", "üzür"], ["Göz", "görür", "Qulaq", "eşidir"], ["Gündüz", "gecə", "İsti", "soyuq"],
  ["Qələm", "yazmaq", "Qayçı", "kəsmək"], ["Çörək", "yemək", "Su", "içmək"], ["Pişik", "miyovlayır", "İt", "hürür"],
  ["Əl", "əlcək", "Ayaq", "corab"], ["Quş", "yuva", "Arı", "pətək"], ["Həkim", "xəstəxana", "Müəllim", "məktəb"],
  ["Yay", "isti", "Qış", "soyuq"], ["Kitab", "oxumaq", "Mahnı", "dinləmək"], ["Gül", "bağ", "Balıq", "dəniz"],
  ["Böyük", "kiçik", "Uzun", "qısa"], ["Ağ", "qara", "Gündüz", "gecə"], ["Diş", "fırça", "Saç", "daraq"],
];

export const elaqeniTap: GenFactory = () => () => {
  const [a, b, c, d] = pick(ANALOGIES);
  const wrongs = sample([...new Set(ANALOGIES.map((x) => x[3]))].filter((w) => w !== d && w !== b), 3);
  return [
    {
      header: "Əlaqəni tamamla",
      display: (
        <div className="flex min-h-24 flex-wrap items-center justify-center gap-2 py-2 text-2xl font-black text-slate-800">
          <span className="text-pink-600">{a}</span> : <span>{b}</span> <span className="px-2 text-slate-400">=</span>
          <span className="text-pink-600">{c}</span> : <span className="rounded-lg bg-amber-100 px-3 text-amber-600">?</span>
        </div>
      ),
      options: textOptions(d, wrongs),
      correct: [d],
      cols: 2,
    },
  ];
};

export const vizualTesvir: GenFactory = (lv) => () => {
  const cat = pick(CATS);
  const good = pick(itemsOf(cat));
  const bad = sample(
    ITEMS.filter((i) => i.cat !== cat && (lv < 4 || i.cat === RELATED[cat])),
    3,
  );
  const more = bad.length < 3 ? sample(ITEMS.filter((i) => i.cat !== cat && !bad.includes(i)), 3 - bad.length) : [];
  const opts = shuffle([good, ...bad, ...more]);
  return [
    {
      header: <span>Hansı şəkil «<b className="text-pink-600">{cat}</b>» qrupuna aiddir?</span>,
      options: opts.map((o) => ({ id: o.e, node: emo(o.e, 44) })),
      correct: [good.e],
      cols: 4,
    },
  ];
};

export const tapGorek: GenFactory = (lv) => () => {
  const n = 6 + lv * 3;
  const items = sample(ITEMS, n);
  const t = rnd(n);
  return [
    {
      header: <span>«<b className="text-pink-600">{items[t].w}</b>» hansıdır?</span>,
      options: items.map((it, i) => ({ id: String(i), node: emo(it.e, 34) })),
      correct: [String(t)],
      cols: Math.min(6, Math.ceil(n / 2)),
      optClass: "p-1.5 min-w-0",
    },
  ];
};
