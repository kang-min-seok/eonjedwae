import { defineConfig, globalIgnores } from 'eslint/config';
import { typescriptConfig } from '@eonjedwae/eslint-config';

export default defineConfig([
  globalIgnores(['**/.next/**', '**/.turbo/**', 'apps/web/**', 'docs/**']),
  ...typescriptConfig,
]);
