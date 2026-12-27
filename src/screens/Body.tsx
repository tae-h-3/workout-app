import { useState } from 'react';
import type { BodyKey, Data } from '@/lib/types';
import { Tabs, U, toast } from '@/components/ui';
import Chart from '@/components/Chart';
import { dayText, parseYmd, ymd } from '@/lib/format';
import { getData, setData, update } from '@/lib/store';

const M: { k: BodyKey; name: string; unit: string; max: number }[] = [
  { k: 'weight', name: '체중', unit: 'kg', max: 400 }, { k: 'muscle', name: '골격근량', unit: 'kg', max: 200 }, { k: 'fat', name: '체지방률', unit: '%', max: 80 },
];

export default function Body({ d }: { d: Data }) {
  const today = ymd();
  const logs = [...d.body].sort((a, b) => a.date.localeCompare(b.date));
  const saved = logs.find((x) => x.date === today);
  const [key, setKey] = useState<BodyKey>('weight');
  const [text, setText] = useState<Record<BodyKey, string>>(() => ({ weight: String(saved?.weight ?? ''), muscle: String(saved?.muscle ?? ''), fat: String(saved?.fat ?? '') }));
  const m = M.find((x) => x.k === key)!;
  const parse = (k: BodyKey) => { const n = Number(text[k].replace(',', '.')); return text[k].trim() && n > 0 && n <= M.find((x) => x.k === k)!.max ? n : undefined; };
  const past = (k: BodyKey) => logs.filter((x) => x.date !== today && x[k] !== undefined);
  const typed = parse(key);
  const points = [...past(key).map((x) => ({ date: x.date, v: x[key]! })), ...(typed ? [{ date: today, v: typed }] : [])].slice(-12);
  const end = points.at(-1);
  const prev = points.at(-2);
  const diff = end && prev ? +(end.v - prev.v).toFixed(1) : null;
  const bad = M.filter((x) => text[x.k].trim() && parse(x.k) === undefined);
  const values = M.map((x) => [x.k, parse(x.k)] as const).filter(([, v]) => v !== undefined);
  const save = () => {
    if (bad.length) return toast(`${bad.map((x) => x.name).join(', ')} 숫자를 확인해 주세요`);
    update((x) => { x.body = [...x.body.filter((y) => y.date !== today), ...(values.length ? [{ date: today, ...Object.fromEntries(values) }] : [])]; });
    toast('오늘 날짜로 저장했어요');
  };
  return (
    <div className="page nav">
      <header className="hero" style={{ paddingBottom: 8 }}>
        <h1 className="title">내 몸 변화</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 12 }}>{M.map((x) => <button key={x.k} type="button" className="chip" aria-pressed={x.k === key} onClick={() => setKey(x.k)}>{x.name}</button>)}</div>
        {end ? (
          <>
            <div className="row" style={{ marginTop: 14, alignItems: 'baseline' }}>
              <div className="num" style={{ fontSize: 78, lineHeight: .9 }}>{end.v.toFixed(1)}<span style={{ fontSize: 32 }}> {m.unit}</span></div>
              {diff !== null && <div style={{ fontWeight: 600, textAlign: 'right' }}>지난번보다<br /><span className="hot" style={{ fontSize: 18 }}>{diff > 0 ? '+' : diff < 0 ? '−' : ''}{Math.abs(diff).toFixed(1)}{m.unit === '%' ? '%p' : m.unit}</span></div>}
            </div>
            {points.length > 1 && <Chart unit={m.unit} points={points.map((p) => ({ t: parseYmd(p.date).getTime(), v: p.v, label: p.date === today ? '오늘' : dayText(p.date) }))} label={`${m.name} 변화 그래프, ${points[0].v}${m.unit}에서 ${end.v}${m.unit}`} />}
          </>
        ) : <p style={{ color: 'var(--soft)', fontSize: 17, padding: '28px 0 20px' }}>아래에 {m.name}을 적고 저장하면 여기에 변화가 그려져요.</p>}
      </header>
      <section className="body">
        <h2 style={{ marginBottom: 6 }}>오늘 기록</h2>
        {M.map((x) => {
          const last = past(x.k).at(-1)?.[x.k];
          return (
            <div key={x.k} className="row line" style={{ minHeight: 60 }}>
              <label htmlFor={x.k} style={{ fontWeight: 600, fontSize: 17, flex: 1 }}>{x.name}</label>
              {last !== undefined && <span className="small mute">지난번 {last.toFixed(1)}</span>}
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><input id={x.k} className="field num" type="text" inputMode="decimal" autoComplete="off" style={{ width: 90, padding: 0, textAlign: 'center', fontSize: 26 }} value={text[x.k]} onFocus={() => setKey(x.k)} onChange={(e) => setText({ ...text, [x.k]: e.target.value.replace(/[^0-9.,]/g, '').slice(0, 5) })} /><span style={{ width: 20 }}>{x.unit}</span></span>
            </div>
          );
        })}
        <button type="button" className="btn chrome" style={{ marginTop: 10 }} disabled={!values.length && !saved && !bad.length} onClick={save}>오늘 날짜로 저장</button>
        <p className="small mute" style={{ marginTop: 8 }}>체중만 적고 저장해도 돼요.</p>
        {logs.length > 0 && <h2 style={{ margin: '22px 0 6px' }}>지난 기록</h2>}
        {[...logs].reverse().slice(0, 30).map((x) => (
          <div key={x.date} className="row line" style={{ minHeight: 48 }}>
            <span style={{ fontWeight: 600 }}>{dayText(x.date)}</span>
            <span className="num" style={{ fontSize: 20, marginLeft: 'auto', textAlign: 'right' }}>{M.filter((k) => x[k.k] !== undefined).map((k, i) => <span key={k.k}>{i > 0 && ' · '}{x[k.k]!.toFixed(1)}<U>{k.unit}</U></span>)}</span>
            <button type="button" className="text mute" aria-label={`${dayText(x.date)} 기록 지우기`} onClick={() => { const before = getData(); update((y) => { y.body = y.body.filter((z) => z.date !== x.date); }); if (x.date === today) setText({ weight: '', muscle: '', fat: '' }); toast('기록을 지웠어요', () => setData(before)); }}>지우기</button>
          </div>
        ))}
      </section>
      <Tabs on="body" />
    </div>
  );
}
