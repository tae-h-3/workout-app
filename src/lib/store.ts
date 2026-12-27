'use client';
import { useSyncExternalStore } from 'react';
import type { Data } from './types';
import { seed } from './seed';

/**
 * 모든 기록은 이 파일을 거쳐 폰의 localStorage에 저장된다.
 * 나중에 서버 DB로 옮기려면 load와 save만 바꾸면 된다.
 */
const KEY = 'workout-app:v1';

let data: Data | null = null;
let failed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const d = JSON.parse(raw) as Data;
    return { ...d, exercises: { ...seed().exercises, ...d.exercises } };
  } catch {
    // 읽지 못한 원본은 덮어쓰지 않고 따로 남긴다
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) localStorage.setItem(`${KEY}:broken`, raw);
    } catch { /* 저장소를 아예 쓸 수 없는 환경 */ }
    return seed();
  }
}

function save(d: Data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
    failed = false;
  } catch {
    failed = true;
  }
}

export const getData = () => (data ??= load());

export function setData(d: Data) {
  data = d;
  save(d);
  emit();
}
export function update(fn: (draft: Data) => void) {
  const draft = structuredClone(getData());
  fn(draft);
  setData(draft);
}

function subscribe(f: () => void) {
  listeners.add(f);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { data = load(); emit(); } };
  addEventListener('storage', onStorage);
  return () => { listeners.delete(f); removeEventListener('storage', onStorage); };
}

/** 서버에서 미리 그릴 때는 기록이 없으므로 null */
export const useData = () => useSyncExternalStore<Data | null>(subscribe, getData, () => null);
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => failed, () => false);
