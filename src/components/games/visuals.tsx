"use client";
import type { CSSProperties } from "react";
import type { ShapeType } from "./utils";

export function Shape({
  type,
  color,
  size = 56,
  rotate = 0,
}: {
  type: ShapeType;
  color: string;
  size?: number;
  rotate?: number;
}) {
  const s = 100;
  let el;
  switch (type) {
    case "circle":
      el = <circle cx="50" cy="50" r="40" fill={color} />;
      break;
    case "square":
      el = <rect x="12" y="12" width="76" height="76" rx="8" fill={color} />;
      break;
    case "triangle":
      el = <polygon points="50,10 92,88 8,88" fill={color} />;
      break;
    case "star":
      el = (
        <polygon
          points="50,6 62,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 38,38"
          fill={color}
        />
      );
      break;
    case "diamond":
      el = <polygon points="50,4 94,50 50,96 6,50" fill={color} />;
      break;
    default:
      el = <polygon points="25,8 75,8 98,50 75,92 25,92 2,50" fill={color} />;
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${s} ${s}`} style={{ transform: `rotate(${rotate}deg)` }}>
      {el}
    </svg>
  );
}

/** Xanalı fiqur (poliomino / naxış) */
export function Cells({
  cells,
  rows,
  cols,
  size = 22,
  color = "#6366f1",
  bg = "#e2e8f0",
}: {
  cells: [number, number][];
  rows: number;
  cols: number;
  size?: number;
  color?: string;
  bg?: string;
}) {
  const set = new Set(cells.map(([r, c]) => `${r},${c}`));
  const style: CSSProperties = {
    display: "grid",
    gridTemplateColumns: `repeat(${cols}, ${size}px)`,
    gap: 2,
  };
  const out = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      out.push(
        <div
          key={`${r}-${c}`}
          style={{
            width: size,
            height: size,
            borderRadius: 4,
            background: set.has(`${r},${c}`) ? color : bg,
          }}
        />,
      );
  return <div style={style}>{out}</div>;
}

/** İzometrik kublar: heights[x][y], x+y kiçik olan uzaqdadır */
export function IsoCubes({ heights }: { heights: number[][] }) {
  const W = 22;
  const H = 22;
  const cubes: { x: number; y: number; z: number }[] = [];
  heights.forEach((row, x) => row.forEach((h, y) => { for (let z = 0; z < h; z++) cubes.push({ x, y, z }); }));
  cubes.sort((a, b) => a.x + a.y - (b.x + b.y) || a.z - b.z);
  const maxH = Math.max(...heights.flat(), 1);
  const n = heights.length;
  const width = (n * 2 + 1) * W;
  const height = n * W + maxH * H + W * 2;
  const ox = width / 2;
  const oy = maxH * H + 6;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {cubes.map((c, i) => {
        const sx = ox + (c.x - c.y) * W;
        const sy = oy + (c.x + c.y) * (W / 2) - c.z * H;
        const top = `${sx},${sy} ${sx + W},${sy + W / 2} ${sx},${sy + W} ${sx - W},${sy + W / 2}`;
        const left = `${sx - W},${sy + W / 2} ${sx},${sy + W} ${sx},${sy + W + H} ${sx - W},${sy + W / 2 + H}`;
        const right = `${sx},${sy + W} ${sx + W},${sy + W / 2} ${sx + W},${sy + W / 2 + H} ${sx},${sy + W + H}`;
        return (
          <g key={i} stroke="#1e293b" strokeWidth="1" strokeLinejoin="round">
            <polygon points={left} fill="#f59e0b" />
            <polygon points={right} fill="#b45309" />
            <polygon points={top} fill="#fcd34d" />
          </g>
        );
      })}
    </svg>
  );
}

export function HandSvg({
  hand,
  palm,
  rotate,
  size = 130,
}: {
  hand: "sag" | "sol";
  palm: boolean;
  rotate: number;
  size?: number;
}) {
  const thumbLeft = (hand === "sag") !== palm;
  const skin = palm ? "#fcd5b0" : "#f5c196";
  return (
    <svg width={size} height={size} viewBox="0 0 100 110" style={{ transform: `rotate(${rotate}deg)` }}>
      <g transform={thumbLeft ? "" : "translate(100 0) scale(-1 1)"} stroke="#92400e" strokeWidth="1.5">
        <ellipse cx="14" cy="72" rx="8" ry="19" transform="rotate(-35 14 72)" fill={skin} />
        <rect x="26" y="12" width="11" height="52" rx="5.5" fill={skin} />
        <rect x="39" y="5" width="11" height="58" rx="5.5" fill={skin} />
        <rect x="52" y="9" width="11" height="55" rx="5.5" fill={skin} />
        <rect x="65" y="20" width="10" height="44" rx="5" fill={skin} />
        <rect x="26" y="52" width="49" height="50" rx="14" fill={skin} />
        {palm ? (
          <path d="M36 70 Q50 82 66 68 M40 84 Q52 90 62 82" fill="none" strokeWidth="1.5" />
        ) : (
          <g fill="#fff" strokeWidth="1">
            <ellipse cx="31.5" cy="17" rx="4" ry="5" />
            <ellipse cx="44.5" cy="10" rx="4" ry="5" />
            <ellipse cx="57.5" cy="14" rx="4" ry="5" />
            <ellipse cx="70" cy="25" rx="3.6" ry="4.6" />
          </g>
        )}
      </g>
    </svg>
  );
}
