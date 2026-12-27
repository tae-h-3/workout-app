import type { Exercise } from '@/lib/types';
import { kg } from '@/lib/format';

const EZ = 'M70 58H112L136 47L162 69L182 58H208L228 69L254 47L278 58H320';
const PLATES: [number, number, number][] = [[20, 112, 26], [15, 102, 23], [10, 90, 20], [5, 72, 16], [2.5, 58, 12], [1.25, 48, 9]];
const BAR = 20;

export function platesFor(w: number) {
  const out: [number, number, number][] = [];
  let left = (w - BAR) / 2;
  for (const p of PLATES) while (left >= p[0]) { out.push(p); left -= p[0]; }
  return out;
}

/** 지금 무게에 맞는 기구 그림 */
export default function Gear({ ex, w }: { ex: Exercise; w: number }) {
  if (ex.tool === '이지바벨' || ex.tool === '일자바벨') {
    const d = ex.tool === '이지바벨' ? EZ : 'M70 58H320';
    return (
      <div className="gear" aria-hidden="true">
        <svg viewBox="0 0 390 116">
          <defs>
            <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#55555a" /><stop offset=".2" stopColor="#fafafa" /><stop offset=".42" stopColor="#a2a2a7" /><stop offset=".7" stopColor="#5a5a5f" /><stop offset="1" stopColor="#232326" /></linearGradient>
            <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c2c30" /><stop offset=".22" stopColor="#b9b9be" /><stop offset=".5" stopColor="#5f5f64" /><stop offset="1" stopColor="#141416" /></linearGradient>
          </defs>
          <g fill="none" strokeLinejoin="round"><path d={d} stroke="#4a4a4f" strokeWidth="13" /><path d={d} stroke="#a9a9ae" strokeWidth="9" /><path d={d} stroke="#fff" strokeWidth="3" transform="translate(0 -2)" /></g>
          {[[42, 30], [302, 346]].map(([x, cap]) => (
            <g key={x}>
              <rect x={cap} y="34" width="14" height="48" rx="5" fill="url(#m2)" />
              <rect x={x} y="14" width="46" height="88" rx="10" fill="url(#m1)" />
              <rect x={x} y="45" width="46" height="26" fill="#0b0b0c" />
              <text x={x + 23} y="65" textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="700" fontSize="21" fill="#f2f2f3">{kg(w)}</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }
  if (ex.tool === '바벨') {
    const side = platesFor(w);
    const stack = side.map(([k, h, b], i) => <div key={`${k}-${i}`} className="plate" style={{ width: b, height: h }} />);
    const collar = <div className="shaft" style={{ width: 9, height: 36, borderRadius: 3 }} />;
    return (
      <div className="gear" aria-hidden="true" style={{ position: 'relative', justifyContent: 'space-between', padding: '0 34px' }}>
        <div className="shaft" style={{ position: 'absolute', left: 0, right: 0, height: 12 }} />
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'row-reverse', alignItems: 'center', gap: 2 }}>{collar}{stack}</div>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 2 }}>{collar}{stack}</div>
      </div>
    );
  }
  if (ex.tool === '덤벨') {
    const h = 46 + Math.min(w, 40);
    const inner = <div className="head" style={{ width: 30, height: h + 20 }} />;
    const outer = <div className="head out" style={{ width: 26, height: h }} />;
    return <div className="gear" aria-hidden="true">{outer}{inner}<div className="shaft" style={{ width: 84, height: 20 }} />{inner}{outer}</div>;
  }
  if (ex.tool === '맨몸') return <div className="gear" aria-hidden="true"><div className="title" style={{ fontSize: 52 }}>{w ? `+${kg(w)}kg` : '맨몸'}</div></div>;
  const unit = Math.max(5, Math.ceil(w / 50) * 5);
  const on = Math.round(w / unit);
  return <div className="gear" aria-hidden="true"><div>{Array.from({ length: 10 }, (_, i) => <div key={i} className={`slab${i < on ? ' on' : ''}${i === on - 1 ? ' pin' : ''}`} />)}</div></div>;
}

export function loadText(ex: Exercise, w: number) {
  const t = `${kg(w)}kg`;
  if (ex.tool === '케이블' || ex.tool === '머신') return `핀을 ${t}에 꽂기`;
  if (ex.tool === '맨몸') return w ? `맨몸에 ${t} 더하기` : '맨몸으로';
  if (ex.tool === '바벨') {
    const p = platesFor(w).map((x) => x[0]);
    return p.length ? `${BAR}kg 바, 한쪽에 ${p.join(' + ')}kg` : `빈 바 ${BAR}kg`;
  }
  return `${t} ${ex.tool}`;
}
