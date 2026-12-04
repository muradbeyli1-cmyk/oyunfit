import { NextRequest } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { profiles, gameResults } from "@/db/schema";
import { getCurrentUser, getActiveProfile, ageOf } from "@/lib/auth";
import { GAME_MAP } from "@/lib/catalog";
import { calcRawScore, calcScore, starsOf, nextLevel } from "@/lib/stats";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Giriş tələb olunur" }, { status: 401 });
  const { active } = await getActiveProfile(user.id);
  if (!active) return Response.json({ error: "Profil yoxdur" }, { status: 400 });

  const b = await req.json().catch(() => ({}));
  const game = GAME_MAP[String(b.gameId)];
  if (!game) return Response.json({ error: "Oyun tapılmadı" }, { status: 404 });

  const total = Math.max(1, Math.min(200, Math.round(Number(b.total) || 1)));
  const correct = Math.max(0, Math.min(total, Math.round(Number(b.correct) || 0)));
  const wrong = Math.max(0, Math.min(200, Math.round(Number(b.wrong) || 0)));
  const level = Math.max(1, Math.min(5, Math.round(Number(b.level) || 1)));
  const durationSec = Math.max(0, Math.min(3600, Math.round(Number(b.durationSec) || 0)));

  const rawScore = calcRawScore(correct, wrong, total);
  const score = calcScore(rawScore, level);
  const stars = starsOf(rawScore);
  const coins = Math.round(score / 10) + (stars === 3 ? 3 : stars === 2 ? 1 : 0);

  await db.insert(gameResults).values({
    profileId: active.id,
    gameId: game.id,
    category: game.cat,
    level,
    score,
    rawScore,
    correct,
    wrong,
    total,
    durationSec,
  });
  await db
    .update(profiles)
    .set({ coins: sql`${profiles.coins} + ${coins}` })
    .where(and(eq(profiles.id, active.id), eq(profiles.userId, user.id)));

  return Response.json({
    ok: true,
    score,
    rawScore,
    stars,
    coins,
    nextLevel: nextLevel(level, rawScore),
    age: ageOf(active.birthYear),
  });
}
