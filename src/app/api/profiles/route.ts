import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { profiles, gameResults } from "@/db/schema";
import { getCurrentUser, PROFILE_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Giriş tələb olunur" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const op = body.op as string;

  if (op === "select") {
    const id = Number(body.id);
    const [p] = await db.select().from(profiles).where(and(eq(profiles.id, id), eq(profiles.userId, user.id))).limit(1);
    if (!p) return Response.json({ error: "Profil tapılmadı" }, { status: 404 });
    const jar = await cookies();
    jar.set(PROFILE_COOKIE, String(p.id), { path: "/", sameSite: "lax" });
    return Response.json({ ok: true });
  }

  if (op === "create" || op === "update") {
    const name = String(body.name ?? "").trim();
    const gender = body.gender === "qiz" ? "qiz" : "oglan";
    const birthYear = Number(body.birthYear);
    const avatar = String(body.avatar ?? "🦊").slice(0, 8);
    const year = new Date().getFullYear();
    if (name.length < 2) return Response.json({ error: "Uşağın adını daxil edin." }, { status: 400 });
    if (!(birthYear >= year - 40 && birthYear <= year - 3))
      return Response.json({ error: "Doğum ili düzgün deyil." }, { status: 400 });

    if (op === "create") {
      const existing = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.userId, user.id));
      if (existing.length >= 5) return Response.json({ error: "Ən çox 5 profil yaratmaq olar." }, { status: 400 });
      const [p] = await db
        .insert(profiles)
        .values({ userId: user.id, name, gender, birthYear, avatar })
        .returning({ id: profiles.id });
      const jar = await cookies();
      jar.set(PROFILE_COOKIE, String(p.id), { path: "/", sameSite: "lax" });
      return Response.json({ ok: true, id: p.id });
    }
    const id = Number(body.id);
    await db
      .update(profiles)
      .set({ name, gender, birthYear, avatar })
      .where(and(eq(profiles.id, id), eq(profiles.userId, user.id)));
    return Response.json({ ok: true });
  }

  if (op === "delete") {
    const id = Number(body.id);
    const [p] = await db.select().from(profiles).where(and(eq(profiles.id, id), eq(profiles.userId, user.id))).limit(1);
    if (!p) return Response.json({ error: "Profil tapılmadı" }, { status: 404 });
    await db.delete(gameResults).where(eq(gameResults.profileId, id));
    await db.delete(profiles).where(eq(profiles.id, id));
    return Response.json({ ok: true });
  }

  return Response.json({ error: "Naməlum əməliyyat" }, { status: 400 });
}
