"use client";
import { useEffect, useState } from "react";

const EXERCISES = [
  { icon: "🤸", name: "Sıçrayış (Jumping Jack)", tip: "Əlləri yuxarı qaldırıb ayaqları açaraq tullan." },
  { icon: "🏋️", name: "Çömelmə", tip: "Kürəyini düz saxla, oturur kimi aşağı enib qalx." },
  { icon: "🧘", name: "Plank", tip: "Dirsəklərin üstündə bədənini düz xətt kimi saxla." },
  { icon: "🏃", name: "Yerində qaçış", tip: "Dizlərini yuxarı qaldıraraq yerində qaç." },
  { icon: "🦵", name: "Hücum addımı", tip: "Bir ayağı irəli ataraq dizlərini əy, sonra dəyişdir." },
  { icon: "🐻", name: "Ayı yerişi", tip: "Əl və ayaqların üstündə dörd ayaqla irəli get." },
  { icon: "🦘", name: "Kenquru tullanışı", tip: "İki ayaqla yerindən yuxarı sıçra." },
  { icon: "🌬️", name: "Dərin nəfəs", tip: "Burundan nəfəs al, ağızdan yavaş-yavaş ver." },
];
const WORK = 30;
const REST = 10;

export default function Fitness() {
  const [running, setRunning] = useState(false);
  const [idx, setIdx] = useState(0);
  const [resting, setResting] = useState(false);
  const [left, setLeft] = useState(WORK);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((l) => {
        if (l > 1) return l - 1;
        if (!resting) {
          if (idx + 1 >= EXERCISES.length) {
            setRunning(false);
            setFinished(true);
            return 0;
          }
          setResting(true);
          return REST;
        }
        setResting(false);
        setIdx((i) => i + 1);
        return WORK;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, resting, idx]);

  function start() {
    setIdx(0);
    setResting(false);
    setLeft(WORK);
    setFinished(false);
    setRunning(true);
  }
  const ex = EXERCISES[idx];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 p-8 text-center text-white shadow-lg">
        {!running && !finished && (
          <>
            <div className="text-7xl">💪</div>
            <h2 className="mt-3 text-2xl font-black">Gündəlik 7 dəqiqəlik fitness</h2>
            <p className="mt-1 text-emerald-100">{EXERCISES.length} hərəkət · {WORK} san. məşq + {REST} san. istirahət</p>
            <button onClick={start} className="mt-6 rounded-2xl bg-amber-400 px-10 py-3 text-lg font-extrabold text-slate-900 shadow-lg hover:scale-105">▶ Başla</button>
          </>
        )}
        {running && (
          <>
            <div className="text-sm font-bold text-emerald-100">{resting ? "İstirahət" : `Hərəkət ${idx + 1} / ${EXERCISES.length}`}</div>
            <div className="my-2 text-8xl">{resting ? "😮‍💨" : ex.icon}</div>
            <div className="text-2xl font-black">{resting ? `Növbəti: ${EXERCISES[idx + 1]?.name ?? ""}` : ex.name}</div>
            {!resting && <p className="mt-1 text-emerald-100">{ex.tip}</p>}
            <div className="mx-auto mt-4 flex h-28 w-28 items-center justify-center rounded-full bg-white/20 text-5xl font-black ring-4 ring-white/40">{left}</div>
            <button onClick={() => setRunning(false)} className="mt-5 rounded-xl bg-white/20 px-5 py-2 font-bold">⏸ Dayandır</button>
          </>
        )}
        {!running && finished && (
          <>
            <div className="text-7xl">🎉</div>
            <h2 className="mt-3 text-2xl font-black">Əla! Məşq tamamlandı</h2>
            <button onClick={start} className="mt-6 rounded-2xl bg-amber-400 px-8 py-3 font-extrabold text-slate-900">🔁 Yenidən</button>
          </>
        )}
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-lg font-black">Hərəkətlər</h3>
        <div className="space-y-2">
          {EXERCISES.map((e, i) => (
            <div key={e.name} className={`flex items-center gap-3 rounded-2xl p-3 ${running && i === idx && !resting ? "bg-emerald-50 ring-2 ring-emerald-400" : "bg-slate-50"}`}>
              <span className="text-3xl">{e.icon}</span>
              <div>
                <div className="font-extrabold">{e.name}</div>
                <div className="text-xs text-slate-500">{e.tip}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
