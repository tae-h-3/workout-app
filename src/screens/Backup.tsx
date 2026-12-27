import { useRef, useState } from 'react';
import type { Data } from '@/lib/types';
import { Back, toast } from '@/components/ui';
import { exportText, parseBackup } from '@/lib/backup';
import { dayText, ymd } from '@/lib/format';
import { getData, setData, update } from '@/lib/store';

export default function Backup({ d }: { d: Data }) {
  const file = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const count = (x: Data) => `운동 ${x.sessions.length}번, 몸 기록 ${x.body.length}번, 루틴 ${x.routines.length}개`;

  const save = async () => {
    const now = Date.now();
    const f = new File([exportText({ ...d, lastBackup: now })], `workout-backup-${ymd(now)}.json`, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(f);
        a.download = f.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      }
      update((x) => { x.lastBackup = now; });
      toast('백업 파일을 만들었어요');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') toast('백업 파일을 만들지 못했어요. 다시 눌러 주세요.');
    }
  };
  const read = async (f?: File) => {
    setError(''); setIncoming(null);
    if (!f) return;
    try { setIncoming(parseBackup(await f.text())); } catch (e) { setError((e as Error).message); }
    if (file.current) file.current.value = '';
  };
  const restore = () => {
    if (!incoming) return;
    const before = getData();
    setData(incoming);
    setIncoming(null);
    toast('기록을 불러왔어요', () => setData(before));
  };
  return (
    <div className="page">
      <header className="hero">
        <Back to="">오늘</Back>
        <h1 className="title">백업</h1>
        <p style={{ margin: '8px 0 16px', color: 'var(--soft)' }}>기록은 이 폰에만 저장돼요. 앱을 지우거나 폰을 바꾸기 전에 백업 파일을 만들어 iCloud Drive나 카카오톡 나에게 보내기에 보관하세요.</p>
        <button type="button" className="btn red" onClick={save}>백업 내보내기</button>
        <p className="small mute" style={{ marginTop: 10 }}>{d.lastBackup ? `마지막 백업: ${dayText(ymd(d.lastBackup))}` : '아직 백업한 적이 없어요.'} 지금 {count(d)}가 있어요.</p>
      </header>
      <section className="body">
        <h2>백업 불러오기</h2>
        <p style={{ margin: '6px 0 12px', color: 'var(--soft)' }}>백업 파일을 고르면 지금 기록을 파일 내용으로 바꿔요.</p>
        <input ref={file} id="file" type="file" accept="application/json,.json" hidden onChange={(e) => read(e.target.files?.[0])} />
        {!incoming && <button type="button" className="btn steel" disabled={!!d.active} onClick={() => file.current?.click()}>백업 파일 고르기</button>}
        {d.active && <p className="small mute" style={{ marginTop: 8 }}>진행 중인 운동을 끝낸 뒤에 불러올 수 있어요.</p>}
        {error && <p role="alert" className="hot" style={{ marginTop: 10, fontWeight: 600 }}>{error}</p>}
        {incoming && (
          <div className="note" style={{ display: 'grid', gap: 10 }}>
            <p><b>파일:</b> {count(incoming)}</p>
            <p><b>지금:</b> {count(d)}</p>
            <p>지금 기록은 사라지고 파일 내용으로 바뀌어요.</p>
            <button type="button" className="btn red" onClick={restore}>이 파일로 바꾸기</button>
            <button type="button" className="text" onClick={() => setIncoming(null)}>취소</button>
          </div>
        )}
      </section>
    </div>
  );
}
