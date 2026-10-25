// web 앱 ESLint 설정. Next.js 권장 규칙(core-web-vitals, typescript)에 공용 규칙을 더한다.
// create-next-app 기본 설정에 공용 규칙만 얹어, Next 규칙과 레포 공통 원칙을 함께 적용한다.

import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { sharedRules } from '@eonjedwae/eslint-config';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { rules: sharedRules },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'public/**']),
]);
