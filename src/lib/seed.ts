import type { Data, Exercise, Part, Tool } from './types';

const STEP: Record<Tool, number> = { 이지바벨: 5, 일자바벨: 5, 바벨: 2.5, 덤벨: 2, 케이블: 5, 머신: 5, 맨몸: 2.5 };

export function makeExercise(name: string, part: Part, tool: Tool, extra: Partial<Exercise> = {}): Exercise {
  const last = name.trim().split(/\s+/).pop() ?? name;
  return { id: name, short: last.slice(0, 5), part, tool, step: STEP[tool], mult: tool === '덤벨' ? 2 : 1, tips: [], ...extra };
}

const LIBRARY: Exercise[] = [
  makeExercise('라잉 트라이셉스 익스텐션', '팔', '이지바벨', { muscle: '삼두' }),
  makeExercise('케이블 푸쉬다운', '팔', '케이블', { muscle: '삼두' }),
  makeExercise('스탠딩 바벨컬', '팔', '일자바벨', { muscle: '이두' }),
  makeExercise('스탠딩 해머컬', '팔', '덤벨', { perArm: true, muscle: '이두' }),
  makeExercise('스탠딩 덤벨컬', '팔', '덤벨', { muscle: '이두' }),
  makeExercise('로프 푸쉬다운', '팔', '케이블', { muscle: '삼두' }),
  makeExercise('오버헤드 익스텐션', '팔', '덤벨', { mult: 1, muscle: '삼두' }),
  makeExercise('클로즈그립 벤치프레스', '팔', '바벨', { muscle: '삼두' }),
  makeExercise('벤치 딥스', '팔', '맨몸', { muscle: '삼두' }),
  makeExercise('프리처컬', '팔', '이지바벨', { muscle: '이두' }),
  makeExercise('인클라인 덤벨컬', '팔', '덤벨', { muscle: '이두' }),
  makeExercise('케이블컬', '팔', '케이블', { muscle: '이두' }),
  makeExercise('벤치프레스', '가슴', '바벨'),
  makeExercise('인클라인 덤벨프레스', '가슴', '덤벨'),
  makeExercise('체스트프레스 머신', '가슴', '머신', { short: '체스트' }),
  makeExercise('펙덱 플라이', '가슴', '머신'),
  makeExercise('딥스', '가슴', '맨몸'),
  makeExercise('랫풀다운', '등', '케이블'),
  makeExercise('바벨로우', '등', '바벨'),
  makeExercise('시티드 케이블로우', '등', '케이블'),
  makeExercise('원암 덤벨로우', '등', '덤벨', { perArm: true }),
  makeExercise('풀업', '등', '맨몸'),
  makeExercise('스쿼트', '하체', '바벨'),
  makeExercise('레그프레스', '하체', '머신'),
  makeExercise('레그 익스텐션', '하체', '머신'),
  makeExercise('레그컬', '하체', '머신'),
  makeExercise('루마니안 데드리프트', '하체', '바벨'),
  makeExercise('오버헤드프레스', '어깨', '바벨'),
  makeExercise('사이드 레터럴 레이즈', '어깨', '덤벨'),
  makeExercise('페이스풀', '어깨', '케이블'),
];

export function seed(): Data {
  return {
    v: 1,
    exercises: Object.fromEntries(LIBRARY.map((e) => [e.id, { ...e }])),
    routines: [
      {
        id: 'arms',
        name: '삼두·이두',
        tag: '팔',
        items: [
          { ex: '라잉 트라이셉스 익스텐션', sets: 5, w: 15, rMin: 10, rMax: 12 },
          { ex: '케이블 푸쉬다운', sets: 5, w: 15, rMin: 15, rMax: 15 },
          { ex: '스탠딩 바벨컬', sets: 5, w: 15, rMin: 15, rMax: 15 },
          { ex: '스탠딩 해머컬', sets: 5, w: 6, rMin: 15, rMax: 15 },
          { ex: '스탠딩 덤벨컬', sets: 5, w: 6, rMin: 20, rMax: 20 },
        ],
      },
    ],
    sessions: [],
    body: [],
    active: null,
    lastBackup: null,
  };
}
