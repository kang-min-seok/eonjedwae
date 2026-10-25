// web 앱 Vitest 설정. src 아래 *.test.ts(x)를 대상으로 한다.
// 앱 코드가 @/ 별칭으로 임포트하므로 테스트에서도 같은 별칭이 풀리도록 맞췄다.

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // tsconfig의 "@/*" 경로 별칭을 테스트에서도 쓴다
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
});
