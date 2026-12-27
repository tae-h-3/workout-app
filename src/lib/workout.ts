import type { Active, Data, Rest, Routine, Session } from './types';
import { ymd } from './format';
import { doneSets, lastOf } from './stats';

/** 휴식은 항상 2분에서 시작하고 30초 단위로만 바꾼다 */
export const REST = 120;
export const REST_STEP = 30;
const FORGOT_MS = 30 * 60 * 1000;

export function buildSession(d: Data, r: Routine, now: number, date = ymd(now)): Session {
  return {
    id: `${date}-${now.toString(36)}`,
    date,
    start: now,
    sec: 0,
    routineId: r.id,
    name: r.name,
    tag: r.tag,
    items: r.items.map((it) => {
      const last = lastOf(d, it.ex);
      return {
        ex: it.ex,
        sec: 0,
        sets: Array.from({ length: it.sets }, (_, i) => {
          const p = last?.sets[i];
          return { w: it.w, r: p && p.w === it.w ? p.r : it.rMax, done: false };
        }),
      };
    }),
    mood: null,
    memo: '',
  };
}

export const startWorkout = (d: Data, r: Routine, now: number): Active => ({
  session: buildSession(d, r, now), k: 0, since: now, lastAt: null, endedAt: null, rest: null,
});

export const currentSet = (a: Active, k = a.k) => a.session.items[k].sets.findIndex((s) => !s.done);

/** 지금 운동에 남은 세트가 있으면 그대로, 없으면 아직 안 끝난 다음 운동 */
export function nextTarget(a: Active): { k: number; i: number } | null {
  const n = a.session.items.length;
  for (let step = 0; step < n; step++) {
    const k = (a.k + step) % n;
    const i = currentSet(a, k);
    if (i >= 0) return { k, i };
  }
  return null;
}

/** 끝내는 걸 잊고 한참 뒤에 열었다면 마지막 세트 직후를 끝난 시각으로 본다 */
export const effectiveNow = (a: Active, now: number) => {
  const base = a.lastAt ?? a.session.start;
  return now - base > FORGOT_MS ? base + REST * 1000 : now;
};

/* 아래 함수들은 store.update 안에서 초안(draft)을 직접 바꾼다 */

export function goTo(a: Active, k: number, now: number) {
  a.session.items[a.k].sec += Math.max(0, (effectiveNow(a, now) - a.since) / 1000);
  a.k = k;
  a.since = now;
}

export function completeSet(a: Active, now: number) {
  const i = currentSet(a);
  if (i < 0) return;
  a.session.items[a.k].sets[i].done = true;
  a.lastAt = now;
  a.rest = nextTarget(a) ? { dur: REST, endAt: now + REST * 1000, left: REST, open: true } : null;
}

export const restLeft = (r: Rest, now: number) => (r.endAt === null ? r.left : Math.ceil((r.endAt - now) / 1000));
export const restDone = (r: Rest | null, now: number): r is Rest => !!r && r.endAt !== null && now >= r.endAt;

export function openRest(a: Active) {
  a.rest = a.rest ? { ...a.rest, open: true } : { dur: REST, endAt: null, left: REST, open: true };
}
export function hideRest(a: Active) {
  if (!a.rest) return;
  a.rest = a.rest.endAt === null && a.rest.left === a.rest.dur ? null : { ...a.rest, open: false };
}
export function toggleRest(a: Active, now: number) {
  const r = a.rest;
  if (!r) return;
  a.rest = r.endAt === null ? { ...r, endAt: now + r.left * 1000 } : { ...r, left: Math.max(1, restLeft(r, now)), endAt: null };
}
export function shiftRest(a: Active, by: number, now: number) {
  const r = a.rest;
  if (!r) return;
  const dur = Math.max(REST_STEP, Math.min(600, r.dur + by));
  const left = Math.max(1, restLeft(r, now) + dur - r.dur);
  a.rest = { ...r, dur, left, endAt: r.endAt === null ? null : now + left * 1000 };
}
export function moreRest(a: Active, now: number) {
  a.rest = { dur: REST_STEP, endAt: now + REST_STEP * 1000, left: REST_STEP, open: true };
}
export function leaveRest(a: Active, now: number) {
  a.rest = null;
  const t = nextTarget(a);
  if (t && t.k !== a.k) goTo(a, t.k, now);
}

export function endWorkout(a: Active, now: number) {
  goTo(a, a.k, now);
  a.endedAt = effectiveNow(a, now);
  a.rest = null;
}
export function resumeWorkout(a: Active, now: number) {
  a.endedAt = null;
  a.since = now;
}

/** 끝낸 세트만 남기고 저장한다. 루틴의 무게는 이번에 든 무게로 맞춘다. */
export function saveWorkout(d: Data, mood: number | null, memo: string) {
  const a = d.active;
  if (!a) return;
  const items = a.session.items.map((it) => ({ ...it, sec: Math.round(it.sec), sets: doneSets(it) })).filter((it) => it.sets.length);
  if (items.length) {
    d.sessions.push({ ...a.session, items, mood, memo: memo.trim(), sec: Math.round(((a.endedAt ?? a.session.start) - a.session.start) / 1000) });
    const r = d.routines.find((x) => x.id === a.session.routineId);
    for (const it of items) {
      const t = r?.items.find((x) => x.ex === it.ex);
      if (t) t.w = Math.max(...it.sets.map((s) => s.w));
    }
  }
  d.active = null;
}
