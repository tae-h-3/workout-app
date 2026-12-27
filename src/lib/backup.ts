import type { Data } from './types';
import { seed } from './seed';

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isNum = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
const isDate = (x: unknown) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

const okExercise = (x: unknown) => isObj(x) && typeof x.id === 'string' && typeof x.short === 'string' && typeof x.part === 'string'
  && typeof x.tool === 'string' && isNum(x.step) && isNum(x.mult) && Array.isArray(x.tips) && x.tips.every((t) => typeof t === 'string');
const okRoutine = (x: unknown) => isObj(x) && typeof x.id === 'string' && typeof x.name === 'string' && typeof x.tag === 'string'
  && Array.isArray(x.items) && x.items.every((i) => isObj(i) && typeof i.ex === 'string' && [i.sets, i.w, i.rMin, i.rMax].every(isNum));
const okSession = (x: unknown) => isObj(x) && typeof x.id === 'string' && isDate(x.date) && isNum(x.start) && isNum(x.sec)
  && typeof x.name === 'string' && typeof x.memo === 'string' && Array.isArray(x.items)
  && x.items.every((i) => isObj(i) && typeof i.ex === 'string' && Array.isArray(i.sets) && i.sets.every((s) => isObj(s) && isNum(s.w) && isNum(s.r)));

export const exportText = (d: Data) => JSON.stringify({ app: 'workout-app', ...d, active: null }, null, 2);

/** 잘못된 파일을 불러와 기존 기록을 망가뜨리지 않도록 모양을 확인한다 */
export function parseBackup(text: string): Data {
  let x: unknown;
  try { x = JSON.parse(text); } catch { throw new Error('백업 파일이 아니에요.'); }
  const ok = isObj(x) && x.app === 'workout-app' && x.v === 1 && isObj(x.exercises) && Object.values(x.exercises).every(okExercise)
    && Array.isArray(x.routines) && x.routines.every(okRoutine) && Array.isArray(x.sessions) && x.sessions.every(okSession)
    && Array.isArray(x.body) && x.body.every((b) => isObj(b) && isDate(b.date));
  if (!ok) throw new Error('이 앱에서 만든 백업 파일이 아니거나 내용이 깨져 있어요.');
  const b = x as unknown as Data;
  return {
    v: 1,
    exercises: { ...seed().exercises, ...b.exercises },
    routines: b.routines,
    sessions: b.sessions,
    body: b.body,
    active: null,
    lastBackup: isNum(b.lastBackup) ? b.lastBackup : null,
  };
}
