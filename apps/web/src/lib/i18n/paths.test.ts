// paths.ts 테스트 — 언어별 앱 안 주소와 언어 없는 공유 주소.

import { describe, expect, it } from 'vitest';
import { localePath, shareEventPath } from '@/lib/i18n/paths';

describe('localePath', () => {
  it('ko는 그대로', () => {
    expect(localePath('ko', '/')).toBe('/');
    expect(localePath('ko', '/?step=time')).toBe('/?step=time');
    expect(localePath('ko', '/e/x/share')).toBe('/e/x/share');
  });

  it('en은 /en 접두사', () => {
    expect(localePath('en', '/')).toBe('/en');
    expect(localePath('en', '/?step=time')).toBe('/en?step=time');
    expect(localePath('en', '/e/x/share')).toBe('/en/e/x/share');
  });
});

describe('shareEventPath', () => {
  it('언어 없이 /e/<slug>', () => {
    expect(shareEventPath('abcd2345')).toBe('/e/abcd2345');
  });
});
