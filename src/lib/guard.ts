import { redirect } from "next/navigation";
import { getCurrentUser, getActiveProfile, ageOf } from "@/lib/auth";
import { ensureSeed } from "@/lib/norms";

export async function requireUser() {
  await ensureSeed();
  const user = await getCurrentUser();
  if (!user) redirect("/giris");
  return user;
}

export async function requireProfile() {
  const user = await requireUser();
  const { list, active } = await getActiveProfile(user.id);
  if (!active) redirect("/panel/profiller?yeni=1");
  return { user, profiles: list, profile: active, age: ageOf(active.birthYear) };
}
