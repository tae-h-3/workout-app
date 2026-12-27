import { useState } from 'react';
import type { Data } from '@/lib/types';
import { Back, WR, toast } from '@/components/ui';
import { dayText, kg } from '@/lib/format';
import { history } from '@/lib/stats';
import { getData, setData, update } from '@/lib/store';

const STEPS = [1, 2, 2.5, 5, 10];

export default function Tips({ d, id }: { d: Data; id: string }) {
  const ex = d.exercises[id];
  if (!ex) return <div className="page"><header className="hero"><Back to="">오늘</Back><h1 className="title">운동을 찾지 못했어요</h1></header></div>;
  const r = d.routines.find((x) => x.items.some((i) => i.ex === id));
  const h = history(d, id).reverse().slice(0, 10);
  return (
    <div className="page">
      <header className="hero">
        {d.active ? <Back to="workout">운동으로 돌아가기</Back> : <Back to={r ? `routine/${r.id}` : 'routine'}>내 루틴</Back>}
        <h1 className="title" style={{ fontSize: 31 }}>{ex.id}</h1>
        {r && <div className="chips" style={{ marginTop: 10 }}>{r.items.map((i) => <a key={i.ex} className="chip" style={{ fontSize: 13, display: 'grid', placeItems: 'center', ...(i.ex === id && { background: 'var(--chrome)', color: 'var(--bg)' }) }} aria-current={i.ex === id ? 'page' : undefined} href={`#/tips/${encodeURIComponent(i.ex)}`}>{d.exercises[i.ex]?.short ?? i.ex}</a>)}</div>}
        <h2 style={{ margin: '18px 0 8px' }}>내 팁</h2>
        {ex.tips.map((t, i) => <p key={i} style={{ borderTop: '1px solid #4a4a4f', padding: '11px 0', fontSize: 18, fontWeight: 500 }}>{t}</p>)}
        {!ex.tips.length && <p className="mute">아직 적어 둔 팁이 없어요.</p>}
        <a className="btn chrome" style={{ marginTop: 10, minHeight: 50, fontSize: 16 }} href={`#/tip/${encodeURIComponent(id)}`}>팁 추가하기</a>
      </header>
      <section className="body">
        <div className="row" style={{ minHeight: 48 }}><b>쉬는 시간</b><span style={{ fontWeight: 600 }}>2분</span></div>
        <div className="row line" style={{ minHeight: 56 }}><label htmlFor="step"><b>무게 단위</b></label>
          <select id="step" className="field" style={{ width: 124, minHeight: 44 }} value={ex.step} onChange={(e) => { const v = Number(e.target.value); update((x) => { x.exercises[id].step = v; }); }}>{[...new Set([...STEPS, ex.step])].sort((a, b) => a - b).map((s) => <option key={s} value={s}>{kg(s)}kg씩</option>)}</select>
        </div>
        <h2 style={{ margin: '16px 0 6px' }}>지난 기록</h2>
        {h.map((x, i) => (
          <div key={i} className="row line" style={{ minHeight: 48 }}><span>{dayText(x.date)}</span><span className="num" style={{ fontSize: 22, textAlign: 'right' }}>
            {x.sets.every((s) => s.w === x.sets[0].w) ? <WR w={x.sets[0].w} r={x.sets.map((s) => s.r).join(', ')} /> : x.sets.map((s, j) => <span key={j}>{j > 0 && ', '}{kg(s.w)}×{s.r}</span>)}
          </span></div>
        ))}
        {!h.length && <p className="mute">아직 기록이 없어요.</p>}
      </section>
    </div>
  );
}

export function TipEdit({ d, id }: { d: Data; id: string }) {
  const [text, setText] = useState('');
  const ex = d.exercises[id];
  if (!ex) return <Tips d={d} id={id} />;
  const save = () => {
    const t = text.trim();
    if (!t) return;
    update((x) => { x.exercises[id].tips.unshift(t); });
    setText('');
    toast('팁을 저장했어요');
  };
  return (
    <div className="page">
      <header className="hero">
        <Back to={d.active ? 'workout' : `tips/${encodeURIComponent(id)}`}>{d.active ? '운동으로 돌아가기' : '운동 팁'}</Back>
        <h1 className="title" style={{ fontSize: 38 }}>팁 쓰기</h1>
        <label htmlFor="tip" style={{ display: 'block', margin: '10px 0', fontWeight: 600, fontSize: 17 }}>{ex.id}</label>
        <textarea id="tip" className="field" rows={4} placeholder="운동하면서 느낀 점을 적어 보세요" value={text} onChange={(e) => setText(e.target.value)} />
        <button type="button" className={`btn ${text.trim() ? 'red' : 'off'}`} style={{ marginTop: 12 }} onClick={save}>팁 저장</button>
      </header>
      <section className="body">
        <h2 style={{ marginBottom: 8 }}>저장한 팁 {ex.tips.length}개</h2>
        {ex.tips.map((t, i) => (
          <div key={`${i}-${t}`} className="row line" style={{ minHeight: 60 }}>
            <span style={{ fontSize: 17, fontWeight: 500, whiteSpace: 'pre-wrap' }}>{t}</span>
            <button type="button" className="text mute" aria-label={`${t} 지우기`} onClick={() => { const before = getData(); update((x) => { x.exercises[id].tips.splice(i, 1); }); toast('팁을 지웠어요', () => setData(before)); }}>지우기</button>
          </div>
        ))}
      </section>
    </div>
  );
}
