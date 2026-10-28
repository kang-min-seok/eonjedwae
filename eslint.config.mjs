// 루트 ESLint 설정. apps/web을 뺀 packages/*에 공용 TypeScript 규칙을 적용한다.
// apps/web은 Next 전용 규칙이 필요해 자기 설정을 쓰므로 여기서 빼고, 나머지 패키지는 루트 설정 하나로 관리한다.

import { defineConfig, globalIgnores } from 'eslint/config';
import { typescriptConfig } from '@eonjedwae/eslint-config';

export default defineConfig([
  globalIgnores(['**/.next/**', '**/.turbo/**', 'apps/web/**', 'docs/**']),
  ...typescriptConfig,
  // 루트 scripts/는 Node에서 돌리는 도구 스크립트다(pnpm lint:scripts)
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: { console: 'readonly', process: 'readonly', fetch: 'readonly' } },
  },
]);
