import { db } from "@/db";
import { norms, users } from "@/db/schema";
import { count } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";

export const SKILLS = ["diqqet", "yaddas", "mentiq", "vizual", "sozlu"] as const;
export const GENDERS = [
  { id: "oglan", name: "Oğlan", icon: "👦" },
  { id: "qiz", name: "Qız", icon: "👧" },
] as const;
export const AGES = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

const BASE: Record<string, number> = { diqqet: 40, yaddas: 38, mentiq: 34, vizual: 37, sozlu: 36 };
const GROWTH: Record<string, number> = { diqqet: 3.4, yaddas: 3.2, mentiq: 3.8, vizual: 3.3, sozlu: 3.6 };
const GENDER_ADJ: Record<string, Record<string, number>> = {
  oglan: { diqqet: -1.5, yaddas: -1, mentiq: 1.2, vizual: 2, sozlu: -2.5 },
  qiz: { diqqet: 2, yaddas: 2, mentiq: -0.6, vizual: -2, sozlu: 3 },
};

export function defaultNorm(age: number, gender: string, skill: string) {
  const mean = BASE[skill] + GROWTH[skill] * (age - 4) + (GENDER_ADJ[gender]?.[skill] ?? 0);
  const sd = 11 + (age < 7 ? 1.5 : 0) - (age > 12 ? 0.5 : 0);
  return { mean: Math.round(Math.min(92, mean) * 10) / 10, sd: Math.round(sd * 10) / 10 };
}

let seeded = false;
export async function ensureSeed() {
  if (seeded) return;
  const [{ n }] = await db.select({ n: count() }).from(norms);
  if (n === 0) {
    const rows: { age: number; gender: string; skill: string; mean: number; sd: number }[] = [];
    for (const age of AGES)
      for (const gd of GENDERS)
        for (const skill of SKILLS) rows.push({ age, gender: gd.id, skill, ...defaultNorm(age, gd.id, skill) });
    await db.insert(norms).values(rows).onConflictDoNothing();
  }
  const [{ u }] = await db.select({ u: count() }).from(users);
  if (u === 0) {
    await db
      .insert(users)
      .values({
        name: "Administrator",
        email: "admin@oyunfit.az",
        passwordHash: hashPassword("admin123"),
        role: "admin",
      })
      .onConflictDoNothing();
  }
  seeded = true;
}

// Standart normal paylanma funksiyası (Abramowitz-Stegun)
export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

export function zScore(value: number, mean: number, sd: number) {
  return (value - mean) / (sd || 1);
}

export function percentile(value: number, mean: number, sd: number) {
  return Math.max(1, Math.min(99, Math.round(normalCdf(zScore(value, mean, sd)) * 100)));
}

export function levelLabel(z: number): { label: string; color: string } {
  if (z < -1.28) return { label: "İnkişaf etdirilməlidir", color: "#ef4444" };
  if (z < -0.5) return { label: "Ortadan aşağı", color: "#f97316" };
  if (z < 0.5) return { label: "Orta", color: "#eab308" };
  if (z < 1.28) return { label: "Yaxşı", color: "#22c55e" };
  return { label: "Əla", color: "#059669" };
}

export function genderName(g: string) {
  return g === "qiz" ? "Qız" : "Oğlan";
}
