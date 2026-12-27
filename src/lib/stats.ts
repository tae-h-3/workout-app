import type { Data, Exercise, Part, Routine, Session, SessionItem, SetLog } from './types';
import { daysBetween } from './format';

export const doneSets = (it: SessionItem) => it.sets.filter((s) => s.done);
export const volume = (it: SessionItem, ex?: Exercise) => doneSets(it).reduce((a, s) => a + s.w * s.r, 0) * (ex?.mult ?? 1);
export const sessionVolume = (s: Session, exs: Data['exercises']) => s.items.reduce((a, it) => a + volume(it, exs[it.ex]), 0);
export const sessionSets = (s: Session) => s.items.reduce((a, it) => a + doneSets(it).length, 0);
export const byDate = (a: Session, b: Session) => a.date.localeCompare(b.date) || a.start - b.start;

export interface History { date: string; sets: SetLog[]; top: number; volume: number }

/** 한 운동의 기록을 오래된 순서로 */
export function history(d: Data, ex: string): History[] {
  return [...d.sessions].sort(byDate).flatMap((s) =>
    s.items
      .filter((it) => it.ex === ex && doneSets(it).length)
      .map((it) => {
        const sets = doneSets(it);
        return { date: s.date, sets, top: Math.max(...sets.map((x) => x.w)), volume: volume(it, d.exercises[ex]) };
      }),
  );
}
export const lastOf = (d: Data, ex: string): History | undefined => history(d, ex).at(-1);

/** 마지막에 한 루틴의 다음 순서를 오늘 루틴으로 고른다 */
export function nextRoutine(d: Data): Routine | undefined {
  const usable = d.routines.filter((r) => r.items.length);
  const last = [...d.sessions].sort(byDate).at(-1);
  const i = usable.findIndex((r) => r.id === last?.routineId);
  return usable[(i + 1) % usable.length];
}

/** Epley 공식으로 1회 최대 무게를 추정 */
export const oneRepMax = (sets: SetLog[]) => Math.max(0, ...sets.map((s) => (s.r > 1 ? s.w * (1 + s.r / 30) : s.w)));

export function growthText(h: History[]): [string, string] {
  const [a, b] = [h[0], h[h.length - 1]];
  if (h.length < 2) return ['여기서부터', '시작이에요'];
  const days = daysBetween(a.date, b.date);
  const span = days >= 14 ? `${Math.round(days / 7)}주 동안` : days ? `${days}일 동안` : '오늘 하루';
  if (b.top > a.top) return [span, `${+(b.top - a.top).toFixed(2)}kg 늘었어요`];
  const reps = (x: History) => x.sets.reduce((n, s) => n + s.r, 0);
  if (b.top === a.top && reps(b) > reps(a)) return [span, `${reps(b) - reps(a)}회 늘었어요`];
  return ['최고 기록은', `${Math.max(...h.map((x) => x.top))}kg이에요`];
}

/** 지난번과 비교해 가장 눈에 띄게 늘어난 운동 하나 */
export function bestGain(d: Data, s: Session): { text: string; label: string } | null {
  let reps: { n: number; label: string } | null = null;
  for (const it of s.items) {
    const now = doneSets(it);
    const last = lastOf(d, it.ex);
    if (!now.length || !last) continue;
    const short = d.exercises[it.ex]?.short ?? it.ex;
    const top = Math.max(...now.map((x) => x.w));
    if (top > last.top) return { text: `+${+(top - last.top).toFixed(2)}`, label: `${short} kg` };
    const n = now.reduce((a, x) => a + x.r, 0) - last.sets.reduce((a, x) => a + x.r, 0);
    if (top === last.top && n > (reps?.n ?? 0)) reps = { n, label: `${short} 횟수` };
  }
  return reps && { text: `+${reps.n}`, label: reps.label };
}

export function monthSetsByPart(d: Data, month: string): [Part, number][] {
  const m = new Map<Part, number>();
  for (const s of d.sessions) {
    if (!s.date.startsWith(month)) continue;
    for (const it of s.items) {
      const p = d.exercises[it.ex]?.part ?? s.tag;
      const n = doneSets(it).length;
      if (n) m.set(p, (m.get(p) ?? 0) + n);
    }
  }
  return [...m].sort((a, b) => b[1] - a[1]);
}

/** 백업한 지 7일이 넘었으면 지난 날수, 아니면 null */
export function backupDue(d: Data, today: string, toYmd: (t: number) => string): number | null {
  const first = [...d.sessions].sort(byDate)[0];
  if (!first) return null;
  const days = daysBetween(d.lastBackup ? toYmd(d.lastBackup) : first.date, today);
  return days >= 7 ? days : null;
}
