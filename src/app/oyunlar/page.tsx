import { getCurrentUser } from "@/lib/auth";
import { CATEGORIES, GAMES, gamesByCategory } from "@/lib/catalog";
import { GameCard, SiteFooter, SiteHeader } from "@/components/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bütün oyunlar — Oyunfit" };

export default async function GamesPublic() {
  const user = await getCurrentUser();
  return (
    <div>
      <SiteHeader loggedIn={!!user} />
      <section className="bg-gradient-to-br from-indigo-600 to-fuchsia-600 py-14 text-center text-white">
        <h1 className="text-4xl font-black">Ən yaxşı zəka oyunları</h1>
        <p className="mt-2 text-indigo-100">{GAMES.length} oyunu oyna, bacarıqlarını inkişaf etdir. Oynamaq üçün hesaba daxil ol.</p>
      </section>
      <div className="mx-auto max-w-6xl px-4 py-10">
        {CATEGORIES.map((c) => (
          <section key={c.id} className="mb-12">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl text-2xl text-white" style={{ background: c.color }}>{c.icon}</span>
              <div>
                <h2 className="text-2xl font-black">{c.name} oyunları</h2>
                <p className="text-sm text-slate-500">{c.desc}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {gamesByCategory(c.id).map((g) => (
                <GameCard key={g.id} game={g} href={user ? `/panel/oyun/${g.id}` : "/giris"} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <SiteFooter />
    </div>
  );
}
