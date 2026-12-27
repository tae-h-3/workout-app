import { useState } from 'react';
import type { Data, Part, Tool } from '@/lib/types';
import { Back, Check, Sheet, toast } from '@/components/ui';
import { makeExercise } from '@/lib/seed';
import { lastOf } from '@/lib/stats';
import { update } from '@/lib/store';
import { swap } from '@/lib/hooks';
import { PARTS } from './RoutineEdit';

const TOOLS: Tool[] = ['바벨', '덤벨', '이지바벨', '일자바벨', '케이블', '머신', '맨몸'];
const START: Record<Tool, number> = { 바벨: 20, 덤벨: 6, 이지바벨: 15, 일자바벨: 15, 케이블: 15, 머신: 20, 맨몸: 0 };
const squash = (s: string) => s.replace(/\s/g, '');

export default function AddExercise({ d, id }: { d: Data; id: string }) {
  const r = d.routines.find((x) => x.id === id);
  const [part, setPart] = useState<Part | '전체'>(r?.tag ?? '전체');
  const [q, setQ] = useState('');
  const [on, setOn] = useState<string[]>([]);
  const [make, setMake] = useState(false);
  const [name, setName] = useState('');
  const [np, setNp] = useState<Part>(r?.tag ?? '팔');
  const [nt, setNt] = useState<Tool>('머신');
  if (!r) return <div className="page"><header className="hero"><Back to="routine">내 루틴</Back><h1 className="title">루틴을 찾지 못했어요</h1></header></div>;
  const key = squash(q);
  const have = new Set(r.items.map((i) => i.ex));
  const list = Object.values(d.exercises).filter((e) => (key ? squash(e.id).includes(key) : part === '전체' || e.part === part)).sort((a, b) => Number(have.has(a.id)) - Number(have.has(b.id)));
  const add = () => {
    update((x) => {
      const t = x.routines.find((y) => y.id === id);
      for (const ex of on) {
        const last = lastOf(d, ex);
        t?.items.push({ ex, sets: last?.sets.length ?? 3, w: last?.top ?? START[x.exercises[ex].tool], rMin: 10, rMax: 12 });
      }
    });
    toast(`${on.length}개를 추가했어요`);
    swap(`routine/${id}`);
  };
  const create = () => {
    const n = name.trim().replace(/\s+/g, ' ');
    if (Object.keys(d.exercises).some((x) => squash(x) === squash(n))) return toast('같은 이름의 운동이 이미 있어요');
    update((x) => { x.exercises[n] = makeExercise(n, np, nt); });
    setOn([...on, n]); setPart(np); setQ(''); setMake(false); setName('');
  };
  return (
    <div className="page foot">
      <header className="hero">
        <Back to={`routine/${id}`}>{r.name}</Back>
        <h1 className="title" style={{ fontSize: 38 }}>운동 추가</h1>
        <input id="find" type="search" className="field" style={{ margin: '12px 0 10px' }} aria-label="운동 이름 찾기" placeholder="운동 이름 찾기" value={q} onChange={(e) => setQ(e.target.value)} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>{(['전체', '가슴', '등', '하체', '어깨', '팔'] as const).map((p) => <button key={p} type="button" className="chip" aria-pressed={!key && p === part} onClick={() => { setPart(p); setQ(''); }}>{p}</button>)}</div>
      </header>
      <section className="body" style={{ paddingTop: 4 }}>
        {list.map((e) => {
          const got = have.has(e.id);
          const sel = on.includes(e.id);
          return (
            <button key={e.id} type="button" className="row" disabled={got} aria-pressed={sel} style={{ width: '100%', minHeight: 64, borderBottom: '1px solid var(--line)', textAlign: 'left' }} onClick={() => setOn(sel ? on.filter((x) => x !== e.id) : [...on, e.id])}>
              <span><span style={{ display: 'block', fontWeight: 600, fontSize: 17 }}>{e.id}</span><span className="small mute">{e.tool}</span></span>
              {got ? <span className="small">루틴에 있음</span> : <span><Check on={sel} red /></span>}
            </button>
          );
        })}
        {!list.length && <p style={{ padding: '24px 0 4px', fontWeight: 600 }}>찾는 운동이 없어요. 직접 만들어서 넣어 보세요.</p>}
        <button type="button" className="btn dash" style={{ marginTop: 14 }} onClick={() => { setName(q); setMake(true); }}>목록에 없는 운동 만들기</button>
      </section>
      <footer className="footer"><button type="button" className={`btn ${on.length ? 'red' : 'off'}`} onClick={() => on.length && add()}>{on.length ? `${on.length}개 추가하기` : '추가할 운동을 골라 주세요'}</button></footer>
      {make && (
        <Sheet label="운동 만들기" onClose={() => setMake(false)}>
          <h2>운동 만들기</h2>
          <input id="ename" className="field" aria-label="운동 이름" placeholder="운동 이름" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} />
          <div><p className="small mute" style={{ marginBottom: 6 }}>부위</p><div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>{PARTS.map((p) => <button key={p} type="button" className="chip" aria-pressed={p === np} onClick={() => setNp(p)}>{p}</button>)}</div></div>
          <div><p className="small mute" style={{ marginBottom: 6 }}>기구</p><div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>{TOOLS.map((t) => <button key={t} type="button" className="chip" aria-pressed={t === nt} onClick={() => setNt(t)}>{t}</button>)}</div></div>
          <button type="button" className="btn red" disabled={!name.trim()} onClick={create}>만들고 고르기</button>
          <button type="button" className="text" onClick={() => setMake(false)}>취소</button>
        </Sheet>
      )}
    </div>
  );
}
