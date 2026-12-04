import { requireProfile } from "@/lib/guard";
import { CATEGORIES, gamesByCategory } from "@/lib/catalog";
import { GameCard } from "@/components/site";
import { getProfileResults, nextLevel } from "@/lib/stats";
import { startLevel } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function GamesPage() {
  const { profile, age } = await requireProfile();
  const results = await getProfileResults(profile.id);
  const last = new Map<string, (typeof results)[number]>();
  const best = new Map<string, number>();
  for (const r of results) {
    if (!last.has(r.gameId)) last.set(r.gameId, r);
    best.set(r.gameId, Math.max(best.get(r.gameId) ?? 0, r.score));
  }
  return (
    <div>
      <h1 className="mb-1 text-3xl font-black">🎮 Oyunlar</h1>
      <p className="mb-6 text-slate-500">İstədiyin oyunu seç. Səviyyə nəticələrinə görə avtomatik dəyişir.</p>
      {CATEGORIES.map((c) => (
        <section key={c.id} className="mb-10">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl text-xl text-white" style={{ background: c.color }}>{c.icon}</span>
            <div>
              <h2 className="text-xl font-black">{c.name}</h2>
              <p className="text-xs text-slate-500">{c.desc}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {gamesByCategory(c.id).map((g) => {
              const l = last.get(g.id);
              const lvl = l ? nextLevel(l.level, l.rawScore) : startLevel(age);
              return (
                <GameCard
                  key={g.id}
                  game={g}
                  href={`/panel/oyun/${g.id}`}
                  badge={`Səv. ${lvl}`}
                  done={!!l}
                  sub={l ? `Ən yaxşı: ${best.get(g.id)} · Son: ${l.score}` : "Hələ oynanmayıb"}
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
