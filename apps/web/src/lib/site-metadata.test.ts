// site-metadata.ts 테스트 — 언어별 탭 제목(구분자 통일)과 홈 구조화 데이터.

import { describe, expect, it } from 'vitest';
import { siteJsonLd, siteTitle } from '@/lib/site-metadata';

describe('siteTitle', () => {
  it('브랜드와 설명을 같은 구분자로 잇는다', () => {
    expect(siteTitle('ko')).toBe('언제돼 — 링크 하나로 모임 시간 정하기');
    expect(siteTitle('en')).toBe('WhenOkay — Find a time to meet with one link');
  });
});

describe('siteJsonLd', () => {
  it('언어별 주소·언어·다른 언어 브랜드', () => {
    expect(siteJsonLd('ko')).toMatchObject({
      name: '언제돼',
      alternateName: ['WhenOkay'],
      url: 'https://eonjedwae-alpha.vercel.app/',
      inLanguage: 'ko',
    });
    expect(siteJsonLd('en')).toMatchObject({
      name: 'WhenOkay',
      alternateName: ['언제돼'],
      url: 'https://eonjedwae-alpha.vercel.app/en',
      inLanguage: 'en',
    });
  });
});
