import { describe, expect, it } from 'vitest';
import { seed } from './seed';
import { exportText, parseBackup } from './backup';
import { ymd } from './format';
import { backupDue, bestGain, growthText, history, lastOf, nextRoutine, oneRepMax, sessionVolume } from './stats';
import * as W from './workout';

const T = new Date(2026, 11, 26, 19, 0).getTime();
const DAY = 86400000;

function doWorkout(d = seed(), at = T, change?: (a: ReturnType<typeof W.startWorkout>) => void) {
  const a = (d.active = W.startWorkout(d, d.routines[0], at));
  change?.(a);
  let now = at;
  while (W.nextTarget(a)) { now += 60000; W.completeSet(a, now); if (a.rest) W.leaveRest(a, now); }
  W.endWorkout(a, now);
  W.saveWorkout(d, 3, ' 메모 ');
  return d;
}

describe('운동 저장', () => {
  it('총 무게는 양손 덤벨을 두 배로 센다', () => {
    const d = doWorkout();
    // 15×12×5 + 15×15×5 + 15×15×5 + 6×15×5×2 + 6×20×5×2
    expect(sessionVolume(d.sessions[0], d.exercises)).toBe(900 + 1125 + 1125 + 900 + 1200);
    expect(d.sessions[0]).toMatchObject({ date: '2026-12-26', sec: 25 * 60, memo: '메모', mood: 3 });
    expect(d.active).toBeNull();
  });
  it('끝내지 않은 세트는 저장하지 않는다', () => {
    const d = seed();
    d.active = W.startWorkout(d, d.routines[0], T);
    W.completeSet(d.active, T + 1000);
    W.endWorkout(d.active, T + 2000);
    W.saveWorkout(d, null, '');
    expect(d.sessions[0].items).toHaveLength(1);
    expect(d.sessions[0].items[0].sets).toHaveLength(1);
  });
  it('한 세트도 안 했으면 기록을 남기지 않는다', () => {
    const d = seed();
    d.active = W.startWorkout(d, d.routines[0], T);
    W.endWorkout(d.active, T + 1000);
    W.saveWorkout(d, null, '');
    expect(d.sessions).toHaveLength(0);
  });
  it('끝내는 걸 잊으면 마지막 세트 2분 뒤를 끝난 시각으로 본다', () => {
    const d = seed();
    const a = W.startWorkout(d, d.routines[0], T);
    W.completeSet(a, T + 60000);
    W.endWorkout(a, T + 5 * 3600000);
    expect(a.endedAt).toBe(T + 180000);
    expect(a.session.items[0].sec).toBe(180);
  });
  it('다음 운동은 지난번 횟수와 바뀐 무게로 시작한다', () => {
    const d = doWorkout(seed(), T, (a) => { a.session.items[0].sets.forEach((s, i) => { s.w = 20; s.r = 10 - i; }); });
    expect(d.routines[0].items[0].w).toBe(20);
    expect(W.buildSession(d, d.routines[0], T + DAY).items[0].sets.map((s) => [s.w, s.r])).toEqual([[20, 10], [20, 9], [20, 8], [20, 7], [20, 6]]);
  });
});

