// fixtures.ts 테스트 — 시드 모임 slug가 서버와 같은 slug 규칙(헷갈리는 글자 제외)을 지키는지.

import { isValidSlug } from '@eonjedwae/core';
import { describe, expect, it } from 'vitest';
import { allFixtures, FIXTURE_SLUGS } from '#mocks/fixtures';

describe('fixtures', () => {
  it('모든 시드 slug가 slug 규칙을 지킨다', () => {
    for (const slug of Object.values(FIXTURE_SLUGS)) expect(isValidSlug(slug), slug).toBe(true);
    for (const event of allFixtures('2026-10-25').events)
      expect(isValidSlug(event.slug)).toBe(true);
  });
});
