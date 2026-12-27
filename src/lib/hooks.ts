'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';

const onHash = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };

/** 정적 배포라 서버 라우팅이 없으므로 주소의 # 뒤를 화면 이름으로 쓴다 */
export const useRoute = () => {
  const hash = useSyncExternalStore(onHash, () => location.hash, () => '');
  const [name = '', ...rest] = hash.replace(/^#\/?/, '').split('/');
  return { name, arg: decodeURIComponent(rest.join('/')) };
};
export const go = (path: string) => { location.hash = `/${path}`; };
export const swap = (path: string) => location.replace(`#/${path}`);

/** 켜져 있는 동안 현재 시각을 계속 돌려준다 */
export function useNow(on = true) {
  const [now, set] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const tick = () => set(Date.now());
    tick();
    const t = setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick); };
  }, [on]);
  return now;
}

/** 운동하는 동안 화면이 저절로 꺼지지 않게 한다 (지원하는 폰에서만) */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let live = true;
    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const l = await navigator.wakeLock.request('screen');
        if (live) lock = l; else void l.release();
      } catch { /* 절전 모드 등에서는 거절될 수 있다 */ }
    };
    void ask();
    document.addEventListener('visibilitychange', ask);
    return () => { live = false; document.removeEventListener('visibilitychange', ask); void lock?.release(); };
  }, [on]);
}
