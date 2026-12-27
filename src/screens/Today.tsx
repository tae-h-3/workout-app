import type { Data } from '@/lib/types';
import { WR, Tabs, Chevron } from '@/components/ui';
import Gear from '@/components/Gear';
import { clock, dayText, weekday, ymd } from '@/lib/format';
import { backupDue, byDate, lastOf, nextRoutine } from '@/lib/stats';
import { startWorkout } from '@/lib/workout';
import { update } from '@/lib/store';
import { go, useNow } from '@/lib/hooks';
import { armAlarm } from '@/lib/alarm';

export default function Today({ d }: { d: Data }) {
  const now = useNow();
  const today = ymd(now);
  const a = d.active;
  const r = nextRoutine(d);
  const first = r?.items[0];
  const ex = first && d.exercises[first.ex];
  const last = first && lastOf(d, first.ex);
  const memo = r && [...d.sessions].sort(byDate).reverse().find((s) => s.tag === r.tag && s.memo);
  const due = backupDue(d, today, ymd);
  const start = () => {
    if (!r) return;
    armAlarm();
    update((x) => { x.active = startWorkout(x, r, Date.now()); });
    go('workout');
  };
  return (
    <div className="page nav">
      <header className="hero">
        <div className="row" style={{ fontWeight: 600 }}><span>{dayText(today)} {weekday(today)}</span><a className="text" href="#/backup" style={{ display: 'grid', placeItems: 'center' }}>백업</a></div>
        <h1 className="title" style={{ fontSize: r && r.name.length > 6 ? 34 : 42 }}>{a ? '운동하는 중' : r ? `${r.name} 하는 날` : '루틴을 만들어요'}</h1>
        {ex && first && !a && <Gear ex={ex} w={first.w} />}
        {ex && first && !a && (
          <div className="row" style={{ alignItems: 'baseline', margin: '6px 0 14px' }}>
            <b style={{ fontWeight: 600 }}>{last ? '첫 운동, 지난번' : '첫 운동, 목표'}</b>
            <span className="num" style={{ fontSize: 34, lineHeight: 1 }}>{last ? <WR w={last.sets[0].w} r={last.sets[0].r} /> : <WR w={first.w} r={first.rMax} />}</span>
          </div>
        )}
        {a ? (
          <>
            <p style={{ margin: '10px 0 16px' }}>{a.session.name}, 시작한 지 <span className="num" style={{ fontSize: 22 }}>{clock((now - a.session.start) / 1000)}</span></p>
            <button type="button" className="btn red" onClick={() => { armAlarm(); go(a.endedAt ? 'finish' : 'workout'); }}>{a.endedAt ? '마무리하러 가기' : '운동 이어서 하기'}</button>
          </>
        ) : r ? <button type="button" className="btn red" onClick={start}>운동 시작</button> : <a className="btn red" href="#/routine" style={{ marginTop: 16 }}>루틴 만들기</a>}
      </header>
      <section className="body" style={{ paddingTop: 8 }}>
        {r && (
          <>
            <div className="row"><h2>오늘 할 운동 {r.items.length}가지</h2><a className="text" href={`#/routine/${r.id}`} style={{ display: 'grid', placeItems: 'center' }}>루틴 바꾸기</a></div>
            {r.items.map((it, i) => (
              <div key={it.ex} className="line" style={{ display: 'grid', gridTemplateColumns: '26px 1fr auto', alignItems: 'center', minHeight: 43 }}>
                <span className="num mute" style={{ fontSize: 21 }}>{i + 1}</span>
                <span style={{ fontWeight: 600 }}>{it.ex}</span>
                <span className="num" style={{ fontSize: 20, color: 'var(--soft)' }}><WR w={it.w} r={it.sets} unit="세트" /></span>
              </div>
            ))}
          </>
        )}
        <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
          {memo && <a className="link" href="#/memo"><b>지난번 메모</b><span>{memo.memo}</span><Chevron /></a>}
          {due !== null && <a className="link" href="#/backup"><b className="hot">백업</b><span>{d.lastBackup ? `마지막 백업이 ${due}일 전이에요` : '아직 한 번도 백업하지 않았어요'}</span><Chevron /></a>}
        </div>
      </section>
      <Tabs on="" />
    </div>
  );
}
