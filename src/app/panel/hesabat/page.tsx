import Link from "next/link";
import { requireProfile } from "@/lib/guard";
import { CATEGORIES, CATEGORY_MAP, GAME_MAP, gamesByCategory, type CategoryId } from "@/lib/catalog";
import {
  compareWithNorms,
  getNormMap,
  getProfileResults,
  nextLevel,
  skillScores,
} from "@/lib/stats";
import { genderName, levelLabel, normalCdf } from "@/lib/norms";
import { BarChart, LineChart, RadarChart } from "@/components/charts";
import { PrintButton } from "@/components/ui";

export const dynamic = "force-dynamic";

const dkey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const WD = ["B.", "B.e.", "Ç.a.", "Çər.", "C.a.", "Cümə", "Şən."];
const fmt = (d: Date) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}`;

export default async function ReportPage() {
  const { profile, age } = await requireProfile();
  const results = await getProfileResults(profile.id);
  const normMap = await getNormMap(age, profile.gender);
  const scores = skillScores(results);
  const comp = compareWithNorms(scores, normMap);
  const withData = comp.filter((c) => c.value !== null);

  const total = results.length;
  const minutes = Math.round(results.reduce((s, r) => s + r.durationSec, 0) / 60);
  const avgScore = total ? Math.round(results.reduce((s, r) => s + r.score, 0) / total) : 0;
  const bestScore = total ? Math.max(...results.map((r) => r.score)) : 0;

  const avgZ = withData.length ? withData.reduce((s, c) => s + (c.z ?? 0), 0) / withData.length : 0;
  const overall = withData.length
    ? {
        value: Math.round((withData.reduce((s, c) => s + (c.value ?? 0), 0) / withData.length) * 10) / 10,
        norm: Math.round((withData.reduce((s, c) => s + c.mean, 0) / withData.length) * 10) / 10,
        pct: Math.max(1, Math.min(99, Math.round(normalCdf(avgZ) * 100))),
        ...levelLabel(avgZ),
      }
    : null;

  // Son 14 gün üzrə bacarıq dinamikası
  const now = new Date();
  const days14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (13 - i));
    return d;
  });
  const lineSeries = CATEGORIES.map((c) => ({
    name: c.name,
    color: c.color,
    values: days14.map((d) => {
      const list = results.filter((r) => r.category === c.id && dkey(r.playedAt) === dkey(d));
      return list.length ? Math.round(list.reduce((s, r) => s + r.score, 0) / list.length) : null;
    }),
  }));
  const days7 = days14.slice(7);
  const perDay = days7.map((d) => results.filter((r) => dkey(r.playedAt) === dkey(d)));

  const sorted = [...withData].sort((a, b) => (b.z ?? 0) - (a.z ?? 0));
  const strengths = sorted.slice(0, 2).filter((c) => (c.z ?? 0) > -0.5);
  const weakData = [...sorted].reverse().filter((c) => !strengths.some((s) => s.id === c.id)).slice(0, 2);
  const untested = comp.filter((c) => c.value === null);
  const weak = [...weakData, ...untested.slice(0, Math.max(0, 2 - weakData.length))];

  // Oyun üzrə statistika
  const byGame = new Map<string, typeof results>();
  for (const r of results) byGame.set(r.gameId, [...(byGame.get(r.gameId) ?? []), r]);
  const gameRows = [...byGame.entries()].map(([id, list]) => ({
    id,
    plays: list.length,
    best: Math.max(...list.map((r) => r.score)),
    last: list[0].score,
    avg: Math.round(list.reduce((s, r) => s + r.score, 0) / list.length),
    level: nextLevel(list[0].level, list[0].rawScore),
    lastAt: list[0].playedAt,
    cat: list[0].category as CategoryId,
  }));

  const suggest = weak[0]
    ? gamesByCategory(weak[0].id as CategoryId)
        .map((g) => ({ g, plays: byGame.get(g.id)?.length ?? 0 }))
        .sort((a, b) => a.plays - b.plays)
        .slice(0, 3)
        .map((x) => x.g)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">📊 İnkişaf hesabatı</h1>
          <p className="text-slate-500">Nəticələr həmyaşıd normativi ilə müqayisə olunur.</p>
        </div>
        <PrintButton />
      </div>

      <div className="flex flex-wrap items-center gap-5 rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-5xl">{profile.avatar}</div>
        <div className="flex-1">
          <div className="text-2xl font-black">{profile.name}</div>
          <div className="text-sm font-semibold text-slate-500">{age} yaş · {genderName(profile.gender)} · {profile.birthYear}-ci il doğumlu</div>
          <div className="mt-1 inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            Normativ qrupu: {age === 15 ? "15+" : age} yaş / {genderName(profile.gender)}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-3 text-center">
          {[
            [total, "Oyun"],
            [`${minutes}`, "Dəqiqə"],
            [avgScore, "Orta xal"],
            [bestScore, "Ən yüksək"],
          ].map(([v, l]) => (
            <div key={String(l)} className="rounded-2xl bg-slate-50 px-3 py-2">
              <div className="text-xl font-black text-indigo-600">{v}</div>
              <div className="text-[11px] font-bold text-slate-500">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {total === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
          <div className="text-6xl">🎮</div>
          <h2 className="mt-3 text-xl font-black">Hələ hesabat üçün məlumat yoxdur</h2>
          <p className="mt-1 text-slate-500">Bir neçə oyun oynayın, nəticələr burada görünəcək.</p>
          <Link href="/panel" className="mt-5 inline-block rounded-2xl bg-indigo-600 px-6 py-3 font-bold text-white">Oynamağa başla</Link>
        </div>
      ) : (
        <>
          {overall && (
            <div className="rounded-3xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 p-6 text-white shadow-lg">
              <div className="grid items-center gap-4 md:grid-cols-3">
                <div>
                  <div className="text-sm font-bold text-indigo-100">Ümumi zehni göstərici</div>
                  <div className="text-5xl font-black">{overall.value}</div>
                  <div className="text-sm text-indigo-100">Həmyaşıd norması: {overall.norm}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-bold text-indigo-100">Faiz göstəricisi</div>
                  <div className="text-5xl font-black">{overall.pct}%</div>
                  <div className="text-sm text-indigo-100">Həmyaşıdların {overall.pct}%-dən yüksəkdir</div>
                </div>
                <div className="text-center md:text-right">
                  <span className="inline-block rounded-2xl bg-white px-5 py-2 text-lg font-black" style={{ color: overall.color }}>{overall.label}</span>
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="mb-1 text-xl font-black">🕸️ Bacarıq radarı</h2>
              <div className="mb-2 flex gap-4 text-xs font-bold">
                <span className="text-indigo-600">● {profile.name}</span>
                <span className="text-slate-500">┅ Norma ({age} yaş, {genderName(profile.gender).toLowerCase()})</span>
              </div>
              <RadarChart
                labels={comp.map((c) => c.name)}
                series={[
                  { name: "Norma", color: "#64748b", dashed: true, values: comp.map((c) => c.mean) },
                  { name: profile.name, color: "#6366f1", values: comp.map((c) => c.value) },
                ]}
              />
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-xl font-black">💡 Güclü və inkişaf edəcək sahələr</h2>
              <div className="space-y-3">
                {strengths.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-3">
                    <span className="text-3xl">{c.icon}</span>
                    <div>
                      <div className="font-extrabold text-emerald-700">Güclü tərəf: {c.name}</div>
                      <div className="text-sm text-emerald-700/80">{c.value} xal · normadan {Math.abs((c.value ?? 0) - c.mean).toFixed(1)} {(c.value ?? 0) >= c.mean ? "yüksək" : "aşağı"}</div>
                    </div>
                  </div>
                ))}
                {weak.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 rounded-2xl bg-amber-50 p-3">
                    <span className="text-3xl">{c.icon}</span>
                    <div>
                      <div className="font-extrabold text-amber-700">İnkişaf etdirilməli: {c.name}</div>
                      <div className="text-sm text-amber-700/80">{c.value === null ? "Hələ oynanmayıb" : `${c.value} xal`} · norma {c.mean}</div>
                    </div>
                  </div>
                ))}
              </div>
              {suggest.length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 text-sm font-extrabold text-slate-700">Tövsiyə olunan oyunlar:</div>
                  <div className="flex flex-wrap gap-2">
                    {suggest.map((g) => (
                      <Link key={g.id} href={`/panel/oyun/${g.id}`} className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-100">
                        {g.icon} {g.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              <p className="mt-4 text-xs text-slate-400">Bacarıq balı — hər sahə üzrə son 10 oyunun orta xalıdır.</p>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-black">⚖️ Normativ müqayisə</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b text-left text-xs font-extrabold uppercase text-slate-400">
                    <th className="py-2">Bacarıq</th>
                    <th>Bal</th>
                    <th>Norma ± SO</th>
                    <th>Z-bal</th>
                    <th>Faiz</th>
                    <th>Səviyyə</th>
                    <th>Oyun</th>
                  </tr>
                </thead>
                <tbody>
                  {comp.map((c) => (
                    <tr key={c.id} className="border-b border-slate-50">
                      <td className="py-3 font-extrabold" style={{ color: c.color }}>{c.icon} {c.name}</td>
                      <td className="font-black">{c.value ?? "—"}</td>
                      <td className="text-slate-500">{c.mean.toFixed(1)} ± {c.sd.toFixed(1)}</td>
                      <td>{c.z === null ? "—" : c.z.toFixed(2)}</td>
                      <td>{c.pct === null ? "—" : `${c.pct}%`}</td>
                      <td>
                        <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: c.labelColor }}>{c.label}</span>
                      </td>
                      <td className="text-slate-500">{c.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {comp.map((c) => (
                <div key={c.id}>
                  <div className="mb-1 flex justify-between text-xs font-bold text-slate-600"><span>{c.name}</span><span>{c.value ?? "—"} / norma {c.mean.toFixed(1)}</span></div>
                  <div className="relative h-3 rounded-full bg-slate-100">
                    <div className="absolute inset-y-0 rounded-full bg-slate-200" style={{ left: `${Math.max(0, c.mean - c.sd)}%`, width: `${Math.min(100, c.mean + c.sd) - Math.max(0, c.mean - c.sd)}%` }} />
                    <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${c.value ?? 0}%`, background: c.color, opacity: 0.85 }} />
                    <div className="absolute -top-1 h-5 w-1 rounded bg-slate-800" style={{ left: `${c.mean}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-400">Boz zolaq — normanın ±1 standart sapma aralığı, qara xətt — həmyaşıd ortalamasıdır.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-xl font-black">📈 İnkişaf dinamikası (14 gün)</h2>
              <LineChart labels={days14.map(fmt)} series={lineSeries} />
              <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold">
                {CATEGORIES.map((c) => <span key={c.id} style={{ color: c.color }}>● {c.name}</span>)}
              </div>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-xl font-black">🗓️ Həftəlik fəaliyyət</h2>
              <div className="mb-1 text-xs font-bold text-slate-500">Oynanan oyun sayı</div>
              <BarChart labels={days7.map((d) => WD[d.getDay()])} values={perDay.map((l) => l.length)} />
              <div className="mb-1 mt-4 text-xs font-bold text-slate-500">Dəqiqə</div>
              <BarChart labels={days7.map((d) => fmt(d))} values={perDay.map((l) => Math.round(l.reduce((s, r) => s + r.durationSec, 0) / 60))} color="#10b981" height={110} />
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-black">🎮 Oyunlar üzrə nəticələr</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b text-left text-xs font-extrabold uppercase text-slate-400">
                    <th className="py-2">Oyun</th><th>Sahə</th><th>Oynanma</th><th>Son xal</th><th>Orta</th><th>Ən yaxşı</th><th>Səviyyə</th><th>Norma</th>
                  </tr>
                </thead>
                <tbody>
                  {gameRows.sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime()).map((g) => {
                    const meta = GAME_MAP[g.id];
                    const nm = normMap[g.cat].mean;
                    return (
                      <tr key={g.id} className="border-b border-slate-50">
                        <td className="py-2.5 font-bold">{meta.icon} {meta.name}</td>
                        <td style={{ color: CATEGORY_MAP[g.cat].color }} className="font-semibold">{CATEGORY_MAP[g.cat].name}</td>
                        <td>{g.plays}</td>
                        <td className="font-black">{g.last}</td>
                        <td>{g.avg}</td>
                        <td>{g.best}</td>
                        <td>{g.level}</td>
                        <td>{g.avg >= nm ? <span className="font-bold text-emerald-600">▲ yüksək</span> : <span className="font-bold text-amber-600">▼ aşağı</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-black">🕘 Son nəticələr</h2>
            <div className="divide-y divide-slate-100">
              {results.slice(0, 12).map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2 text-sm">
                  <div className="font-bold">{GAME_MAP[r.gameId]?.icon} {GAME_MAP[r.gameId]?.name}</div>
                  <div className="text-slate-500">{r.correct}/{r.total} düzgün · səv. {r.level} · {r.durationSec} san.</div>
                  <div className="font-black text-indigo-600">{r.score} xal</div>
                  <div className="hidden text-xs text-slate-400 sm:block">{r.playedAt.toLocaleString("az-AZ")}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
