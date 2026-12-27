import { useEffect, useRef, useState } from 'react';

export interface Point { t: number; v: number; label: string }

/** 마지막 점만 빨갛게 강조하는 꺾은선 그래프. 가로 위치는 실제 날짜 간격을 따른다. */
export default function Chart({ points, unit, label, even }: { points: Point[]; unit: string; label: string; even?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(390);
  useEffect(() => {
    if (!box.current) return;
    const o = new ResizeObserver(([e]) => setW(e.contentRect.width));
    o.observe(box.current);
    return () => o.disconnect();
  }, []);
  const [t0, t1] = [points[0].t, points[points.length - 1].t];
  const vs = points.map((p) => p.v);
  const [lo, hi] = [Math.min(...vs), Math.max(...vs)];
  const [L, R, T, B] = [36, w - 36, 52, 160];
  const at = points.map((p, i) => {
    const f = points.length < 2 ? 0 : even || t1 === t0 ? i / (points.length - 1) : (p.t - t0) / (t1 - t0);
    return { ...p, x: L + f * (R - L), y: hi === lo ? (T + B) / 2 : B - ((p.v - lo) / (hi - lo)) * (B - T) };
  });
  const line = at.map((p) => `${p.x},${p.y}`).join(' ');
  const end = at[at.length - 1];
  const num = { fontFamily: 'Barlow Condensed', fontWeight: 700 } as const;
  const show = (v: number) => (+v.toFixed(1)).toLocaleString('ko-KR');
  return (
    <div ref={box} style={{ margin: '8px -20px 0' }}>
      <svg role="img" aria-label={label} width={w} height={222} viewBox={`0 0 ${w} 222`} style={{ display: 'block' }}>
        <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9b9be" stopOpacity=".6" /><stop offset="1" stopColor="#b9b9be" stopOpacity=".03" /></linearGradient></defs>
        {at.length > 1 && <polygon points={`${at[0].x},190 ${line} ${end.x},190`} fill="url(#fill)" />}
        <path d={`M20 190H${w - 20}`} stroke="#5c5c62" strokeWidth="2" />
        <polyline points={line} fill="none" stroke="#f2f2f3" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        {at.slice(0, -1).map((p, i) => at.length <= 16 && <circle key={i} cx={p.x} cy={p.y} r="5" fill="#f2f2f3" />)}
        <circle cx={end.x} cy={end.y} r="11" fill="#ff4552" /><circle cx={end.x} cy={end.y} r="4" fill="#0b0b0c" />
        {at.length > 1 && <text x={22} y={at[0].y - 16} fontSize="22" fill="#f2f2f3" {...num}>{show(at[0].v)}<tspan fontSize="13">{unit}</tspan></text>}
        <text x={at.length > 1 ? w - 20 : end.x + 22} y={end.y - 20} textAnchor={at.length > 1 ? 'end' : 'start'} fontSize="34" fill="#ff4552" {...num}>{show(end.v)}<tspan fontSize="18">{unit}</tspan></text>
        <g fontSize="14" fontWeight="600" fill="#f2f2f3"><text x="22" y="213">{at[0].label}</text>{at.length > 1 && <text x={w - 22} y="213" textAnchor="end">{end.label}</text>}</g>
      </svg>
    </div>
  );
}
