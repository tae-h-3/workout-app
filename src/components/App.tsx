'use client';
import { useEffect } from 'react';
import { useRoute, useWakeLock } from '@/lib/hooks';
import { useData, useSaveFailed } from '@/lib/store';
import { Toast } from './ui';
import Today from '@/screens/Today';
import Workout from '@/screens/Workout';
import Finish from '@/screens/Finish';
import Calendar from '@/screens/Calendar';
import Growth from '@/screens/Growth';
import Body from '@/screens/Body';
import Memo from '@/screens/Memo';
import RoutineEdit from '@/screens/RoutineEdit';
import AddExercise from '@/screens/AddExercise';
import Tips, { TipEdit } from '@/screens/Tips';
import EditSession from '@/screens/EditSession';
import Backup from '@/screens/Backup';

export default function App() {
  const d = useData();
  const failed = useSaveFailed();
  const { name, arg } = useRoute();
  useWakeLock(!!d?.active && !d.active.endedAt);

  useEffect(() => {
    void navigator.storage?.persist?.();
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/sw.js`);
    }
  }, []);
  useEffect(() => { scrollTo(0, 0); }, [name, arg]);

  if (!d) return <main className="app" aria-busy="true" />;

  const screen = () => {
    switch (name) {
      case 'workout': return <Workout d={d} />;
      case 'finish': return <Finish d={d} />;
      case 'calendar': return <Calendar key={arg} d={d} day={arg} />;
      case 'growth': return <Growth d={d} />;
      case 'body': return <Body d={d} />;
      case 'memo': return <Memo d={d} />;
      case 'routine': return <RoutineEdit key={arg} d={d} id={arg} />;
      case 'add': return <AddExercise d={d} id={arg} />;
      case 'tips': return <Tips d={d} id={arg} />;
      case 'tip': return <TipEdit d={d} id={arg} />;
      case 'edit': return <EditSession d={d} id={arg} />;
      case 'backup': return <Backup d={d} />;
      default: return <Today d={d} />;
    }
  };
  return (
    <main className="app">
      {failed && <p role="alert" className="note" style={{ margin: 'var(--top) 20px 0' }}>저장 공간이 없어서 방금 바꾼 내용을 저장하지 못했어요. 폰의 저장 공간을 비워 주세요.</p>}
      {screen()}
      <Toast />
    </main>
  );
}
