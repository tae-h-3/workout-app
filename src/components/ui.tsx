'use client';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import type { Part } from '@/lib/types';
import { kg } from '@/lib/format';

/** 숫자 옆에 작게 붙는 단위 */
export const U = ({ children }: { children: ReactNode }) => <span className="u">{children}</span>;
export const WR = ({ w, r, unit = '회' }: { w: number; r: ReactNode; unit?: string }) => <>{kg(w)}<U>kg</U> × {r}<U>{unit}</U></>;
export const Tag = ({ part }: { part: Part | '오늘' }) => <span className={`tag ${part}`}>{part}</span>;

export const Chevron = ({ d = 'right' }: { d?: 'left' | 'right' }) => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
    <path d={d === 'left' ? 'M12.5 4L6.5 10l6 6' : 'M7.5 4l6 6-6 6'} />
  </svg>
);
export const Back = ({ to, children }: { to: string; children: ReactNode }) => <a className="back" href={`#/${to}`}><Chevron d="left" />{children}</a>;

export const Check = ({ on, hot, red }: { on: boolean; hot?: boolean; red?: boolean }) => (
  <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none" style={{ display: 'block', margin: 'auto', flex: 'none' }}>
    <circle cx="14" cy="14" r="12.5" fill={on ? (red ? '#e62b38' : '#e4e4e7') : 'none'} stroke={on ? (red ? '#e62b38' : '#fff') : hot ? '#ff4552' : '#7c7c83'} strokeWidth="2" />
    {on && <path d="M8.5 14.5l4 4 7.5-8.5" stroke={red ? '#fff' : '#0b0b0c'} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

export function Stepper({ label, value, unit, onStep }: { label: string; value: string | number; unit: string; onStep: (dir: 1 | -1) => void }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`${label} 줄이기`} onClick={() => onStep(-1)}>−</button>
      <div><div className="num" style={String(value).length > 3 ? { fontSize: 31, lineHeight: '40px' } : undefined}>{value}</div><div style={{ fontSize: 13 }}>{unit}</div></div>
      <button type="button" aria-label={`${label} 늘리기`} onClick={() => onStep(1)}>+</button>
    </div>
  );
}

export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [onClose]);
  return (
    <div className="sheet" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={label}>{children}</div>
    </div>
  );
}

const TABS = [['', '운동'], ['calendar', '달력'], ['growth', '성장'], ['body', '몸']];
export const Tabs = ({ on }: { on: string }) => (
  <nav className="tabs" aria-label="메뉴">
    {TABS.map(([p, t]) => <a key={p} href={`#/${p}`} aria-current={on === p ? 'page' : undefined}>{t}</a>)}
  </nav>
);

type Msg = { text: string; undo?: () => void } | null;
let msg: Msg = null;
let timer: ReturnType<typeof setTimeout>;
const subs = new Set<() => void>();
const show = (m: Msg) => { msg = m; subs.forEach((f) => f()); };
export function toast(text: string, undo?: () => void) {
  clearTimeout(timer);
  show({ text, undo });
  timer = setTimeout(() => show(null), undo ? 7000 : 3000);
}
export function Toast() {
  const m = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => msg, () => null);
  if (!m) return null;
  return <div className="toast" role="status"><span>{m.text}</span>{m.undo && <button type="button" onClick={() => { m.undo?.(); show(null); }}>되돌리기</button>}</div>;
}
