const pad = (n: number) => String(n).padStart(2, '0');

/** 폰의 현지 날짜를 YYYY-MM-DD로. toISOString은 UTC라서 새벽 운동이 전날로 기록된다. */
export const ymd = (t: number | Date = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const parseYmd = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const dayText = (s: string) => {
  const d = parseYmd(s);
  const year = d.getFullYear() === new Date().getFullYear() ? '' : `${d.getFullYear()}년 `;
  return `${year}${d.getMonth() + 1}월 ${d.getDate()}일`;
};
export const weekday = (s: string) => '일월화수목금토'[parseYmd(s).getDay()] + '요일';
export const daysBetween = (a: string, b: string) => Math.round((parseYmd(b).getTime() - parseYmd(a).getTime()) / 86400000);

export const clock = (sec: number) => {
  const t = Math.max(0, Math.floor(sec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  return h ? `${h}:${pad(m)}:${pad(t % 60)}` : `${m}:${pad(t % 60)}`;
};
export const restText = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return [m && `${m}분`, s && `${s}초`].filter(Boolean).join(' ') || '0초';
};
/** 부동소수점 찌꺼기 없이 무게 표시 (12.5, 15) */
export const kg = (n: number) => String(+n.toFixed(2));
export const comma = (n: number) => (+n.toFixed(1)).toLocaleString('ko-KR');
