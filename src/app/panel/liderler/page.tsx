import Link from "next/link";
import { desc, eq, gt, sql } from "drizzle-orm";
import { db } from "@/db";
import { gameResults, profiles } from "@/db/schema";
import { requireProfile } from "@/lib/guard";
import { genderName } from "@/lib/norms";

export const dynamic = "force-dynamic";

export default async function LeadersPage({ searchParams }: { searchParams: Promise<{ qrup?: string }> }) {
  const sp = await searchParams;
  const { profile, age } = await requireProfile();
  const qrup = sp.qrup === "yas" || sp.qrup === "cins" ? sp.qrup : "hamisi";
  const since = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const total = sql<number>`coalesce(sum(${gameResults.score}), 0)`;
  const rows = await db
    .select({
      id: profiles.id,
      name: profiles.name,
      avatar: profiles.avatar,
      gender: profiles.gender,
      birthYear: profiles.birthYear,
      total: total.mapWith(Number),
      games: sql<number>`count(${gameResults.id})`.mapWith(Number),
    })
    .from(profiles)
    .innerJoin(gameResults, eq(gameResults.profileId, profiles.id))
    .where(gt(gameResults.playedAt, since))
    .groupBy(profiles.id)
    .orderBy(desc(total))
    .limit(300);
  const year = new Date().getFullYear();
  const filtered = rows
    .filter((r) => (qrup === "yas" ? year - r.birthYear === year - profile.birthYear : qrup === "cins" ? r.gender === profile.gender : true))
    .slice(0, 20);
  const myRank = filtered.findIndex((r) => r.id === profile.id);
  const medals = ["🥇", "🥈", "🥉"];
  return (
    <div>
      <h1 className="mb-1 text-3xl font-black">🏆 Liderlər cədvəli</h1>
      <p className="mb-5 text-slate-500">Son 7 gündə qazanılan ümumi xal üzrə sıralama.</p>
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          ["hamisi", "Hamısı"],
          ["yas", `${age} yaşlılar`],
          ["cins", `${genderName(profile.gender)}lar`],
        ].map(([k, l]) => (
          <Link key={k} href={`/panel/liderler?qrup=${k}`} className={`rounded-xl px-5 py-2 font-bold ${qrup === k ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:bg-indigo-50"}`}>
            {l}
          </Link>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-sm">Bu həftə hələ nəticə yoxdur. İlk lider siz ola bilərsiniz! 🚀</div>
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
          {filtered.map((r, i) => (
            <div key={r.id} className={`flex items-center gap-4 border-b border-slate-50 px-5 py-3 ${r.id === profile.id ? "bg-indigo-50" : ""}`}>
              <div className="w-10 text-center text-2xl font-black text-slate-400">{medals[i] ?? i + 1}</div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-3xl">{r.avatar}</div>
              <div className="flex-1">
                <div className="font-extrabold">{r.name} {r.id === profile.id && <span className="ml-1 rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] text-white">sən</span>}</div>
                <div className="text-xs text-slate-500">{year - r.birthYear} yaş · {genderName(r.gender)} · {r.games} oyun</div>
              </div>
              <div className="text-xl font-black text-indigo-600">{r.total} xal</div>
            </div>
          ))}
        </div>
      )}
      {myRank >= 0 && <p className="mt-3 text-sm font-bold text-indigo-600">Sizin yeriniz: {myRank + 1}</p>}
    </div>
  );
}
