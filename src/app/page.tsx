import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORIES, GAMES, gamesByCategory } from "@/lib/catalog";
import { SiteFooter, SiteHeader } from "@/components/site";

export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: "🎮", title: "Diqqət və Yaddaş Məşqləri", color: "from-orange-400 to-rose-400" },
  { icon: "🎧", title: "Vizual və Eşitmə Məşqləri", color: "from-violet-400 to-indigo-500" },
  { icon: "🧩", title: "Ümumi Zehni Bacarıq Məşqləri", color: "from-sky-400 to-cyan-500" },
  { icon: "🏆", title: "Əyləncəli Fəaliyyətlər və Yarışlar", color: "from-amber-400 to-orange-500" },
  { icon: "📊", title: "Ətraflı İnkişaf Hesabatları", color: "from-emerald-400 to-teal-500" },
];

const REVIEWS = [
  { name: "Tural K.", text: "Oyunfit sayəsində övladım oynayarkən öyrənir! Zəka oyunları və maraqlı tapmacalarla həm diqqətini, həm də yaddaşını inkişaf etdirir." },
  { name: "Aytən M.", text: "Möhtəşəm tətbiqdir! Qızım əylənərkən yeni biliklər öyrənir. Hesabat bölməsində həmyaşıdları ilə müqayisəni görmək çox faydalıdır." },
  { name: "Səbinə Ə.", text: "Oyunfit ailəmizdə rutinə çevrilib. Oğlum hər gün bir neçə oyun oynayır, üstəlik oyunlar təhlükəsiz və reklamsızdır." },
];

