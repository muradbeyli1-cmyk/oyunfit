"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/catalog";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Xəta baş verdi");
  return data;
}

const AVATARS = ["🦊", "🦄", "🐼", "🐯", "🦁", "🐸", "🐵", "🐧", "🐙", "🦖", "🚀", "🤖"];

function GenderPick({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        { id: "oglan", name: "Oğlan", icon: "👦" },
        { id: "qiz", name: "Qız", icon: "👧" },
      ].map((g) => (
        <button
          type="button"
          key={g.id}
          onClick={() => onChange(g.id)}
          className={`rounded-2xl border-2 p-3 text-lg font-bold transition ${value === g.id ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"}`}
        >
          <span className="mr-2 text-2xl">{g.icon}</span>
          {g.name}
        </button>
      ))}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-base outline-none transition focus:border-indigo-500";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const year = new Date().getFullYear();
  const [f, setF] = useState({ name: "", email: "", password: "", childName: "", gender: "oglan", birthYear: String(year - 8) });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await post(`/api/auth/${mode}`, { ...f, birthYear: Number(f.birthYear) });
      router.push("/panel");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Xəta");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {mode === "register" && (
        <>
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">Valideynin adı</label>
            <input className={inputCls} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Ad Soyad" required />
          </div>
        </>
      )}
      <div>
        <label className="mb-1 block text-sm font-bold text-slate-700">E-poçt</label>
        <input type="email" className={inputCls} value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="ad@mail.az" required />
      </div>
      <div>
        <label className="mb-1 block text-sm font-bold text-slate-700">Şifrə</label>
        <input type="password" className={inputCls} value={f.password} onChange={(e) => set("password", e.target.value)} placeholder="Ən azı 6 simvol" required />
      </div>
      {mode === "register" && (
        <div className="space-y-4 rounded-2xl bg-indigo-50 p-4">
          <div className="font-extrabold text-indigo-700">👧👦 Uşağın məlumatları</div>
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">Uşağın adı</label>
            <input className={inputCls} value={f.childName} onChange={(e) => set("childName", e.target.value)} placeholder="Ad" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">Cins (normativ üçün)</label>
            <GenderPick value={f.gender} onChange={(v) => set("gender", v)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-slate-700">Doğum ili</label>
            <select className={inputCls} value={f.birthYear} onChange={(e) => set("birthYear", e.target.value)}>
              {Array.from({ length: 14 }, (_, i) => year - 3 - i).map((y) => (
                <option key={y} value={y}>
                  {y} ({year - y} yaş)
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
      {err && <div className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-600">{err}</div>}
      <button disabled={busy} className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-pink-500 py-3 text-lg font-extrabold text-white shadow-lg transition hover:scale-[1.02] disabled:opacity-60">
        {busy ? "Gözləyin..." : mode === "login" ? "Daxil ol" : "Qeydiyyatdan keç"}
      </button>
    </form>
  );
}

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await post("/api/auth/logout", {});
        router.push("/");
        router.refresh();
      }}
      className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-200"
    >
      Çıxış
    </button>
  );
}

export function PanelNav({ items }: { items: { href: string; label: string; icon: string }[] }) {
  const path = usePathname();
  return (
    <>
      {items.map((it) => {
        const active = it.href === "/panel" ? path === "/panel" : path.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-bold transition max-md:flex-col max-md:gap-0 max-md:px-2 max-md:py-1.5 max-md:text-[11px] ${active ? "bg-indigo-600 text-white shadow" : "text-slate-600 hover:bg-indigo-50"}`}
          >
            <span className="text-xl">{it.icon}</span>
            {it.label}
          </Link>
        );
      })}
    </>
  );
}

export function ProfileSwitcher({ profiles, activeId }: { profiles: { id: number; name: string; avatar: string }[]; activeId: number | null }) {
  const router = useRouter();
  if (profiles.length === 0) return null;
  return (
    <select
      value={activeId ?? ""}
      onChange={async (e) => {
        await post("/api/profiles", { op: "select", id: Number(e.target.value) });
        router.refresh();
      }}
      className="rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-slate-700"
      aria-label="Profil seç"
    >
      {profiles.map((p) => (
        <option key={p.id} value={p.id}>
          {p.avatar} {p.name}
        </option>
      ))}
    </select>
  );
}

type P = { id: number; name: string; gender: string; birthYear: number; avatar: string; coins: number };

export function ProfileManager({ profiles, activeId, openNew }: { profiles: P[]; activeId: number | null; openNew: boolean }) {
  const router = useRouter();
  const year = new Date().getFullYear();
  const [editing, setEditing] = useState<number | "new" | null>(openNew ? "new" : null);
  const [f, setF] = useState({ name: "", gender: "oglan", birthYear: year - 8, avatar: AVATARS[0] });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  function startEdit(p: P | null) {
    setErr("");
    if (p) {
      setF({ name: p.name, gender: p.gender, birthYear: p.birthYear, avatar: p.avatar });
      setEditing(p.id);
    } else {
      setF({ name: "", gender: "oglan", birthYear: year - 8, avatar: AVATARS[0] });
      setEditing("new");
    }
  }
  async function save() {
    setBusy(true);
    setErr("");
    try {
      await post("/api/profiles", editing === "new" ? { op: "create", ...f } : { op: "update", id: editing, ...f });
      setEditing(null);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Xəta");
    } finally {
      setBusy(false);
    }
  }
  async function remove(p: P) {
    if (!confirm(`«${p.name}» profili və bütün nəticələri silinsin?`)) return;
    await post("/api/profiles", { op: "delete", id: p.id });
    router.refresh();
  }
  async function select(p: P) {
    await post("/api/profiles", { op: "select", id: p.id });
    router.refresh();
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        {profiles.map((p) => (
          <div key={p.id} className={`rounded-3xl border-2 bg-white p-5 shadow-sm ${p.id === activeId ? "border-indigo-500" : "border-transparent"}`}>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-4xl">{p.avatar}</div>
              <div className="flex-1">
                <div className="text-lg font-extrabold">{p.name}</div>
                <div className="text-sm text-slate-500">
                  {p.gender === "qiz" ? "👧 Qız" : "👦 Oğlan"} · {year - p.birthYear} yaş
                </div>
                <div className="text-sm font-bold text-amber-600">🪙 {p.coins}</div>
              </div>
              {p.id === activeId && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700">Aktiv</span>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {p.id !== activeId && (
                <button onClick={() => select(p)} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-bold text-white">Seç</button>
              )}
              <button onClick={() => startEdit(p)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700">Düzəlt</button>
              <button onClick={() => remove(p)} className="rounded-lg bg-rose-50 px-3 py-1.5 text-sm font-bold text-rose-600">Sil</button>
            </div>
          </div>
        ))}
        {profiles.length < 5 && editing === null && (
          <button onClick={() => startEdit(null)} className="flex min-h-36 items-center justify-center rounded-3xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 text-lg font-extrabold text-indigo-600 hover:bg-indigo-50">
            ➕ Yeni profil əlavə et
          </button>
        )}
      </div>

      {editing !== null && (
        <div className="mt-6 max-w-lg space-y-4 rounded-3xl bg-white p-6 shadow">
          <div className="text-lg font-extrabold">{editing === "new" ? "Yeni profil" : "Profili düzəlt"}</div>
          <div>
            <label className="mb-1 block text-sm font-bold">Ad</label>
            <input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold">Cins</label>
            <GenderPick value={f.gender} onChange={(v) => setF({ ...f, gender: v })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold">Doğum ili</label>
            <select className={inputCls} value={f.birthYear} onChange={(e) => setF({ ...f, birthYear: Number(e.target.value) })}>
              {Array.from({ length: 30 }, (_, i) => year - 3 - i).map((y) => (
                <option key={y} value={y}>{y} ({year - y} yaş)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold">Avatar</label>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((a) => (
                <button key={a} type="button" onClick={() => setF({ ...f, avatar: a })} className={`h-12 w-12 rounded-xl text-2xl ${f.avatar === a ? "bg-indigo-500 ring-2 ring-indigo-300" : "bg-slate-100"}`}>{a}</button>
              ))}
            </div>
          </div>
          {err && <div className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-600">{err}</div>}
          <div className="flex gap-3">
            <button disabled={busy} onClick={save} className="rounded-xl bg-indigo-600 px-6 py-2.5 font-bold text-white disabled:opacity-60">Yadda saxla</button>
            <button onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-6 py-2.5 font-bold text-slate-600">Ləğv et</button>
          </div>
        </div>
      )}
    </div>
  );
}

type NormRow = Record<string, { mean: number; sd: number }>;

export function NormTable({
  gender,
  rows,
  editable,
  highlightAge,
}: {
  gender: string;
  rows: Record<number, NormRow>;
  editable: boolean;
  highlightAge: number | null;
}) {
  const router = useRouter();
  const [edit, setEdit] = useState<number | null>(null);
  const [vals, setVals] = useState<NormRow>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const ages = Object.keys(rows).map(Number).sort((a, b) => a - b);

  async function save(age: number) {
    setBusy(true);
    try {
      for (const c of CATEGORIES) {
        const v = vals[c.id];
        const res = await fetch("/api/norms", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ age, gender, skill: c.id, mean: Number(v.mean), sd: Number(v.sd) }),
        });
        if (!res.ok) throw new Error((await res.json()).error);
      }
      setEdit(null);
      setMsg("Yadda saxlanıldı ✔");
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Xəta");
    } finally {
      setBusy(false);
    }
  }
  async function reset() {
    if (!confirm("Bütün normativlər standart dəyərlərə qaytarılsın?")) return;
    await fetch("/api/norms", { method: "DELETE" });
    setMsg("Standart dəyərlər bərpa olundu ✔");
    router.refresh();
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className="px-4 py-3 font-extrabold">Yaş</th>
              {CATEGORIES.map((c) => (
                <th key={c.id} className="px-3 py-3 font-extrabold" style={{ color: c.color }}>{c.icon} {c.name}</th>
              ))}
              {editable && <th className="px-3 py-3" />}
            </tr>
          </thead>
          <tbody>
            {ages.map((age) => (
              <tr key={age} className={`border-t border-slate-100 ${highlightAge === age ? "bg-indigo-50" : ""}`}>
                <td className="px-4 py-2.5 font-bold">{age === 15 ? "15+" : age} {highlightAge === age && <span className="ml-1 rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] text-white">sizin</span>}</td>
                {CATEGORIES.map((c) => (
                  <td key={c.id} className="px-3 py-2.5">
                    {edit === age ? (
                      <div className="flex gap-1">
                        <input type="number" step="0.1" className="w-16 rounded border px-1 py-0.5" value={vals[c.id]?.mean ?? 0} onChange={(e) => setVals({ ...vals, [c.id]: { ...vals[c.id], mean: Number(e.target.value) } })} />
                        <input type="number" step="0.1" className="w-14 rounded border px-1 py-0.5" value={vals[c.id]?.sd ?? 0} onChange={(e) => setVals({ ...vals, [c.id]: { ...vals[c.id], sd: Number(e.target.value) } })} />
                      </div>
                    ) : (
                      <span><b>{rows[age][c.id].mean.toFixed(1)}</b> <span className="text-slate-400">± {rows[age][c.id].sd.toFixed(1)}</span></span>
                    )}
                  </td>
                ))}
                {editable && (
                  <td className="px-3 py-2.5 text-right">
                    {edit === age ? (
                      <span className="flex gap-1">
                        <button disabled={busy} onClick={() => save(age)} className="rounded bg-indigo-600 px-2 py-1 text-xs font-bold text-white">Saxla</button>
                        <button onClick={() => setEdit(null)} className="rounded bg-slate-100 px-2 py-1 text-xs font-bold">Ləğv</button>
                      </span>
                    ) : (
                      <button onClick={() => { setEdit(age); setVals(JSON.parse(JSON.stringify(rows[age]))); setMsg(""); }} className="rounded bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">Düzəlt</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editable && (
        <div className="mt-3 flex items-center gap-3 text-sm">
          <button onClick={reset} className="rounded-lg bg-rose-50 px-3 py-1.5 font-bold text-rose-600">Standart dəyərlərə qaytar</button>
          {msg && <span className="font-semibold text-emerald-600">{msg}</span>}
        </div>
      )}
    </div>
  );
}

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="no-print rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
      🖨️ Çap et / PDF
    </button>
  );
}
