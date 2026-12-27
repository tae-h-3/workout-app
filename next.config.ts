import type { NextConfig } from 'next';

// 깃허브 Pages는 /저장소이름 아래에 배포되므로 배포할 때만 BASE_PATH를 넣는다.
const basePath = process.env.BASE_PATH ?? '';

const config: NextConfig = {
  output: 'export',
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default config;
