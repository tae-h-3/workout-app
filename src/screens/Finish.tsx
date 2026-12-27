import { useEffect, useState } from 'react';
import type { Data } from '@/lib/types';
import { Back, U, toast } from '@/components/ui';
import { comma } from '@/lib/format';
import { bestGain, doneSets, sessionSets, sessionVolume, volume } from '@/lib/stats';
import { endWorkout, saveWorkout } from '@/lib/workout';
import { getData, setData, update } from '@/lib/store';
import { swap } from '@/lib/hooks';

export const MOODS = ['힘듦', '별로', '보통', '좋음', '최고'];
const DRAFT = 'workout-app:memo-draft';
const draft = {
  get: () => { try { return sessionStorage.getItem(DRAFT) ?? ''; } catch { return ''; } },
  set: (v: string) => { try { if (v) sessionStorage.setItem(DRAFT, v); else sessionStorage.removeItem(DRAFT); } catch { /* 임시 글은 없어도 된다 */ } },
};

export function MoodPick({ mood, onPick }: { mood: number | null; onPick: (m: number) => void }) {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>{MOODS.map((m, i) => <button key={m} type="button" className="chip" style={{ minHeight: 50 }} aria-pressed={mood === i} onClick={() => onPick(i)}>{m}</button>)}</div>;
}

export default function Finish({ d }: { d: Data }) {
  const a = d.active;
  const [mood, setMood] = useState<number | null>(null);
  const [memo, setMemo] = useState(draft.get);
  useEffect(() => {
    if (!a) swap('');
    else if (!a.endedAt) update((x) => { if (x.active) endWorkout(x.active, Date.now()); });
  }, [a]);
  if (!a) return null;

  const s = a.session;
  const n = sessionSets(s);
  const gain = bestGain(d, s);
  const items = s.items.filter((it) => doneSets(it).length);
  const min = Math.max(1, Math.round(((a.endedAt ?? s.start) - s.start) / 60000));
  const save = () => {
    update((x) => saveWorkout(x, mood, memo));
    draft.set('');
    toast('운동을 저장했어요');
    swap(`calendar/${s.date}`);
  };
  const drop = () => {
    const before = getData();
    update((x) => { x.active = null; });
    toast('저장하지 않고 끝냈어요', () => setData(before));
    swap('');
  };
  return (
    <div className="page">
      <header className="hero">
        <Back to="workout">운동으로 돌아가기</Back>
        <h1 className="title">{s.name} 끝!</h1>
        <p style={{ fontWeight: 600, marginTop: 8 }}>오늘 든 총 무게</p>
        <div className="num" style={{ fontSize: 72, lineHeight: .95 }}>{comma(sessionVolume(s, d.exercises))}<span style={{ fontSize: 32 }}> kg</span></div>
        <div style={{ display: 'flex', gap: 28, marginTop: 10, fontWeight: 600 }}>
          <div><div className="num" style={{ fontSize: 36, lineHeight: .95 }}>{n}</div>세트</div>
          <div><div className="num" style={{ fontSize: 36, lineHeight: .95 }}>{min}</div>분</div>
          {gain && <div><div className="num hot" style={{ fontSize: 36, lineHeight: .95 }}>{gain.text}</div>{gain.label}</div>}
        </div>
      </header>
      <section className="body" style={{ display: 'grid', gap: 18 }}>
        <div>
          {items.map((it) => (
            <div key={it.ex} className="row" style={{ minHeight: 31 }}>
              <span style={{ fontWeight: 600 }}>{it.ex}</span>
              <span className="num" style={{ display: 'grid', gridTemplateColumns: '40px 42px 64px', textAlign: 'right', fontSize: 21, flex: 'none' }}>
                <span className="mute">{doneSets(it).length}<U>세트</U></span><span>{Math.max(1, Math.round(it.sec / 60))}<U>분</U></span><span>{comma(volume(it, d.exercises[it.ex]))}<U>kg</U></span>
              </span>
            </div>
          ))}
          {!n && <p className="mute">아직 완료한 세트가 없어요. 돌아가서 세트를 완료하면 저장할 수 있어요.</p>}
        </div>
        <div><h2 style={{ marginBottom: 10 }}>오늘 컨디션</h2><MoodPick mood={mood} onPick={setMood} /></div>
        <div><label htmlFor="memo"><h2 style={{ marginBottom: 10 }}>메모</h2></label><textarea id="memo" className="field" rows={4} placeholder="오늘 느낀 점, 다음에 신경 쓸 것" value={memo} onChange={(e) => { setMemo(e.target.value); draft.set(e.target.value); }} /></div>
        <div>
          <button type="button" className="btn chrome" disabled={!n} onClick={save}>기록 저장</button>
          <button type="button" className="text" style={{ width: '100%', marginTop: 6 }} onClick={drop}>저장하지 않고 끝내기</button>
        </div>
      </section>
    </div>
  );
}