export default async function Home() {
  const user = await getCurrentUser();
  return (
    <div>
      <SiteHeader loggedIn={!!user} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white">
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-10 bottom-0 h-80 w-80 rounded-full bg-pink-400/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="rounded-full bg-white/20 px-4 py-1 text-sm font-bold">4–13 yaş · Uşaqlar və yetkinlər üçün</span>
            <h1 className="mt-4 text-4xl font-black leading-tight md:text-6xl">Uşaqların ən sevdiyi tərbiyəvi zəka oyunu</h1>
            <p className="mt-4 text-xl font-semibold text-indigo-100">Əyləncəli və elmi.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={user ? "/panel" : "/qeydiyyat"} className="rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-8 py-3.5 text-lg font-extrabold text-white shadow-xl transition hover:scale-105">
                {user ? "Panelə keç" : "Hemen başla"}
              </Link>
              <Link href="/oyunlar" className="rounded-2xl bg-white/15 px-8 py-3.5 text-lg font-bold text-white ring-2 ring-white/40 hover:bg-white/25">
                Oyunlara bax
              </Link>
            </div>
          </div>
          <div className="relative mx-auto h-72 w-72 md:h-96 md:w-96">
            <div className="floaty absolute inset-0 flex items-center justify-center rounded-[3rem] bg-white/15 text-[9rem] shadow-2xl ring-4 ring-white/30">🚀</div>
            <span className="floaty absolute -left-4 top-6 text-5xl" style={{ animationDelay: "0.5s" }}>🧩</span>
            <span className="floaty absolute -right-2 top-16 text-5xl" style={{ animationDelay: "1s" }}>🎯</span>
            <span className="floaty absolute bottom-6 left-0 text-5xl" style={{ animationDelay: "1.5s" }}>🧠</span>
            <span className="floaty absolute -bottom-2 right-8 text-5xl" style={{ animationDelay: "2s" }}>⭐</span>
          </div>
        </div>
      </section>

      {/* Etibar */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-6 text-center text-sm font-bold text-slate-600 md:grid-cols-4">
          <div>🛡️ Ailə dostu və təhlükəsiz</div>
          <div>🚫 Reklamsız tətbiq</div>
          <div>🎓 Pedaqoji yanaşma</div>
          <div>📈 Normativ əsaslı hesabat</div>
        </div>
      </section>

      {/* Hamısı bir yerdə */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-black md:text-4xl">Hamısı Bir Yerdə, <span className="text-pink-500">Oyunfit</span>-də!</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-3xl bg-white p-5 text-center shadow-sm ring-1 ring-slate-100">
              <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br text-4xl shadow ${f.color}`}>{f.icon}</div>
              <div className="mt-4 font-extrabold">{f.title}</div>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-8 max-w-3xl text-center text-lg text-slate-600">
          4–13 yaş arası uşaqların hətta yetkinlərin idrak bacarıqlarını inkişaf etdirən oyunlaşdırılmış məşqlər, istifadəçinin güclü və inkişaf etdirilə bilən tərəflərini göstərən performans hesabatları və daha çoxu — bir tətbiqdə!
        </p>
      </section>

      {/* Potensial */}
      <section className="bg-indigo-50 py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2">
          <div className="flex h-72 items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-violet-500 to-indigo-600 text-8xl shadow-xl">🧠💡</div>
          <div>
            <h2 className="text-3xl font-black">Potensialını Kəşf Et</h2>
            <p className="mt-2 text-slate-600">Oyunfit — zehni potensialı effektiv istifadə etməyin ağıllı yolu!</p>
            <ul className="mt-5 space-y-3 font-bold text-slate-700">
              <li>✅ Öyrənmə qabiliyyətini inkişaf etdirən yaddaş oyunları və məşqləri</li>
              <li>✅ Diqqəti davam etdirməyi və fokuslanmağı təmin edən diqqət məşqləri</li>
              <li>✅ Yaradıcı düşüncəni inkişaf etdirən vizual zəka oyunları</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="order-2 md:order-1">
            <h2 className="text-3xl font-black">Zehni və Fiziki İnkişafı Sürətləndir</h2>
            <p className="mt-2 text-slate-600">Onlarla beyin məşqi və əyləncəli oyunlarla zehni inkişafın ən əyləncəli yolu!</p>
            <ul className="mt-5 space-y-3 font-bold text-slate-700">
              <li>✅ Motivasiya edici və şəxsə xas beyin inkişafı məşqləri</li>
              <li>✅ Zehni gücləndirən, bir-birindən zövqlü zəka və ağıl oyunları</li>
              <li>✅ Gündəlik 10 oyunluq, 20 dəqiqəlik fərdi plan</li>
            </ul>
            <Link href={user ? "/panel" : "/qeydiyyat"} className="mt-6 inline-block rounded-2xl bg-gradient-to-r from-orange-500 to-pink-500 px-8 py-3 font-extrabold text-white shadow-lg">
              Hemen Başla
            </Link>
          </div>
          <div className="order-1 flex h-72 items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-emerald-400 to-teal-500 text-8xl shadow-xl md:order-2">🏃‍♂️🧩</div>
        </div>
      </section>

      {/* Oyunlar */}
      <section className="bg-slate-100 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-black">{GAMES.length} tərbiyəvi zəka oyunu</h2>
          <p className="mt-2 text-center text-slate-600">Beş əsas bacarıq üzrə dəqiq hazırlanmış oyunlar</p>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((c) => (
              <div key={c.id} className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl text-white" style={{ background: c.color }}>{c.icon}</span>
                  <div>
                    <div className="text-lg font-extrabold">{c.name}</div>
                    <div className="text-xs font-bold text-slate-400">{gamesByCategory(c.id).length} oyun</div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-600">{c.desc}</p>
                <div className="mt-3 flex flex-wrap gap-1.5 text-2xl">
                  {gamesByCategory(c.id).slice(0, 8).map((g) => <span key={g.id} title={g.name}>{g.icon}</span>)}
                </div>
              </div>
            ))}
            <Link href="/oyunlar" className="flex items-center justify-center rounded-3xl bg-indigo-600 p-6 text-xl font-extrabold text-white shadow-sm hover:bg-indigo-700">
              Bütün oyunlara bax ➜
            </Link>
          </div>
        </div>
      </section>

      {/* Hesabat / Normativ */}
      <section id="hesabat" className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-black">Ətraflı İnkişaf Hesabatları</h2>
            <p className="mt-3 text-slate-600">
              Hər oyundan sonra nəticələr avtomatik hesabata düşür. Uşağın diqqət, yaddaş, məntiq, vizual və sözlü zəka bacarıqları həmyaşıdları ilə müqayisə olunur.
            </p>
            <ul className="mt-5 space-y-3 font-bold text-slate-700">
              <li>📊 Bacarıq radarı və güclü / inkişaf etdirilməli sahələr</li>
              <li>📈 Gündəlik və həftəlik inkişaf qrafikləri</li>
              <li id="normativ">⚖️ Yaş və cinsə (oğlan / qız) görə normativ müqayisə və faiz göstəricisi</li>
              <li>🖨️ Çap etmək və paylaşmaq üçün hazır hesabat</li>
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-100">
            <div className="mb-4 text-sm font-extrabold text-slate-500">Nümunə: 8 yaş · Qız</div>
            {CATEGORIES.map((c, i) => {
              const v = [72, 64, 58, 69, 77][i];
              const n = [62, 56, 59, 54, 62][i];
              return (
                <div key={c.id} className="mb-3">
                  <div className="mb-1 flex justify-between text-sm font-bold">
                    <span>{c.icon} {c.name}</span>
                    <span style={{ color: c.color }}>{v} <span className="text-slate-400">/ norma {n}</span></span>
                  </div>
                  <div className="relative h-3 rounded-full bg-slate-100">
                    <div className="h-3 rounded-full" style={{ width: `${v}%`, background: c.color }} />
                    <div className="absolute -top-1 h-5 w-1 rounded bg-slate-800" style={{ left: `${n}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Statistika */}
      <section className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 py-12 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 text-center md:grid-cols-4">
          {[
            [`${GAMES.length}+`, "Tərbiyəvi oyun"],
            ["5", "Əsas bacarıq sahəsi"],
            ["4–15", "Yaş üzrə normativ"],
            ["2", "Cins üzrə norma"],
          ].map(([a, b]) => (
            <div key={b}>
              <div className="text-4xl font-black">{a}</div>
              <div className="text-sm font-semibold text-indigo-100">{b}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Rəylər */}
      <section id="rey" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-black">Uşaqlar Sevir, Ailələr Etibar Edir</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <div key={r.name} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
              <div className="text-3xl text-pink-400">❝</div>
              <p className="mt-2 text-slate-700">{r.text}</p>
              <div className="mt-4 font-extrabold text-indigo-700">{r.name}</div>
              <div className="text-amber-400">★★★★★</div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-indigo-50 py-14 text-center">
        <h2 className="text-3xl font-black">Oyunfit dünyasını indi kəşf edin!</h2>
        <Link href={user ? "/panel" : "/qeydiyyat"} className="mt-6 inline-block rounded-2xl bg-gradient-to-r from-orange-500 to-pink-500 px-10 py-4 text-lg font-extrabold text-white shadow-xl hover:scale-105">
          Pulsuz sına
        </Link>
      </section>

      <SiteFooter />
    </div>
  );
}
