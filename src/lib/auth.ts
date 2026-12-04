import { cookies } from "next/headers";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { sessions, users, profiles } from "@/db/schema";

export const SESSION_COOKIE = "oyunfit_session";
export const PROFILE_COOKIE = "oyunfit_profile";

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = scryptSync(password, salt, 64);
  const orig = Buffer.from(hash, "hex");
  if (test.length !== orig.length) return false;
  return timingSafeEqual(test, orig);
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
  await db.insert(sessions).values({ token, userId, expiresAt });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.token, token));
  jar.delete(SESSION_COOKIE);
  jar.delete(PROFILE_COOKIE);
}

export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return rows[0] ?? null;
}

export async function getUserProfiles(userId: number) {
  return db.select().from(profiles).where(eq(profiles.userId, userId)).orderBy(profiles.id);
}

export async function getActiveProfile(userId: number) {
  const list = await getUserProfiles(userId);
  if (list.length === 0) return { list, active: null };
  const jar = await cookies();
  const wanted = Number(jar.get(PROFILE_COOKIE)?.value);
  const active = list.find((p) => p.id === wanted) ?? list[0];
  return { list, active };
}

export function ageOf(birthYear: number): number {
  return Math.max(4, Math.min(15, new Date().getFullYear() - birthYear));
}
