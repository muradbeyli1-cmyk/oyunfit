import Link from "next/link";
import { CATEGORY_MAP, type GameMeta } from "@/lib/catalog";

export function Logo({ size = "text-2xl" }: { size?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 font-black tracking-tight ${size}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 text-xl shadow">🧠</span>
      <span>
        <span className="text-indigo-700">Oyun</span>
        <span className="text-pink-500">fit</span>
      </span>
    </Link>
  );
}

export function SiteHeader({ loggedIn }: { loggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm font-bold text-slate-600 md:flex">
          <Link href="/oyunlar" className="hover:text-indigo-600">Oyunlar</Link>
          <Link href="/#hesabat" className="hover:text-indigo-600">Hesabatlar</Link>
          <Link href="/#normativ" className="hover:text-indigo-600">Normativ</Link>
          <Link href="/#rey" className="hover:text-indigo-600">Rəylər</Link>
        </nav>
        <div className="flex items-center gap-2">
          {loggedIn ? (
            <Link href="/panel" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700">Panelə keç</Link>
          ) : (
            <>
              <Link href="/giris" className="rounded-xl px-4 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50">Giriş</Link>
              <Link href="/qeydiyyat" className="rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-4 py-2 text-sm font-bold text-white shadow hover:brightness-110">Pulsuz başla</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-indigo-950 py-10 text-indigo-200">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 md:flex-row">
        <div>
          <div className="text-2xl font-black text-white">Oyunfit</div>
          <div className="text-sm">Zehni inkişafın ən əyləncəli yolu.</div>
        </div>
        <div className="flex gap-6 text-sm font-semibold">
          <Link href="/oyunlar">Oyunlar</Link>
          <Link href="/giris">Giriş</Link>
          <Link href="/qeydiyyat">Qeydiyyat</Link>
        </div>
        <div className="text-xs">© {new Date().getFullYear()} Oyunfit. Bütün hüquqlar qorunur.</div>
      </div>
    </footer>
  );
}

export function GameCard({
  game,
  href,
  badge,
  sub,
  done,
}: {
  game: GameMeta;
  href: string;
  badge?: string;
  sub?: string;
  done?: boolean;
}) {
  const cat = CATEGORY_MAP[game.cat];
  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="flex h-28 items-center justify-center text-6xl transition group-hover:scale-110" style={{ background: `linear-gradient(135deg, ${cat.color}22, ${cat.color}55)` }}>
        {game.icon}
      </div>
      {done && <span className="absolute right-2 top-2 rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-bold text-white">✔</span>}
      {badge && <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-bold text-slate-700">{badge}</span>}
      <div className="flex flex-1 flex-col p-4">
        <div className="font-extrabold leading-tight text-slate-900">{game.name}</div>
        <div className="mt-1 line-clamp-2 text-xs text-slate-500">{game.desc}</div>
        <div className="mt-2 flex flex-wrap gap-1">
          {game.skills.slice(0, 3).map((s) => (
            <span key={s} className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: `${cat.color}18`, color: cat.color }}>
              {s}
            </span>
          ))}
        </div>
        {sub && <div className="mt-2 text-xs font-bold text-slate-600">{sub}</div>}
      </div>
    </Link>
  );
}
