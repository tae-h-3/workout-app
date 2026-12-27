import { useState } from 'react';
import type { Data, Part, Routine, RoutineItem } from '@/lib/types';
import { Back, Sheet, Stepper, U, toast } from '@/components/ui';
import { kg } from '@/lib/format';
import { startWorkout } from '@/lib/workout';
import { getData, setData, update } from '@/lib/store';
import { go, swap } from '@/lib/hooks';
import { armAlarm } from '@/lib/alarm';

export const PARTS: Part[] = ['팔', '가슴', '등', '하체', '어깨'];
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

function NameSheet({ r, onClose, onSave }: { r?: Routine; onClose: () => void; onSave: (name: string, tag: Part) => void }) {
  const [name, setName] = useState(r?.name ?? '');
  const [tag, setTag] = useState<Part>(r?.tag ?? '가슴');
  return (
    <Sheet label={r ? '루틴 이름 바꾸기' : '새 루틴 만들기'} onClose={onClose}>
      <h2>{r ? '루틴 이름 바꾸기' : '새 루틴 만들기'}</h2>
      <input id="rname" className="field" aria-label="루틴 이름" placeholder="예: 가슴·등" maxLength={12} value={name} onChange={(e) => setName(e.target.value)} />
      <div><p className="small mute" style={{ marginBottom: 6 }}>달력에 표시할 부위</p><div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>{PARTS.map((p) => <button key={p} type="button" className="chip" aria-pressed={p === tag} onClick={() => setTag(p)}>{p}</button>)}</div></div>
      <button type="button" className="btn red" disabled={!name.trim()} onClick={() => onSave(name.trim(), tag)}>{r ? '바꾸기' : '만들기'}</button>
      <button type="button" className="text" onClick={onClose}>취소</button>
    </Sheet>
  );
}

