import { requireUser } from "@/lib/guard";
import { getActiveProfile } from "@/lib/auth";
import { ProfileManager } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ProfilesPage({ searchParams }: { searchParams: Promise<{ yeni?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const { list, active } = await getActiveProfile(user.id);
  return (
    <div>
      <h1 className="mb-1 text-3xl font-black">👨‍👩‍👧 Profillər</h1>
      <p className="mb-6 text-slate-500">
        {list.length === 0 ? "Başlamaq üçün uşaq profili yaradın. Yaş və cins normativ müqayisə üçün lazımdır." : "Hər uşaq üçün ayrıca profil və hesabat aparılır (ən çox 5)."}
      </p>
      <ProfileManager profiles={list} activeId={active?.id ?? null} openNew={sp.yeni === "1" || list.length === 0} />
    </div>
  );
}
