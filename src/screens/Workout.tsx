import { useEffect, useRef, useState } from 'react';
import type { Active, Data } from '@/lib/types';
import { Check, Stepper, WR } from '@/components/ui';
import Gear, { loadText } from '@/components/Gear';
import RestTimer from './RestTimer';
import { clock, kg } from '@/lib/format';
import { lastOf } from '@/lib/stats';
import * as W from '@/lib/workout';
import { update } from '@/lib/store';
import { go, swap, useNow } from '@/lib/hooks';
import { armAlarm, ring } from '@/lib/alarm';

const change = (fn: (a: Active, now: number) => void) => update((d) => { if (d.active) fn(d.active, Date.now()); });

export default function Workout({ d }: { d: Data }) {
  const a = d.active;
  const now = useNow();
  const [tip, setTip] = useState(false);
  const over = !!a && W.restDone(a.rest, now);

  // 휴식이 끝난 순간 한 번만 울린다. 한참 뒤에 화면을 켠 경우에는 울리지 않는다.
  const rang = useRef<number | null>(null);
  const endAt = a?.rest?.endAt ?? null;
  useEffect(() => {
    if (!over || endAt === null || rang.current === endAt) return;
    rang.current = endAt;
    if (Date.now() - endAt < 3000) ring();
  }, [over, endAt]);

  const ended = !!a?.endedAt;
  useEffect(() => {
    if (!a) swap('');
    else if (ended) change(W.resumeWorkout);
  }, [a, ended]);
  if (!a) return null;

  const { items } = a.session;
  const it = items[a.k];
  const ex = d.exercises[it.ex];
  const plan = d.routines.find((r) => r.id === a.session.routineId)?.items.find((x) => x.ex === it.ex);
  const last = lastOf(d, it.ex);
  const i = W.currentSet(a);
  const cur = it.sets[i < 0 ? it.sets.length - 1 : i];
  const next = W.nextTarget(a);
  const goal = plan ? `목표 ${ex.perArm ? '한 팔씩 ' : ''}${plan.rMin === plan.rMax ? plan.rMax : `${plan.rMin}~${plan.rMax}`}회, ` : '';

  const bump = (key: 'w' | 'r', dir: 1 | -1) => change((x) => {
    const s = x.session.items[x.k].sets;
    const n = i < 0 ? s.length - 1 : i;
    const by = key === 'w' ? ex.step : 1;
    const v = Math.max(key === 'r' ? 1 : ex.tool === '바벨' ? 20 : ex.tool === '맨몸' ? 0 : Math.min(by, s[n].w), Math.min(key === 'w' ? 500 : 100, s[n][key] + dir * by));
    // 무게는 남은 세트에도 같이 적용한다
    s.forEach((set, j) => { if (j === n || (key === 'w' && j > n && !set.done)) set[key] = v; });
  });
  const main = () => {
    armAlarm();
    if (i >= 0) return change(W.completeSet);
    if (next) return change((x, t) => W.goTo(x, next.k, t));
    finish();
  };
  const finish = () => go('finish');
  const move = (k: number) => { setTip(false); change((x, t) => W.goTo(x, k, t)); };

  const r = a.rest;
  const running = r && r.endAt !== null;
  return (
    <div className="page foot">
      <header className="hero" style={{ paddingBottom: 14 }}>
        <div className="row" style={{ fontWeight: 600, fontSize: 15, whiteSpace: 'nowrap' }}>
          <span>{a.k + 1}/{items.length} {ex.muscle ?? ex.part}</span>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 12, fontSize: 13, color: 'var(--soft)' }}>
            <span>총 <span className="num" style={{ fontSize: 22, color: '#fff' }}>{clock((now - a.session.start) / 1000)}</span></span>
            <span>이 운동 <span className="num hot" style={{ fontSize: 22 }}>{clock(it.sec + (now - a.since) / 1000)}</span></span>
          </span>
        </div>
        <div className="row" style={{ minHeight: 44, gap: 8 }}>
          <h1 className="title" style={{ fontSize: 25 }}>{it.ex}</h1>
          <button type="button" className="text under" aria-pressed={tip} onClick={() => setTip(!tip)}>{tip ? '세트 보기' : '팁 보기'}</button>
        </div>
        <div className="chips" style={{ marginTop: 8 }}>
          {items.map((x, k) => <button key={x.ex} type="button" className="chip" style={{ fontSize: 13 }} aria-label={x.ex} aria-pressed={k === a.k} onClick={() => move(k)}>{d.exercises[x.ex]?.short ?? x.ex}</button>)}
        </div>
        <Gear ex={ex} w={cur.w} />
        <p style={{ fontWeight: 600, fontSize: 15, textAlign: 'center', margin: '4px 0 8px' }}>{goal}{loadText(ex, cur.w)}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <Stepper label="무게" value={kg(cur.w)} unit="kg" onStep={(x) => bump('w', x)} />
          <Stepper label="횟수" value={cur.r} unit={ex.perArm ? '회 (한 팔)' : '회'} onStep={(x) => bump('r', x)} />
        </div>
        <button type="button" className="btn red" style={{ marginTop: 10 }} onClick={main}>{i >= 0 ? `${i + 1}세트 완료` : next ? '다음 운동으로' : '운동 끝내기'}</button>
      </header>

      {tip ? (
        <section className="body">
          <h2 style={{ marginBottom: 6 }}>내 팁</h2>
          {ex.tips.length ? ex.tips.map((t, n) => <p key={n} className="line" style={{ padding: '12px 0', fontSize: 17, fontWeight: 500 }}>{t}</p>) : <p className="mute">아직 적어 둔 팁이 없어요.</p>}
          <a className="text under" style={{ display: 'inline-grid', placeItems: 'center' }} href={`#/tip/${encodeURIComponent(it.ex)}`}>팁 쓰러 가기</a>
        </section>
      ) : (
        <section className="body" style={{ paddingTop: 8 }}>
          <div className="sets mute small"><span>세트</span><span>지난번</span><span>오늘</span><span /></div>
          {it.sets.map((s, n) => (
            <div key={n} className="sets line">
              <b>{n + 1}</b>
              <span className="num mute" style={{ fontSize: 21 }}>{last?.sets[n] ? <WR w={last.sets[n].w} r={last.sets[n].r} /> : <span className="small" style={{ fontFamily: 'inherit', fontWeight: 500 }}>없음</span>}</span>
              <span className={`num${n === i ? ' hot' : ''}`}><WR w={s.w} r={s.r} /></span>
              <button type="button" style={{ height: 44 }} aria-label={`${n + 1}세트 완료 표시`} aria-pressed={s.done} onClick={() => change((x) => { const t = x.session.items[x.k].sets[n]; t.done = !t.done; })}><Check on={s.done} hot={n === i} /></button>
            </div>
          ))}
          <button type="button" className="btn dash" style={{ marginTop: 6 }} onClick={() => change((x) => { const t = x.session.items[x.k].sets; t.push({ ...t[t.length - 1], done: false }); })}>세트 추가</button>
        </section>
      )}

      <footer className="footer">
        <button type="button" className="btn steel" style={{ minHeight: 48 }} onClick={() => { armAlarm(); change(W.openRest); }}>휴식 타이머{r && !over && <span className="num" style={{ marginLeft: 6, fontSize: 19 }}>{clock(W.restLeft(r, now))}</span>}</button>
        {a.k < items.length - 1
          ? <button type="button" className="btn ghost" style={{ minHeight: 48 }} onClick={() => move(a.k + 1)}>다음 운동</button>
          : <button type="button" className="btn ghost" style={{ minHeight: 48 }} onClick={finish}>운동 끝내기</button>}
      </footer>
      {r && (over || r.open) && (
        <RestTimer
          d={d} a={a} rest={r} now={now} over={over} next={next} running={!!running}
          on={{
            toggle: () => { armAlarm(); change(W.toggleRest); },
            shift: (by) => change((x, t) => W.shiftRest(x, by, t)),
            hide: () => change(W.hideRest),
            more: () => { armAlarm(); change(W.moreRest); },
            leave: () => { setTip(false); change(W.leaveRest); },
          }}
        />
      )}
    </div>
  );
}
