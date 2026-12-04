import Link from "next/link";
import { requireProfile } from "@/lib/guard";
import { GAME_MAP } from "@/lib/catalog";
import { GameCard } from "@/components/site";
import {
  compareWithNorms,
  dailyPlan,
  getNormMap,
  getProfileResults,
  skillScores,
  todayKey,
} from "@/lib/stats";
import { genderName } from "@/lib/norms";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const { profile, age } = await requireProfile();
  const results = await getProfileResults(profile.id);
  const today = todayKey();
  const plan = dailyPlan(profile.id, today);
  const doneToday = new Set(results.filter((r) => todayKey(r.playedAt) === today).map((r) => r.gameId));
  const doneCount = plan.filter((id) => doneToday.has(id)).length;
  const firstTodo = plan.find((id) => !doneToday.has(id));
  const comp = compareWithNorms(skillScores(results), await getNormMap(age, profile.gender));
  const todaysGames = results.filter((r) => todayKey(r.playedAt) === today).length;
  const minutes = Math.round(results.reduce((s, r) => s + r.durationSec, 0) / 60);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 p-6 text-white shadow-lg">
        <div className="relative z-10 flex flex-wrap items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/20 text-5xl">{profile.avatar}</div>
          <div className="flex-1">
            <div className="text-sm font-semibold text-indigo-100">Salam,</div>
            <div className="text-3xl font-black">{profile.name}!</div>
            <div className="text-sm text-indigo-100">{age} yaş · {genderName(profile.gender)} · 🪙 {profile.coins} sikkə</div>
          </div>
          {firstTodo ? (
            <Link href={`/panel/oyun/${firstTodo}`} className="rounded-2xl bg-amber-400 px-6 py-3 text-lg font-extrabold text-slate-900 shadow-lg hover:scale-105">
              ▶ {doneCount === 0 ? "Gündəlik planı başla" : "Plana davam et"}
            </Link>
          ) : (
            <span className="rounded-2xl bg-white/20 px-6 py-3 text-lg font-extrabold">🎉 Bugünkü plan tamamlandı!</span>
          )}
        </div>
        <div className="absolute -right-6 -top-6 text-9xl opacity-10">🧠</div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["📅", `${doneCount}/${plan.length}`, "Bugünkü plan"],
          ["🎮", String(results.length), "Ümumi oyun"],
          ["⏱️", `${minutes} dəq`, "Ümumi vaxt"],
          ["🔥", String(todaysGames), "Bugün oynanan"],
        ].map(([i, v, l]) => (
          <div key={l} className="rounded-2xl bg-white p-4 text-center shadow-sm">
            <div className="text-2xl">{i}</div>
            <div className="text-2xl font-black text-slate-800">{v}</div>
            <div className="text-xs font-bold text-slate-500">{l}</div>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-black">📅 Gündəlik plan</h2>
            <p className="text-sm text-slate-500">Sizin üçün seçilmiş 10 oyun · təxminən 20 dəqiqə</p>
          </div>
          <div className="w-40">
            <div className="h-2.5 rounded-full bg-slate-200"><div className="h-2.5 rounded-full bg-emerald-500" style={{ width: `${(doneCount / plan.length) * 100}%` }} /></div>
            <div className="mt-1 text-right text-xs font-bold text-slate-500">{doneCount}/{plan.length} tamamlandı</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {plan.map((id, i) => (
            <GameCard key={id} game={GAME_MAP[id]} href={`/panel/oyun/${id}`} badge={`#${i + 1}`} done={doneToday.has(id)} />
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">📊 Bacarıq göstəriciləri</h2>
          <Link href="/panel/hesabat" className="text-sm font-bold text-indigo-600">Tam hesabat ➜</Link>
        </div>
        <div className="space-y-3">
          {comp.map((c) => (
            <div key={c.id}>
              <div className="mb-1 flex justify-between text-sm font-bold">
                <span>{c.icon} {c.name}</span>
                <span style={{ color: c.labelColor }}>{c.value === null ? "Məlumat yoxdur" : `${c.value} · ${c.label}`}</span>
              </div>
              <div className="relative h-3 rounded-full bg-slate-100">
                <div className="h-3 rounded-full" style={{ width: `${c.value ?? 0}%`, background: c.color }} />
                <div className="absolute -top-1 h-5 w-1 rounded bg-slate-800" style={{ left: `${c.mean}%` }} title={`Norma: ${c.mean}`} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-400">Qara xətt — {age} yaş, {genderName(profile.gender).toLowerCase()} normasıdır.</p>
      </section>
    </div>
  );
}
