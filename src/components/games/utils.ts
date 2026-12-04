export type Stats = { correct: number; wrong: number; total: number };
export type EngineProps = {
  level: number;
  onStats: (s: Stats) => void;
  onDone: () => void;
};

export const rnd = (n: number) => Math.floor(Math.random() * n);
export const between = (a: number, b: number) => a + rnd(b - a + 1);
export const pick = <T,>(arr: readonly T[]): T => arr[rnd(arr.length)];
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const sample = <T,>(arr: readonly T[], n: number): T[] => shuffle(arr).slice(0, n);
export const uid = () => Math.random().toString(36).slice(2, 9);
export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const COLORS = [
  { id: "red", name: "Qırmızı", hex: "#ef4444" },
  { id: "blue", name: "Mavi", hex: "#3b82f6" },
  { id: "green", name: "Yaşıl", hex: "#22c55e" },
  { id: "yellow", name: "Sarı", hex: "#eab308" },
  { id: "purple", name: "Bənövşəyi", hex: "#a855f7" },
  { id: "orange", name: "Narıncı", hex: "#f97316" },
  { id: "pink", name: "Çəhrayı", hex: "#ec4899" },
  { id: "brown", name: "Qəhvəyi", hex: "#92400e" },
];

export const SHAPE_TYPES = ["circle", "square", "triangle", "star", "diamond", "hexagon"] as const;
export type ShapeType = (typeof SHAPE_TYPES)[number];

export type Item = { e: string; w: string; cat: string };
export const ITEMS: Item[] = [
  { e: "🍎", w: "alma", cat: "meyvə" },
  { e: "🍌", w: "banan", cat: "meyvə" },
  { e: "🍇", w: "üzüm", cat: "meyvə" },
  { e: "🍉", w: "qarpız", cat: "meyvə" },
  { e: "🍓", w: "çiyələk", cat: "meyvə" },
  { e: "🍑", w: "şaftalı", cat: "meyvə" },
  { e: "🍊", w: "portağal", cat: "meyvə" },
  { e: "🍋", w: "limon", cat: "meyvə" },
  { e: "🍐", w: "armud", cat: "meyvə" },
  { e: "🍒", w: "gilas", cat: "meyvə" },
  { e: "🥕", w: "yerkökü", cat: "tərəvəz" },
  { e: "🌽", w: "qarğıdalı", cat: "tərəvəz" },
  { e: "🍅", w: "pomidor", cat: "tərəvəz" },
  { e: "🥒", w: "xiyar", cat: "tərəvəz" },
  { e: "🍆", w: "badımcan", cat: "tərəvəz" },
  { e: "🥔", w: "kartof", cat: "tərəvəz" },
  { e: "🐱", w: "pişik", cat: "heyvan" },
  { e: "🐶", w: "it", cat: "heyvan" },
  { e: "🐰", w: "dovşan", cat: "heyvan" },
  { e: "🐻", w: "ayı", cat: "heyvan" },
  { e: "🐘", w: "fil", cat: "heyvan" },
  { e: "🦁", w: "aslan", cat: "heyvan" },
  { e: "🐯", w: "pələng", cat: "heyvan" },
  { e: "🐵", w: "meymun", cat: "heyvan" },
  { e: "🐴", w: "at", cat: "heyvan" },
  { e: "🐄", w: "inək", cat: "heyvan" },
  { e: "🐑", w: "qoyun", cat: "heyvan" },
  { e: "🐢", w: "tısbağa", cat: "heyvan" },
  { e: "🦋", w: "kəpənək", cat: "həşərat" },
  { e: "🐝", w: "arı", cat: "həşərat" },
  { e: "🐞", w: "parabolka", cat: "həşərat" },
  { e: "🐜", w: "qarışqa", cat: "həşərat" },
  { e: "🐦", w: "quş", cat: "quş" },
  { e: "🦆", w: "ördək", cat: "quş" },
  { e: "🐓", w: "xoruz", cat: "quş" },
  { e: "🦉", w: "bayquş", cat: "quş" },
  { e: "🦅", w: "qartal", cat: "quş" },
  { e: "🐟", w: "balıq", cat: "dəniz" },
  { e: "🐙", w: "səkkizayaq", cat: "dəniz" },
  { e: "🦀", w: "xərçəng", cat: "dəniz" },
  { e: "🐬", w: "delfin", cat: "dəniz" },
  { e: "🚗", w: "maşın", cat: "nəqliyyat" },
  { e: "🚌", w: "avtobus", cat: "nəqliyyat" },
  { e: "🚲", w: "velosiped", cat: "nəqliyyat" },
  { e: "✈️", w: "təyyarə", cat: "nəqliyyat" },
  { e: "🚂", w: "qatar", cat: "nəqliyyat" },
  { e: "🚀", w: "raket", cat: "nəqliyyat" },
  { e: "🚁", w: "helikopter", cat: "nəqliyyat" },
  { e: "👟", w: "ayaqqabı", cat: "geyim" },
  { e: "🧢", w: "kepka", cat: "geyim" },
  { e: "👕", w: "köynək", cat: "geyim" },
  { e: "🧤", w: "əlcək", cat: "geyim" },
  { e: "🧦", w: "corab", cat: "geyim" },
  { e: "👗", w: "paltar", cat: "geyim" },
  { e: "🎸", w: "gitara", cat: "musiqi aləti" },
  { e: "🥁", w: "nağara", cat: "musiqi aləti" },
  { e: "🎹", w: "piano", cat: "musiqi aləti" },
  { e: "🎺", w: "truba", cat: "musiqi aləti" },
  { e: "🎻", w: "skripka", cat: "musiqi aləti" },
  { e: "🏠", w: "ev", cat: "əşya" },
  { e: "🌳", w: "ağac", cat: "təbiət" },
  { e: "🌞", w: "günəş", cat: "təbiət" },
  { e: "⭐", w: "ulduz", cat: "təbiət" },
  { e: "🌙", w: "ay", cat: "təbiət" },
  { e: "☂️", w: "çətir", cat: "əşya" },
  { e: "⚽", w: "top", cat: "əşya" },
  { e: "📖", w: "kitab", cat: "əşya" },
  { e: "✏️", w: "qələm", cat: "əşya" },
  { e: "🔑", w: "açar", cat: "əşya" },
  { e: "🎈", w: "şar", cat: "əşya" },
  { e: "🎁", w: "hədiyyə", cat: "əşya" },
  { e: "⏰", w: "saat", cat: "əşya" },
  { e: "🔔", w: "zəng", cat: "əşya" },
  { e: "🪑", w: "stul", cat: "əşya" },
  { e: "🛏️", w: "çarpayı", cat: "əşya" },
];

export const CATS = ["meyvə", "tərəvəz", "heyvan", "quş", "nəqliyyat", "geyim", "musiqi aləti", "təbiət"];
export const itemsOf = (cat: string) => ITEMS.filter((i) => i.cat === cat);

export const AZ_LETTERS = "ABCÇDEƏFGĞHXIİJKQLMNOÖPRSŞTUÜVYZ".split("");
