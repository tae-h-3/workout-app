import { useState } from 'react';
import type { Data } from '@/lib/types';
import { Tabs, U } from '@/components/ui';
import Chart from '@/components/Chart';
import { dayText, parseYmd, ymd } from '@/lib/format';
import { growthText, history, monthSetsByPart, oneRepMax } from '@/lib/stats';

const FILL: Record<string, React.CSSProperties> = {
  팔: { background: 'var(--chrome)', color: 'var(--bg)' }, 가슴: { background: 'linear-gradient(180deg, #8c8c92, #5a5a60)' },
  등: { background: 'linear-gradient(180deg, #67676d, #414146)' }, 하체: { background: 'linear-gradient(180deg, #4b4b50, #2a2a2e)' },
  어깨: { background: '#1c1c1f', border: '1px dashed #b4b4ba' },
};

export default function Growth({ d }: { d: Data }) {
  const done = [...new Set(d.sessions.flatMap((s) => s.items.map((i) => i.ex)))];
  const names = [...new Set([...d.routines.flatMap((r) => r.items.map((i) => i.ex)), ...done])];
  const [pick, setPick] = useState('');
  const [by, setBy] = useState<'top' | 'volume'>('top');
  const ex = names.includes(pick) ? pick : names.find((n) => done.includes(n)) ?? names[0] ?? '';
  const h = history(d, ex);
  const [a, b] = growthText(h);
  const parts = monthSetsByPart(d, ymd().slice(0, 7));
  const max = parts[0]?.[1] ?? 1;
  return (
    <div className="page nav">
      <header className="hero" style={{ paddingBottom: 10 }}>
        <label htmlFor="ex" style={{ fontWeight: 600, fontSize: 15 }}>어떤 운동을 볼까요?</label>
        <select id="ex" className="field" style={{ margin: '6px 0 16px' }} value={ex} onChange={(e) => setPick(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select>
        <h1 className="title" style={{ fontSize: 38 }}>{a}<br />{b}</h1>
        {h.length > 0 ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
              <button type="button" className="chip" aria-pressed={by === 'top'} onClick={() => setBy('top')}>최고 무게</button>
              <button type="button" className="chip" aria-pressed={by === 'volume'} onClick={() => setBy('volume')}>든 총 무게</button>
            </div>
            <Chart unit="kg" points={h.map((x) => ({ t: parseYmd(x.date).getTime(), v: x[by], label: dayText(x.date) }))} label={`${ex} ${by === 'top' ? '최고 무게' : '든 총 무게'} 그래프, ${dayText(h[0].date)} ${h[0][by]}kg에서 ${dayText(h[h.length - 1].date)} ${h[h.length - 1][by]}kg`} />
          </>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 390 200" style={{ display: 'block', width: 'calc(100% + 40px)', margin: '8px -20px 0' }}>
            <path d="M20 170H370" stroke="#5c5c62" strokeWidth="2" />
            <path d="M50 138L120 116L190 98L260 66L340 34" fill="none" stroke="#6e6e75" strokeWidth="3" strokeDasharray="3 11" strokeLinecap="round" />
            <circle cx="50" cy="138" r="12" fill="#ff4552" /><text x="72" y="156" fill="#ff4552" fontSize="15" fontWeight="600">첫 기록 자리</text>
          </svg>
        )}
      </header>
      <section className="body">
        {h.length < 2 && (
          <div style={{ display: 'grid', gap: 8, paddingBottom: 10 }}>
            <h2 style={{ fontSize: 22 }}>두 번만 기록하면 선이 이어져요</h2>
            <p style={{ color: 'var(--soft)', fontSize: 17 }}>같은 운동을 두 번 저장하면 무게가 얼마나 늘었는지 그래프로 보여줘요.</p>
            {!d.sessions.length && <a className="btn red" href="#/" style={{ marginTop: 10 }}>첫 운동 하러 가기</a>}
          </div>
        )}
        {h.length > 0 && <div className="row" style={{ minHeight: 50 }}><b>1회 최대 무게 예상</b><span className="num" style={{ fontSize: 28 }}>{Math.round(oneRepMax(h[h.length - 1].sets))}<U>kg</U></span></div>}
        {parts.length > 0 && (
          <div className="line" style={{ paddingTop: 14 }}>
            <h2 style={{ marginBottom: 8 }}>이번 달 부위별 세트</h2>
            {parts.map(([p, n]) => (
              <div key={p} style={{ display: 'grid', gridTemplateColumns: '52px 1fr', alignItems: 'center', fontWeight: 600, marginBottom: 8 }}>
                <span>{p}</span><div style={{ width: `${(n / max) * 100}%`, minWidth: 44, height: 30, borderRadius: 4, display: 'flex', alignItems: 'center', paddingLeft: 10, ...FILL[p] }}>{n}</div>
              </div>
            ))}
          </div>
        )}
      </section>
      <Tabs on="growth" />
    </div>
  );
}
