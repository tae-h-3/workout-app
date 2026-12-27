import { useState } from 'react';
import type { Data } from '@/lib/types';
import { Chevron, Tabs, Tag, U, WR } from '@/components/ui';
import { clock, dayText, parseYmd, ymd } from '@/lib/format';
import { byDate, nextRoutine, sessionSets } from '@/lib/stats';
import { buildSession } from '@/lib/workout';
import { update } from '@/lib/store';
import { go } from '@/lib/hooks';

export default function Calendar({ d, day }: { d: Data; day: string }) {
  const today = ymd();
  const all = [...d.sessions].sort(byDate);
  const [sel, setSel] = useState(/^\d{4}-\d\d-\d\d$/.test(day) ? day : all.at(-1)?.date ?? today);
  const [month, setMonth] = useState(sel.slice(0, 7));
  const first = parseYmd(`${month}-01`);
  const y = first.getFullYear();
  const m = first.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const count = all.filter((s) => s.date.startsWith(month)).length;
  const picked = all.filter((s) => s.date === sel);
  const move = (by: number) => setMonth(ymd(new Date(y, m + by, 1)).slice(0, 7));
  const r = nextRoutine(d);
  const addPast = () => {
    if (!r) return go('routine');
    const s = buildSession(d, r, parseYmd(sel).getTime() + 12 * 3600e3, sel);
    s.id = `${sel}-${Date.now().toString(36)}`;
    s.items.forEach((it) => it.sets.forEach((x) => { x.done = true; }));
    update((x) => { x.sessions.push(s); });
    go(`edit/${s.id}`);
  };
  return (
    <div className="page nav">
      <header className="hero" style={{ paddingBottom: 14 }}>
        <div className="row" style={{ minHeight: 50 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginLeft: -14 }}>
            <button type="button" aria-label="이전 달" style={{ width: 44, height: 44, display: 'grid', placeItems: 'center' }} onClick={() => move(-1)}><Chevron d="left" /></button>
            <h1 className="title">{m + 1}월</h1>
            <button type="button" aria-label="다음 달" style={{ width: 44, height: 44, display: 'grid', placeItems: 'center' }} onClick={() => move(1)}><Chevron /></button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="small" style={{ lineHeight: 1.3, fontWeight: 600, color: 'var(--soft)', textAlign: 'right' }}>{month === today.slice(0, 7) ? '이번 달' : `${y}년`}<br />운동</span>
            <span className={`num ${count ? 'hot' : 'mute'}`} style={{ fontSize: 48, lineHeight: 1 }}>{count}<span className="u" style={{ fontSize: 17 }}>번</span></span>
          </div>
        </div>
        <div className="cal small" style={{ marginTop: 12, fontWeight: 600 }} aria-hidden="true">{[...'일월화수목금토'].map((x) => <span key={x}>{x}</span>)}</div>
        <div className="cal">
          {Array.from({ length: first.getDay() }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const date = `${month}-${String(i + 1).padStart(2, '0')}`;
            const s = all.findLast((x) => x.date === date);
            const isToday = date === today;
            return (
              <button key={date} type="button" className={`day${s ? ' on' : ''}${isToday ? ' today' : ''}`} aria-pressed={sel === date} aria-label={`${dayText(date)}${s ? ` ${s.name}` : ''}`} onClick={() => setSel(date)}>
                <span className="num">{i + 1}</span>{s ? <Tag part={s.tag} /> : isToday ? <Tag part="오늘" /> : <span className="blank" />}
              </button>
            );
          })}
        </div>
      </header>
      <section className="body" style={{ paddingTop: 10 }}>
        {picked.map((s) => (
          <article key={s.id} style={{ marginBottom: 20 }}>
            <div className="row"><h2 style={{ fontSize: 20 }}>{dayText(s.date)} {s.name}</h2><a className="text" style={{ display: 'grid', placeItems: 'center' }} href={`#/edit/${s.id}`}>고치기</a></div>
            <p className="mute" style={{ fontSize: 15 }}>{s.items.length}가지 운동, {sessionSets(s)}세트{s.sec >= 60 ? `, ${s.sec < 3600 ? `${Math.round(s.sec / 60)}분` : clock(s.sec)}` : ''}</p>
            {s.memo && <a className="link" style={{ margin: '8px 0 2px' }} href="#/memo"><b>메모</b><span>{s.memo}</span><Chevron /></a>}
            {s.items.map((it) => {
              const same = it.sets.every((x) => x.w === it.sets[0].w);
              return (
                <div key={it.ex} className="row" style={{ minHeight: 34, gap: 6, borderBottom: '1px solid var(--line)', flexWrap: 'wrap', rowGap: 0 }}>
                  <span style={{ fontWeight: 600 }}>{it.ex}</span>
                  <span className="num" style={{ fontSize: 19, marginLeft: 'auto' }}>
                    {same ? <WR w={it.sets[0].w} r={it.sets.map((x) => x.r).join(', ')} /> : it.sets.map((x, i) => <span key={i}>{i > 0 && ', '}{x.w}<U>kg</U>×{x.r}</span>)}
                  </span>
                </div>
              );
            })}
          </article>
        ))}
        {!picked.length && (
          <div style={{ paddingTop: 14, display: 'grid', gap: 10 }}>
            <h2 style={{ fontSize: 22 }}>{all.length ? `${dayText(sel)}에는 기록이 없어요` : '아직 운동 기록이 없어요'}</h2>
            {!all.length && <p style={{ color: 'var(--soft)', fontSize: 17 }}>첫 운동을 마치고 저장하면 오늘 날짜 아래에 운동한 부위가 표시돼요.</p>}
            {!all.length && <a className="btn red" href="#/" style={{ marginTop: 6 }}>첫 운동 하러 가기</a>}
            {sel < today && <button type="button" className="btn steel" onClick={addPast}>{dayText(sel)} 운동 직접 적기</button>}
          </div>
        )}
      </section>
      <Tabs on="calendar" />
    </div>
  );
}
