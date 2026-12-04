import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { norms } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { SKILLS, defaultNorm } from "@/lib/norms";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return Response.json({ error: "İcazə yoxdur" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const age = Number(b.age);
  const gender = b.gender === "qiz" ? "qiz" : "oglan";
  const skill = String(b.skill);
  const mean = Number(b.mean);
  const sd = Number(b.sd);
  if (!(SKILLS as readonly string[]).includes(skill) || !(mean >= 0 && mean <= 100) || !(sd > 0 && sd <= 50))
    return Response.json({ error: "Dəyərlər düzgün deyil" }, { status: 400 });
  await db
    .insert(norms)
    .values({ age, gender, skill, mean, sd })
    .onConflictDoUpdate({ target: [norms.age, norms.gender, norms.skill], set: { mean, sd } });
  return Response.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return Response.json({ error: "İcazə yoxdur" }, { status: 403 });
  // Standart dəyərlərə qaytar
  const all = await db.select().from(norms);
  for (const r of all) {
    const d = defaultNorm(r.age, r.gender, r.skill);
    await db
      .update(norms)
      .set(d)
      .where(and(eq(norms.id, r.id)));
  }
  void req;
  return Response.json({ ok: true });
}
