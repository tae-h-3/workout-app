import type { Data, Session } from '@/lib/types';
import { Back, toast } from '@/components/ui';
import { MoodPick } from './Finish';
import { dayText } from '@/lib/format';
import { getData, setData, update } from '@/lib/store';
import { swap } from '@/lib/hooks';

/** 숫자 칸: 다 지우고 다시 쓰는 동안에는 값을 저장하지 않는다 */
function Num({ label, value, onSave }: { label: string; value: number; onSave: (n: number) => void }) {
  return (
    <input
      key={value} className="field num" type="text" inputMode="decimal" aria-label={label} defaultValue={value}
      style={{ width: 72, minHeight: 44, padding: 0, textAlign: 'center', fontSize: 22 }}
      onFocus={(e) => e.target.select()}
      onBlur={(e) => { const n = Number(e.target.value.replace(',', '.')); if (e.target.value.trim() && Number.isFinite(n) && n >= 0 && n <= 999) onSave(n); else e.target.value = String(value); }}
    />
  );
}

export default function EditSession({ d, id }: { d: Data; id: string }) {
  const s = d.sessions.find((x) => x.id === id);
  if (!s) return <div className="page"><header className="hero"><Back to="calendar">달력</Back><h1 className="title">기록이 없어요</h1></header></div>;
  const edit = (fn: (s: Session) => void) => update((x) => { const t = x.sessions.find((y) => y.id === id); if (t) fn(t); });
  const removeWithUndo = (text: string, fn: () => void) => { const before = getData(); fn(); toast(text, () => setData(before)); };
  const back = `calendar/${s.date}`;
  return (
    <div className="page">
      <header className="hero"><Back to={back}>달력</Back><h1 className="title" style={{ fontSize: 34 }}>{dayText(s.date)} {s.name}</h1></header>
      <section className="body" style={{ display: 'grid', gap: 22 }}>
        {s.items.map((it, k) => (
          <div key={it.ex}>
            <h2 style={{ marginBottom: 6 }}>{it.ex}</h2>
            {it.sets.map((set, i) => (
              <div key={i} className="row line" style={{ minHeight: 54 }}>
                <b style={{ width: 52 }}>{i + 1}세트</b>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Num label={`${it.ex} ${i + 1}세트 무게`} value={set.w} onSave={(n) => edit((x) => { x.items[k].sets[i].w = n; })} />kg
                  <Num label={`${it.ex} ${i + 1}세트 횟수`} value={set.r} onSave={(n) => edit((x) => { x.items[k].sets[i].r = Math.round(n); })} />회
                </span>
                <button type="button" className="text mute" style={{ width: 44 }} aria-label={`${it.ex} ${i + 1}세트 지우기`} onClick={() => removeWithUndo('세트를 지웠어요', () => edit((x) => { x.items[k].sets.splice(i, 1); x.items = x.items.filter((y) => y.sets.length); }))}>지우기</button>
              </div>
            ))}
            <button type="button" className="btn dash" onClick={() => edit((x) => { const t = x.items[k].sets; t.push({ ...t[t.length - 1] }); })}>세트 추가</button>
          </div>
        ))}
        <div><h2 style={{ marginBottom: 10 }}>컨디션</h2><MoodPick mood={s.mood} onPick={(m) => edit((x) => { x.mood = m; })} /></div>
        <div><label htmlFor="ememo"><h2 style={{ marginBottom: 10 }}>메모</h2></label><textarea id="ememo" className="field" rows={4} value={s.memo} onChange={(e) => { const v = e.target.value; edit((x) => { x.memo = v; }); }} /></div>
        <div>
          <a className="btn chrome" href={`#/${back}`}>다 고쳤어요</a>
          <button type="button" className="text hot" style={{ width: '100%', marginTop: 6 }} onClick={() => { removeWithUndo('이날 기록을 지웠어요', () => update((x) => { x.sessions = x.sessions.filter((y) => y.id !== id); })); swap(back); }}>이 기록 지우기</button>
        </div>
      </section>
    </div>
  );
}