export default function RoutineEdit({ d, id }: { d: Data; id: string }) {
  const r = d.routines.find((x) => x.id === id) ?? d.routines[0];
  const [open, setOpen] = useState<string | null>(null);
  const [naming, setNaming] = useState<'new' | 'rename' | null>(d.routines.length ? null : 'new');
  const edit = (fn: (r: Routine) => void) => update((x) => { const t = x.routines.find((y) => y.id === r?.id); if (t) fn(t); });
  const item = (ex: string, fn: (it: RoutineItem) => void) => edit((t) => { const it = t.items.find((y) => y.ex === ex); if (it) fn(it); });
  const undoable = (text: string, fn: () => void) => { const before = getData(); fn(); toast(text, () => setData(before)); };
  const start = () => { armAlarm(); update((x) => { x.active = startWorkout(x, r, Date.now()); }); go('workout'); };
  const it = r?.items.find((x) => x.ex === open);
  const ex = it && d.exercises[it.ex];
  const k = r && it ? r.items.indexOf(it) : -1;
  const swapItem = (by: number) => edit((t) => { const [x] = t.items.splice(k, 1); t.items.splice(k + by, 0, x); });
  return (
    <div className="page foot">
      <header className="hero">
        <Back to="">오늘</Back>
        <h1 className="title" style={{ margin: '4px 0 14px' }}>내 루틴</h1>
        {d.routines.length > 0 && <div className="chips" style={{ gridAutoColumns: 'minmax(104px, 1fr)' }}>{d.routines.map((x) => <button key={x.id} type="button" className="chip" style={{ padding: '0 10px' }} aria-pressed={x.id === r.id} onClick={() => swap(`routine/${x.id}`)}>{x.name}</button>)}</div>}
      </header>
      <section className="body" style={{ paddingTop: 6 }}>
        {r?.items.map((x) => (
          <div key={x.ex} style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 70, borderBottom: '1px solid var(--line)' }}>
            <button type="button" style={{ flex: 1, textAlign: 'left', minHeight: 60 }} aria-label={`${x.ex} 고치기`} onClick={() => setOpen(x.ex)}>
              <b style={{ display: 'block' }}>{x.ex}</b>
              <span className="num mute" style={{ fontSize: 19, lineHeight: 1.25 }}>{kg(x.w)}<U>kg</U> × {x.rMin === x.rMax ? x.rMax : `${x.rMin}~${x.rMax}`}<U>회{d.exercises[x.ex]?.perArm && ' 한 팔씩'}</U></span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--key)', borderRadius: 10, flex: 'none' }}>
              <button type="button" style={{ width: 44, height: 44, fontSize: 22 }} aria-label={`${x.ex} 세트 줄이기`} onClick={() => item(x.ex, (t) => { t.sets = clamp(t.sets - 1, 1, 12); })}>−</button>
              <span style={{ width: 46, textAlign: 'center', fontWeight: 600 }}>{x.sets}세트</span>
              <button type="button" style={{ width: 44, height: 44, fontSize: 22 }} aria-label={`${x.ex} 세트 늘리기`} onClick={() => item(x.ex, (t) => { t.sets = clamp(t.sets + 1, 1, 12); })}>+</button>
            </div>
          </div>
        ))}
        {r && !r.items.length && <p style={{ padding: '18px 0 4px', color: 'var(--soft)', fontSize: 17 }}>이 루틴에는 아직 운동이 없어요.</p>}
        {r && <p className="small mute" style={{ marginTop: 10 }}>운동 이름을 누르면 무게, 횟수, 순서를 바꿀 수 있어요.</p>}
        {r && <a className="btn steel" style={{ marginTop: 12 }} href={`#/add/${r.id}`}>운동 추가</a>}
        <div style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: '1fr', marginTop: 6 }}>
          <button type="button" className="text" onClick={() => setNaming('new')}>새 루틴</button>
          {r && <button type="button" className="text" onClick={() => setNaming('rename')}>이름 바꾸기</button>}
          {r && <button type="button" className="text" onClick={() => undoable('루틴을 지웠어요', () => { update((x) => { x.routines = x.routines.filter((y) => y.id !== r.id); }); })}>루틴 지우기</button>}
        </div>
      </section>
      {r && <footer className="footer">{d.active ? <a className="btn red" href="#/workout">운동 이어서 하기</a> : <button type="button" className="btn red" disabled={!r.items.length} onClick={start}>이 루틴으로 시작</button>}</footer>}

      {it && ex && (
        <Sheet label={`${it.ex} 고치기`} onClose={() => setOpen(null)}>
          <h2>{it.ex}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Stepper label="무게" value={kg(it.w)} unit="kg" onStep={(s) => item(it.ex, (t) => { t.w = clamp(t.w + s * ex.step, ex.tool === '맨몸' ? 0 : ex.tool === '바벨' ? 20 : Math.min(ex.step, t.w), 500); })} />
            <Stepper label="세트" value={it.sets} unit="세트" onStep={(s) => item(it.ex, (t) => { t.sets = clamp(t.sets + s, 1, 12); })} />
            <Stepper label="최소 횟수" value={it.rMin} unit="회부터" onStep={(s) => item(it.ex, (t) => { t.rMin = clamp(t.rMin + s, 1, 100); t.rMax = Math.max(t.rMax, t.rMin); })} />
            <Stepper label="최대 횟수" value={it.rMax} unit="회까지" onStep={(s) => item(it.ex, (t) => { t.rMax = clamp(t.rMax + s, 1, 100); t.rMin = Math.min(t.rMin, t.rMax); })} />
          </div>
          {ex.tool === '덤벨' && <label className="row" style={{ minHeight: 44 }}><span style={{ fontWeight: 600 }}>한 팔씩 하는 운동</span><input type="checkbox" style={{ width: 24, height: 24, accentColor: '#d9d9dc' }} checked={!!ex.perArm} onChange={(e) => { const v = e.target.checked; update((x) => { const t = x.exercises[ex.id]; t.perArm = v; t.mult = 2; }); }} /></label>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button type="button" className="btn dark" disabled={k === 0} onClick={() => swapItem(-1)}>위로</button>
            <button type="button" className="btn dark" disabled={k === r.items.length - 1} onClick={() => swapItem(1)}>아래로</button>
            <a className="btn dark" href={`#/tips/${encodeURIComponent(it.ex)}`}>팁·지난 기록</a>
            <button type="button" className="btn dark hot" onClick={() => { setOpen(null); undoable('루틴에서 뺐어요', () => edit((t) => { t.items = t.items.filter((y) => y.ex !== it.ex); })); }}>루틴에서 빼기</button>
          </div>
          <button type="button" className="btn chrome" onClick={() => setOpen(null)}>다 고쳤어요</button>
        </Sheet>
      )}
      {naming && (
        <NameSheet
          r={naming === 'rename' ? r : undefined} onClose={() => setNaming(null)}
          onSave={(name, tag) => {
            setNaming(null);
            if (naming === 'rename') return edit((t) => { t.name = name; t.tag = tag; });
            const nid = `r${Date.now().toString(36)}`;
            update((x) => { x.routines.push({ id: nid, name, tag, items: [] }); });
            swap(`routine/${nid}`);
          }}
        />
      )}
    </div>
  );
}
