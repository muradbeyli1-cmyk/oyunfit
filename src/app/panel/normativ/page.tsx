import Link from "next/link";
import { db } from "@/db";
import { norms } from "@/db/schema";
import { requireProfile } from "@/lib/guard";
import { AGES, GENDERS, SKILLS, defaultNorm } from "@/lib/norms";
import { NormTable } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function NormPage({ searchParams }: { searchParams: Promise<{ cins?: string }> }) {
  const sp = await searchParams;
  const { user, profile, age } = await requireProfile();
  const gender = sp.cins === "qiz" || sp.cins === "oglan" ? sp.cins : profile.gender;
  const all = await db.select().from(norms);
  const rows: Record<number, Record<string, { mean: number; sd: number }>> = {};
  for (const a of AGES) {
    rows[a] = {};
    for (const s of SKILLS) {
      const r = all.find((x) => x.age === a && x.gender === gender && x.skill === s);
      rows[a][s] = r ? { mean: r.mean, sd: r.sd } : defaultNorm(a, gender, s);
    }
  }
  return (
    <div>
      <h1 className="mb-1 text-3xl font-black">⚖️ Normativ cədvəli</h1>
      <p className="mb-5 max-w-3xl text-slate-500">
        Normativ — müəyyən yaş və cinsdəki uşaqların hər bacarıq üzrə orta nəticəsidir (ortalama ± standart sapma). Hesabatda uşağın balı məhz öz yaşı və cinsi (oğlan / qız) üzrə normaya müqayisə olunur və faiz göstəricisi hesablanır.
      </p>
      <div className="mb-5 flex gap-2">
        {GENDERS.map((g) => (
          <Link
            key={g.id}
            href={`/panel/normativ?cins=${g.id}`}
            className={`rounded-xl px-5 py-2 font-bold ${gender === g.id ? "bg-indigo-600 text-white" : "bg-white text-slate-600 hover:bg-indigo-50"}`}
          >
            {g.icon} {g.name}
          </Link>
        ))}
      </div>
      <NormTable gender={gender} rows={rows} editable={user.role === "admin"} highlightAge={gender === profile.gender ? age : null} />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          ["Z-bal", "(Bal − Norma) / Standart sapma. Uşağın həmyaşıdlarından nə qədər fərqləndiyini göstərir."],
          ["Faiz göstəricisi", "Normal paylanmaya əsasən uşağın həmyaşıdların neçə faizindən yüksək olduğunu bildirir."],
          ["Səviyyələr", "Z < −1,28: İnkişaf etdirilməlidir · < −0,5: Ortadan aşağı · < 0,5: Orta · < 1,28: Yaxşı · ≥ 1,28: Əla"],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="font-extrabold text-indigo-700">{t}</div>
            <p className="mt-1 text-sm text-slate-600">{d}</p>
          </div>
        ))}
      </div>
      {user.role !== "admin" && <p className="mt-4 text-xs text-slate-400">Normativ dəyərləri yalnız administrator dəyişə bilər.</p>}
    </div>
  );
}
