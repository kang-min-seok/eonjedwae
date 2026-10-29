// site-url.ts 테스트 — 예전 주소만 경로·쿼리를 유지해 대표 주소로 옮긴다.

import { describe, expect, it } from 'vitest';
import { legacyRedirectUrl } from '@/lib/site-url';

describe('legacyRedirectUrl', () => {
  it('예전 주소는 경로·쿼리를 유지해 대표 주소로', () => {
    expect(legacyRedirectUrl('eonjedwae-alpha.vercel.app', '/e/abcd2345', '')).toBe(
      'https://whenokay.com/e/abcd2345',
    );
    expect(legacyRedirectUrl('Eonjedwae-Alpha.vercel.app', '/', '?step=time')).toBe(
      'https://whenokay.com/?step=time',
    );
  });

  it('대표 주소·미리보기 배포·로컬은 그대로', () => {
    expect(legacyRedirectUrl('whenokay.com', '/e/x', '')).toBeNull();
    expect(legacyRedirectUrl('eonjedwae-git-feat-x-kang.vercel.app', '/', '')).toBeNull();
    expect(legacyRedirectUrl('localhost:3100', '/', '')).toBeNull();
    expect(legacyRedirectUrl(null, '/', '')).toBeNull();
  });
});
