import { requireProfile } from "@/lib/guard";
import Fitness from "@/components/Fitness";

export const dynamic = "force-dynamic";

export default async function FitnessPage() {
  await requireProfile();
  return (
    <div>
      <h1 className="mb-1 text-3xl font-black">💪 Oyunfit Fitness</h1>
      <p className="mb-6 text-slate-500">Zehni inkişaf üçün bədən hərəkəti də vacibdir. Sadə hərəkətlərlə enerjinizi artırın.</p>
      <Fitness />
    </div>
  );
}
