import { useState } from 'react';
import type { Data } from '@/lib/types';
import { Back, Tabs, Tag } from '@/components/ui';
import { MOODS } from './Finish';
import { dayText } from '@/lib/format';
import { byDate } from '@/lib/stats';
import { update } from '@/lib/store';

export default function Memo({ d }: { d: Data }) {
  const [part, setPart] = useState('전체');
  const [edit, setEdit] = useState<string | null>(null);
  const all = [...d.sessions].sort(byDate).reverse().filter((s) => s.memo || s.id === edit);
  const parts = ['전체', ...new Set(all.map((s) => s.tag))];
  const list = all.filter((s) => part === '전체' || s.tag === part);
  return (
    <div className="page nav">
      <header className="hero">
        <Back to="calendar">달력</Back>
        <h1 className="title">운동 메모</h1>
        {parts.length > 2 && <div className="chips" style={{ marginTop: 14 }}>{parts.map((p) => <button key={p} type="button" className="chip" aria-pressed={p === part} onClick={() => setPart(p)}>{p}</button>)}</div>}
      </header>
      <section className="body" style={{ paddingTop: 0 }}>
        {list.map((s) => (
          <div key={s.id} style={{ padding: '12px 0 14px', borderBottom: '1px solid var(--line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44 }}>
              <b>{dayText(s.date)}</b><Tag part={s.tag} />{s.mood !== null && <span className="small mute">컨디션 {MOODS[s.mood]}</span>}
              <button type="button" className={`text ${edit === s.id ? 'hot' : 'mute'}`} style={{ marginLeft: 'auto', width: 52, textAlign: 'right' }} onClick={() => setEdit(edit === s.id ? null : s.id)}>{edit === s.id ? '저장' : '고치기'}</button>
            </div>
            {edit === s.id
              ? <textarea className="field" rows={3} aria-label={`${dayText(s.date)} 메모`} autoFocus value={s.memo} onChange={(e) => { const v = e.target.value; update((x) => { const t = x.sessions.find((y) => y.id === s.id); if (t) t.memo = v; }); }} />
              : <p style={{ fontSize: 17, whiteSpace: 'pre-wrap' }}>{s.memo}</p>}
          </div>
        ))}
        {!list.length && <p style={{ paddingTop: 24, color: 'var(--soft)', fontSize: 17 }}>아직 메모가 없어요. 운동을 마칠 때 적은 메모가 여기에 날짜순으로 모여요.</p>}
      </section>
      <Tabs on="calendar" />
    </div>
  );
}
