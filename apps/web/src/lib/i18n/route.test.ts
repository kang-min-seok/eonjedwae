// route.ts 테스트 — /ko 정리(308), /en 통과, 영어 헤더의 홈 이동(307), 나머지 rewrite.

import { describe, expect, it } from 'vitest';
import { resolveLocaleRoute } from '@/lib/i18n/route';

const KO = 'ko-KR,ko;q=0.9';
const EN = 'en-US,en;q=0.9';

describe('resolveLocaleRoute', () => {
  it('/ko 접두사는 308로 지운다(쿼리 유지)', () => {
    expect(resolveLocaleRoute('/ko', '', EN)).toEqual({
      kind: 'redirect',
      status: 308,
      location: '/',
      varyByLanguage: false,
    });
    expect(resolveLocaleRoute('/ko/e/x', '?a=1', null)).toMatchObject({
      status: 308,
      location: '/e/x?a=1',
    });
  });

  it('/en은 헤더와 무관하게 통과', () => {
    expect(resolveLocaleRoute('/en', '', KO)).toEqual({ kind: 'pass', locale: 'en' });
    expect(resolveLocaleRoute('/en/e/x', '', null)).toEqual({ kind: 'pass', locale: 'en' });
  });

  it('홈은 영어·미지원 헤더면 307 /en, 헤더가 없으면 ko', () => {
    expect(resolveLocaleRoute('/', '', null)).toEqual({
      kind: 'rewrite',
      locale: 'ko',
      destination: '/ko',
    });
    expect(resolveLocaleRoute('/', '?step=time', EN)).toEqual({
      kind: 'redirect',
      status: 307,
      location: '/en?step=time',
      varyByLanguage: true,
    });
    expect(resolveLocaleRoute('/', '', 'ja')).toMatchObject({ status: 307, location: '/en' });
  });

  it('모임 주소는 헤더 언어로 rewrite', () => {
    expect(resolveLocaleRoute('/e/x', '', EN)).toEqual({
      kind: 'rewrite',
      locale: 'en',
      destination: '/en/e/x',
    });
    expect(resolveLocaleRoute('/e/x', '', null)).toMatchObject({ destination: '/ko/e/x' });
  });

  it('언어처럼 보이는 다른 세그먼트는 접두사가 아니다', () => {
    expect(resolveLocaleRoute('/english', '', KO)).toMatchObject({ destination: '/ko/english' });
  });
});
