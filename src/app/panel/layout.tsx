import type { ReactNode } from "react";
import { getActiveProfile } from "@/lib/auth";
import { requireUser } from "@/lib/guard";
import { Logo } from "@/components/site";
import { LogoutButton, PanelNav, ProfileSwitcher } from "@/components/ui";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/panel", label: "Ana səhifə", icon: "🏠" },
  { href: "/panel/oyunlar", label: "Oyunlar", icon: "🎮" },
  { href: "/panel/hesabat", label: "Hesabat", icon: "📊" },
  { href: "/panel/liderler", label: "Liderlər", icon: "🏆" },
  { href: "/panel/normativ", label: "Normativ", icon: "⚖️" },
  { href: "/panel/fitness", label: "Fitness", icon: "💪" },
  { href: "/panel/profiller", label: "Profillər", icon: "👨‍👩‍👧" },
];

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const { list, active } = await getActiveProfile(user.id);
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="no-print sticky top-0 z-30 border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          <Logo size="text-xl" />
          <div className="flex items-center gap-3">
            {active && <span className="hidden rounded-full bg-amber-50 px-3 py-1 text-sm font-extrabold text-amber-600 sm:inline">🪙 {active.coins}</span>}
            <ProfileSwitcher profiles={list.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar }))} activeId={active?.id ?? null} />
            <span className="hidden text-sm font-semibold text-slate-500 md:inline">{user.name}{user.role === "admin" ? " · Admin" : ""}</span>
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        <aside className="no-print hidden w-56 shrink-0 md:block">
          <nav className="sticky top-20 flex flex-col gap-1">
            <PanelNav items={NAV} />
          </nav>
        </aside>
        <main className="min-w-0 flex-1 pb-24 md:pb-6">{children}</main>
      </div>
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 flex justify-around overflow-x-auto border-t border-slate-200 bg-white px-1 py-1 md:hidden">
        <PanelNav items={NAV} />
      </nav>
    </div>
  );
}
