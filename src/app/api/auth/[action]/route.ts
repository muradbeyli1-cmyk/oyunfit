import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, profiles } from "@/db/schema";
import { createSession, destroySession, hashPassword, verifyPassword, PROFILE_COOKIE } from "@/lib/auth";
import { ensureSeed } from "@/lib/norms";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  await ensureSeed();

  if (action === "logout") {
    await destroySession();
    return Response.json({ ok: true });
  }

  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (action === "login") {
    if (!email || !password) return Response.json({ error: "E-poçt və şifrəni daxil edin." }, { status: 400 });
    const [u] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!u || !verifyPassword(password, u.passwordHash))
      return Response.json({ error: "E-poçt və ya şifrə yanlışdır." }, { status: 401 });
    await createSession(u.id);
    return Response.json({ ok: true });
  }

  if (action === "register") {
    const name = String(body.name ?? "").trim();
    if (name.length < 2) return Response.json({ error: "Adınızı daxil edin." }, { status: 400 });
    if (!/^\S+@\S+\.\S+$/.test(email)) return Response.json({ error: "Düzgün e-poçt ünvanı daxil edin." }, { status: 400 });
    if (password.length < 6) return Response.json({ error: "Şifrə ən azı 6 simvol olmalıdır." }, { status: 400 });
    const exists = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (exists.length) return Response.json({ error: "Bu e-poçt artıq qeydiyyatdan keçib." }, { status: 409 });

    const [u] = await db
      .insert(users)
      .values({ name, email, passwordHash: hashPassword(password) })
      .returning({ id: users.id });

    const childName = String(body.childName ?? "").trim();
    const gender = body.gender === "qiz" ? "qiz" : "oglan";
    const birthYear = Number(body.birthYear);
    if (childName && birthYear >= 2000 && birthYear <= new Date().getFullYear()) {
      const [p] = await db
        .insert(profiles)
        .values({ userId: u.id, name: childName, gender, birthYear, avatar: gender === "qiz" ? "🦄" : "🦊" })
        .returning({ id: profiles.id });
      const jar = await cookies();
      jar.set(PROFILE_COOKIE, String(p.id), { path: "/", sameSite: "lax" });
    }
    await createSession(u.id);
    return Response.json({ ok: true });
  }

  return Response.json({ error: "Naməlum əməliyyat" }, { status: 404 });
}
