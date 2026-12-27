let ctx: AudioContext | null = null;

/** 소리는 버튼을 누른 순간에만 켤 수 있어서 세트 완료를 누를 때 미리 준비한다 */
export function armAlarm() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state !== 'running') void ctx.resume();
  } catch { /* 소리를 못 쓰는 환경 */ }
}

export function ring() {
  navigator.vibrate?.([200, 100, 200]);
  if (!ctx || ctx.state !== 'running') return;
  [0, 0.25, 0.5].forEach((at, i) => {
    const o = ctx!.createOscillator();
    const g = ctx!.createGain();
    const t = ctx!.currentTime + at;
    o.frequency.value = i === 2 ? 1175 : 880;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g).connect(ctx!.destination);
    o.start(t);
    o.stop(t + 0.22);
  });
}
