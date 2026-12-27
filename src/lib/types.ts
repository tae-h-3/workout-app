export type Part = '팔' | '가슴' | '등' | '하체' | '어깨';
export type Tool = '이지바벨' | '일자바벨' | '바벨' | '덤벨' | '케이블' | '머신' | '맨몸';

export interface Exercise {
  /** 이름이 곧 id다. 백업 파일을 사람이 읽을 수 있게 하기 위해서다. */
  id: string;
  short: string;
  part: Part;
  tool: Tool;
  /** + / − 버튼을 한 번 눌렀을 때 바뀌는 무게(kg) */
  step: number;
  /** 한 팔씩 하는 운동이면 true */
  perArm?: boolean;
  /** 부위보다 자세한 이름 (삼두, 이두) */
  muscle?: string;
  /** 총 무게를 구할 때 곱하는 수. 양손에 덤벨을 들면 2 */
  mult: 1 | 2;
  tips: string[];
}

export interface RoutineItem { ex: string; sets: number; w: number; rMin: number; rMax: number }
export interface Routine { id: string; name: string; tag: Part; items: RoutineItem[] }

export interface SetLog { w: number; r: number; done: boolean }
export interface SessionItem { ex: string; sets: SetLog[]; sec: number }
export interface Session {
  id: string;
  /** YYYY-MM-DD, 폰의 현지 날짜 */
  date: string;
  start: number;
  sec: number;
  routineId: string;
  name: string;
  tag: Part;
  items: SessionItem[];
  mood: number | null;
  memo: string;
}

export interface Rest {
  /** 이번 휴식의 길이(초) */
  dur: number;
  /** 재는 중이면 끝나는 시각, 멈춰 있으면 null */
  endAt: number | null;
  /** 멈춰 있을 때 남은 시간(초) */
  left: number;
  open: boolean;
}

export interface Active {
  session: Session;
  /** 지금 하는 운동의 순서 */
  k: number;
  /** 지금 운동을 보기 시작한 시각 */
  since: number;
  /** 마지막으로 세트를 끝낸 시각 */
  lastAt: number | null;
  /** 마무리 화면으로 넘어간 시각 */
  endedAt: number | null;
  rest: Rest | null;
}

export type BodyKey = 'weight' | 'muscle' | 'fat';
export type BodyLog = { date: string } & Partial<Record<BodyKey, number>>;

export interface Data {
  v: 1;
  exercises: Record<string, Exercise>;
  routines: Routine[];
  sessions: Session[];
  body: BodyLog[];
  active: Active | null;
  lastBackup: number | null;
}
