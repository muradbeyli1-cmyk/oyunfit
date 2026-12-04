import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { gameResults, norms } from "@/db/schema";
import { CATEGORIES, GAME_MAP, startLevel } from "@/lib/catalog";
import { SKILLS, defaultNorm, percentile, zScore, levelLabel } from "@/lib/norms";

export const RECENT_N = 10;

export function calcRawScore(correct: number, wrong: number, total: number) {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((100 * (correct - 0.35 * wrong)) / total)));
}

export function calcScore(rawScore: number, level: number) {
  return Math.max(0, Math.min(100, Math.round(rawScore * (0.75 + 0.05 * level))));
}

export function starsOf(rawScore: number) {
  return rawScore >= 85 ? 3 : rawScore >= 60 ? 2 : rawScore >= 30 ? 1 : 0;
}

export function nextLevel(level: number, rawScore: number) {
  if (rawScore >= 85) return Math.min(5, level + 1);
  if (rawScore < 40) return Math.max(1, level - 1);
  return level;
}

export async function getGameLevel(profileId: number, gameId: string, age: number) {
  const rows = await db
    .select()
    .from(gameResults)
    .where(and(eq(gameResults.profileId, profileId), eq(gameResults.gameId, gameId)))
    .orderBy(desc(gameResults.playedAt), desc(gameResults.id))
    .limit(1);
  if (!rows[0]) return startLevel(age);
  return nextLevel(rows[0].level, rows[0].rawScore);
}

export async function getProfileResults(profileId: number) {
  return db
    .select()
    .from(gameResults)
    .where(eq(gameResults.profileId, profileId))
    .orderBy(desc(gameResults.playedAt), desc(gameResults.id));
}

export type ResultRow = Awaited<ReturnType<typeof getProfileResults>>[number];

/** Bacarıq balları: hər kateqoriya üzrə son N nəticənin orta balı */
export function skillScores(results: ResultRow[]) {
  const out: Record<string, { value: number | null; count: number }> = {};
  for (const c of CATEGORIES) {
    const list = results.filter((r) => r.category === c.id).slice(0, RECENT_N);
    out[c.id] = {
      value: list.length ? Math.round((list.reduce((s, r) => s + r.score, 0) / list.length) * 10) / 10 : null,
      count: results.filter((r) => r.category === c.id).length,
    };
  }
  return out;
}

export async function getNormMap(age: number, gender: string) {
  const rows = await db
    .select()
    .from(norms)
    .where(and(eq(norms.age, age), eq(norms.gender, gender), inArray(norms.skill, [...SKILLS])));
  const map: Record<string, { mean: number; sd: number }> = {};
  for (const s of SKILLS) {
    const r = rows.find((x) => x.skill === s);
    map[s] = r ? { mean: r.mean, sd: r.sd } : defaultNorm(age, gender, s);
  }
  return map;
}

export function compareWithNorms(
  scores: ReturnType<typeof skillScores>,
  normMap: Record<string, { mean: number; sd: number }>,
) {
  return CATEGORIES.map((c) => {
    const v = scores[c.id].value;
    const n = normMap[c.id];
    if (v === null) return { ...c, value: null as number | null, mean: n.mean, sd: n.sd, z: null as number | null, pct: null as number | null, label: "Məlumat yoxdur", labelColor: "#94a3b8", count: 0 };
    const z = zScore(v, n.mean, n.sd);
    const l = levelLabel(z);
    return { ...c, value: v, mean: n.mean, sd: n.sd, z, pct: percentile(v, n.mean, n.sd), label: l.label, labelColor: l.color, count: scores[c.id].count };
  });
}

export function gameName(id: string) {
  return GAME_MAP[id]?.name ?? id;
}

/** Gündəlik plan: profil və tarixə görə sabit 10 oyun */
export function dailyPlan(profileId: number, dateKey: string) {
  const ids = Object.keys(GAME_MAP);
  let seed = 0;
  const str = `${profileId}-${dateKey}`;
  for (let i = 0; i < str.length; i++) seed = (seed * 31 + str.charCodeAt(i)) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const picked: string[] = [];
  // hər kateqoriyadan 2 oyun
  for (const c of CATEGORIES) {
    const pool = ids.filter((id) => GAME_MAP[id].cat === c.id && !picked.includes(id));
    for (let k = 0; k < 2 && pool.length; k++) {
      const i = Math.floor(rand() * pool.length);
      picked.push(pool.splice(i, 1)[0]);
    }
  }
  // qarışdır
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked;
}

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