describe('휴식 타이머', () => {
  const begin = () => { const d = seed(); const a = W.startWorkout(d, d.routines[0], T); W.completeSet(a, T); return a; };
  it('세트를 끝내면 2분이 바로 시작된다', () => {
    const a = begin();
    expect(W.restLeft(a.rest!, T)).toBe(120);
    expect(W.restLeft(a.rest!, T + 18000)).toBe(102);
    expect(W.restDone(a.rest, T + 119999)).toBe(false);
    expect(W.restDone(a.rest, T + 120000)).toBe(true);
  });
  it('30초씩 바꾸고, 다음 휴식은 다시 2분이다', () => {
    const a = begin();
    W.shiftRest(a, 30, T);
    expect(a.rest).toMatchObject({ dur: 150, left: 150 });
    for (let i = 0; i < 9; i++) W.shiftRest(a, -30, T);
    expect(a.rest!.dur).toBe(30);
    W.leaveRest(a, T);
    W.completeSet(a, T + 1000);
    expect(a.rest!.dur).toBe(120);
  });
  it('멈추면 시간이 가지 않는다', () => {
    const a = begin();
    W.toggleRest(a, T + 20000);
    expect(W.restLeft(a.rest!, T + 90000)).toBe(100);
    W.toggleRest(a, T + 90000);
    expect(W.restLeft(a.rest!, T + 100000)).toBe(90);
  });
  it('직접 열면 멈춘 채로 기다린다', () => {
    const d = seed(); const a = W.startWorkout(d, d.routines[0], T);
    W.openRest(a);
    expect(a.rest).toMatchObject({ endAt: null, left: 120, open: true });
    W.hideRest(a);
    expect(a.rest).toBeNull();
  });
  it('운동의 마지막 세트 뒤에는 다음 운동으로, 전체 마지막 세트 뒤에는 휴식 없이', () => {
    const d = seed(); const a = W.startWorkout(d, d.routines[0], T);
    for (let i = 0; i < 5; i++) W.completeSet(a, T);
    expect(W.nextTarget(a)).toEqual({ k: 1, i: 0 });
    W.leaveRest(a, T);
    expect(a.k).toBe(1);
    while (W.nextTarget(a)) { W.completeSet(a, T); if (a.rest) W.leaveRest(a, T); }
    expect(a.rest).toBeNull();
  });
});

describe('기록 돌아보기', () => {
  it('성장 문구', () => {
    const d = doWorkout();
    doWorkout(d, T + 21 * DAY, (a) => { a.session.items[0].sets.forEach((s) => { s.w = 20; }); });
    expect(growthText(history(d, '라잉 트라이셉스 익스텐션'))).toEqual(['3주 동안', '5kg 늘었어요']);
    expect(lastOf(d, '라잉 트라이셉스 익스텐션')?.top).toBe(20);
  });
  it('같은 무게로 횟수가 늘면 횟수를 보여준다', () => {
    const d = doWorkout(seed(), T, (a) => { a.session.items[0].sets.forEach((s) => { s.r = 10; }); });
    const s = W.buildSession(d, d.routines[0], T + DAY);
    s.items[0].sets.forEach((x, i) => { x.done = true; x.r = i < 2 ? 11 : 10; });
    expect(bestGain(d, s)).toEqual({ text: '+2', label: '익스텐션 횟수' });
  });
  it('1회 최대 무게', () => {
    expect(Math.round(oneRepMax([{ w: 15, r: 12, done: true }]))).toBe(21);
    expect(oneRepMax([{ w: 100, r: 1, done: true }])).toBe(100);
  });
  it('루틴은 차례로 돌아간다', () => {
    const d = doWorkout();
    d.routines.push({ id: 'b', name: '가슴', tag: '가슴', items: [{ ex: '벤치프레스', sets: 3, w: 40, rMin: 10, rMax: 10 }] });
    expect(nextRoutine(d)?.id).toBe('b');
  });
  it('백업 알림은 7일째부터', () => {
    const d = doWorkout();
    expect(backupDue(d, ymd(T + 6 * DAY), ymd)).toBeNull();
    expect(backupDue(d, ymd(T + 7 * DAY), ymd)).toBe(7);
  });
});

describe('백업', () => {
  it('내보낸 파일을 불러오면 그대로 돌아온다', () => {
    const d = doWorkout();
    d.exercises['벤치프레스'].tips.push('발 고정');
    d.body.push({ date: '2026-12-26', weight: 70.5 });
    expect(parseBackup(exportText(d))).toEqual(d);
  });
  it('다른 파일은 거절한다', () => {
    for (const t of ['', '{}', '[]', '{"app":"workout-app","v":1,"sessions":[{}]}']) expect(() => parseBackup(t)).toThrow();
  });
});
