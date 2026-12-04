type Series = { name: string; color: string; values: (number | null)[]; dashed?: boolean };

export function RadarChart({ labels, series, size = 340 }: { labels: string[]; series: Series[]; size?: number }) {
  const c = size / 2;
  const R = size / 2 - 52;
  const n = labels.length;
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = (R * Math.max(0, Math.min(100, v))) / 100;
    return [c + r * Math.cos(a), c + r * Math.sin(a)] as const;
  };
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-sm">
      {[20, 40, 60, 80, 100].map((lv) => (
        <polygon
          key={lv}
          points={Array.from({ length: n }, (_, i) => pt(i, lv).join(",")).join(" ")}
          fill={lv === 100 ? "#f8fafc" : "none"}
          stroke="#e2e8f0"
        />
      ))}
      {labels.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#e2e8f0" />;
      })}
      {series.map((s) => (
        <g key={s.name}>
          <polygon
            points={s.values.map((v, i) => pt(i, v ?? 0).join(",")).join(" ")}
            fill={s.color}
            fillOpacity={s.dashed ? 0.08 : 0.25}
            stroke={s.color}
            strokeWidth={2.5}
            strokeDasharray={s.dashed ? "6 4" : undefined}
          />
          {!s.dashed &&
            s.values.map((v, i) => {
              const [x, y] = pt(i, v ?? 0);
              return <circle key={i} cx={x} cy={y} r={4} fill={s.color} />;
            })}
        </g>
      ))}
      {labels.map((l, i) => {
        const a = (Math.PI * 2 * i) / n - Math.PI / 2;
        const x = c + (R + 26) * Math.cos(a);
        const y = c + (R + 26) * Math.sin(a);
        return (
          <text key={l} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="13" fontWeight="700" fill="#334155">
            {l}
          </text>
        );
      })}
    </svg>
  );
}

export function LineChart({
  labels,
  series,
  height = 220,
}: {
  labels: string[];
  series: Series[];
  height?: number;
}) {
  const W = 640;
  const H = height;
  const pad = { l: 34, r: 12, t: 12, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const x = (i: number) => pad.l + (labels.length <= 1 ? iw / 2 : (iw * i) / (labels.length - 1));
  const y = (v: number) => pad.t + ih - (ih * v) / 100;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {[0, 25, 50, 75, 100].map((g) => (
        <g key={g}>
          <line x1={pad.l} x2={W - pad.r} y1={y(g)} y2={y(g)} stroke="#e2e8f0" />
          <text x={pad.l - 6} y={y(g)} textAnchor="end" dominantBaseline="middle" fontSize="10" fill="#94a3b8">
            {g}
          </text>
        </g>
      ))}
      {labels.map((l, i) =>
        i % Math.ceil(labels.length / 8) === 0 || i === labels.length - 1 ? (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b">
            {l}
          </text>
        ) : null,
      )}
      {series.map((s) => {
        const pts = s.values.map((v, i) => (v === null ? null : ([x(i), y(v)] as const))).filter((p): p is readonly [number, number] => p !== null);
        return (
          <g key={s.name}>
            {pts.length > 1 && (
              <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={s.color} strokeWidth={s.dashed ? 2 : 3} strokeDasharray={s.dashed ? "6 4" : undefined} strokeLinejoin="round" strokeLinecap="round" />
            )}
            {!s.dashed && pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3.5} fill={s.color} />)}
          </g>
        );
      })}
    </svg>
  );
}

export function BarChart({
  labels,
  values,
  color = "#6366f1",
  unit = "",
  height = 160,
}: {
  labels: string[];
  values: number[];
  color?: string;
  unit?: string;
  height?: number;
}) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end justify-between gap-2" style={{ height }}>
      {values.map((v, i) => (
        <div key={i} className="flex h-full flex-1 flex-col items-center justify-end">
          <div className="mb-1 text-xs font-bold text-slate-600">{v > 0 ? `${v}${unit}` : ""}</div>
          <div className="w-full max-w-10 rounded-t-lg" style={{ height: `${(v / max) * 78}%`, minHeight: v > 0 ? 4 : 2, background: v > 0 ? color : "#e2e8f0" }} />
          <div className="mt-1 text-[11px] font-semibold text-slate-500">{labels[i]}</div>
        </div>
      ))}
    </div>
  );
}
