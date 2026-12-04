import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/guard";
import { GAME_MAP } from "@/lib/catalog";
import { dailyPlan, getGameLevel, getProfileResults, todayKey } from "@/lib/stats";
import GameShell from "@/components/games/GameShell";

export const dynamic = "force-dynamic";

export default async function PlayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!GAME_MAP[id]) notFound();
  const { profile, age } = await requireProfile();
  const level = await getGameLevel(profile.id, id, age);
  const results = await getProfileResults(profile.id);
  const today = todayKey();
  const done = new Set(results.filter((r) => todayKey(r.playedAt) === today).map((r) => r.gameId));
  done.add(id);
  const next = dailyPlan(profile.id, today).find((g) => !done.has(g));
  return <GameShell key={id} gameId={id} level={level} profileName={profile.name} nextHref={next ? `/panel/oyun/${next}` : null} />;
}
