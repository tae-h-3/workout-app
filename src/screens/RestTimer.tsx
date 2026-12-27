import type { Active, Data, Rest } from '@/lib/types';
import { WR } from '@/components/ui';
import { clock, restText } from '@/lib/format';
import { lastOf } from '@/lib/stats';
import { REST_STEP, restLeft } from '@/lib/workout';

interface Props {
  d: Data; a: Active; rest: Rest; now: number; over: boolean; running: boolean;
  next: { k: number; i: number } | null;
  on: { toggle: () => void; shift: (by: number) => void; hide: () => void; more: () => void; leave: () => void };
}
const C = 2 * Math.PI * 142;

export default function RestTimer({ d, a, rest, now, over, running, next, on }: Props) {
  const it = next && a.session.items[next.k];
  const set = it && next && it.sets[next.i];
  const last = it && next ? lastOf(d, it.ex)?.sets[next.i] : undefined;
  const name = it && next ? `${d.exercises[it.ex]?.short ?? it.ex} ${next.i + 1}세트` : '모든 세트 완료';
  const left = Math.max(0, restLeft(rest, now));
  const total = clock((now - a.session.start) / 1000);
  const dial = (p: number) => (
    <svg aria-hidden="true" viewBox="0 0 300 300" fill="none">
      <circle cx="150" cy="150" r="142" stroke="#2a2a2e" strokeWidth="10" />
      <circle cx="150" cy="150" r="142" stroke="#e62b38" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${p * C} ${C + 20}`} transform="rotate(-90 150 150)" />
    </svg>
  );

  if (over) {
    return (
      <div className="cover" role="dialog" aria-label="회복 끝">
        <h1 className="title" style={{ fontSize: 34 }}>회복 끝</h1>
        <div className="dial">
          {dial(1)}
          <div role="status">
            <span style={{ fontSize: 18 }}>{name}</span>
            {set && <span className="num mid"><WR w={set.w} r={set.r} /></span>}
            <span className="mute">{last ? `지난번 ${last.r}회` : '지난번 기록 없음'}</span>
          </div>
        </div>
        <div>
          <div className="row" style={{ minHeight: 58 }}><b style={{ fontWeight: 600, fontSize: 17 }}>{restText(rest.dur)} 지나고</b><span className="num hot" style={{ fontSize: 36, lineHeight: 1 }}>+{clock((now - (rest.endAt ?? now)) / 1000)}</span></div>
          <div className="row line" style={{ minHeight: 58 }}><b style={{ fontWeight: 600, fontSize: 17 }}>총 운동 시간</b><span className="num" style={{ fontSize: 36, lineHeight: 1 }}>{total}</span></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '112px 1fr', gap: 10 }}>
          <button type="button" className="btn dark" onClick={on.more}>30초 더</button>
          <button type="button" className="btn red" onClick={on.leave}>{next ? `${next.i + 1}세트 시작` : '돌아가기'}</button>
        </div>
      </div>
    );
  }
  return (
    <div className="cover" role="dialog" aria-label="회복 중">
      <div className="row"><h1 className="title" style={{ fontSize: 34 }}>회복 중</h1><button type="button" className="text under" onClick={on.hide}>작게 보기</button></div>
      <div className="dial">
        {dial(left / rest.dur)}
        <div><span role="timer" className="num big">{clock(left)}</span><span className="mute">{restText(rest.dur)} 휴식</span></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '84px 1fr 84px', gap: 10 }}>
        <button type="button" className="btn dark" onClick={() => on.shift(-REST_STEP)}>−30초</button>
        <button type="button" className="btn chrome" onClick={on.toggle}>{running ? '잠시 멈춤' : left === rest.dur ? '재기 시작' : '이어서 재기'}</button>
        <button type="button" className="btn dark" onClick={() => on.shift(REST_STEP)}>+30초</button>
      </div>
      <div className="row"><b style={{ fontWeight: 600, fontSize: 17 }}>총 운동 시간</b><span className="num" style={{ fontSize: 46, lineHeight: 1 }}>{total}</span></div>
      <div className="note" style={{ display: 'grid', gap: 12 }}>
        <div className="row">
          <div><b>{next ? `다음은 ${name}` : name}</b><div className="small mute">{last ? `지난번에는 ${last.r}회 했어요` : '지난번 기록이 없어요'}</div></div>
          {set && <span className="num" style={{ fontSize: 32, whiteSpace: 'nowrap' }}><WR w={set.w} r={set.r} /></span>}
        </div>
        <button type="button" className="btn red" onClick={on.leave}>휴식 끝내고 다음 세트</button>
      </div>
    </div>
  );
}
