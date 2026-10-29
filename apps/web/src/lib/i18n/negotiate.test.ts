// negotiate.ts 테스트 — 헤더 없음은 ko, 지원 언어 없음은 en, q값 순서와 지역 서브태그.

import { describe, expect, it } from 'vitest';
import { negotiateLocale } from '@/lib/i18n/negotiate';

describe('negotiateLocale', () => {
  it('헤더가 없으면 ko', () => {
    expect(negotiateLocale(null)).toBe('ko');
    expect(negotiateLocale('')).toBe('ko');
    expect(negotiateLocale('  ')).toBe('ko');
  });

  it('지역 서브태그는 언어로 비교한다', () => {
    expect(negotiateLocale('ko-KR,ko;q=0.9')).toBe('ko');
    expect(negotiateLocale('en-US,en;q=0.9')).toBe('en');
  });

  it('q값이 높은 지원 언어를 고른다', () => {
    expect(negotiateLocale('en;q=0.3,ko;q=0.8')).toBe('ko');
    expect(negotiateLocale('ja,en;q=0.5')).toBe('en');
    expect(negotiateLocale('ja,ko;q=0.5,en;q=0.4')).toBe('ko');
  });

  it('지원 언어가 없으면 en', () => {
    expect(negotiateLocale('ja')).toBe('en');
    expect(negotiateLocale('fr-CA')).toBe('en');
    expect(negotiateLocale('*')).toBe('en');
  });

  it('잘못된 q값·q=0은 무시한다', () => {
    expect(negotiateLocale('ko;q=abc,en;q=0.5')).toBe('en');
    expect(negotiateLocale('ko;q=0,en;q=0.1')).toBe('en');
  });
});
