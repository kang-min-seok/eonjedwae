// 모노레포 공용 ESLint 규칙. any 금지와 상위 경로(../) 임포트 금지를 모든 패키지에 강제한다.
// 규칙을 패키지로 빼서 루트와 web 설정이 같은 규칙을 공유하고, 코딩 원칙을 리뷰가 아니라 린트로 지키게 했다.

import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export const sharedRules = {
  '@typescript-eslint/no-explicit-any': 'error',
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          group: ['../*'],
          message: '상위 경로 상대 임포트 대신 패키지 subpath 임포트(#…) 또는 별칭을 쓰세요.',
        },
      ],
    },
  ],
};

export const typescriptConfig = [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { rules: sharedRules },
];
