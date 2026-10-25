// event-view.ts 테스트 — 오류·로딩·없음·만료·이름 필요·참여 중 분기 순서.

import type { EventDetail } from '@eonjedwae/data';
import { describe, expect, it } from 'vitest';
import { resolveEventView } from '@/components/event/event-view';

const event: EventDetail = {
  id: 'e1',
  slug: 'three333',
  title: '모임',
  mode: 'date',
  dates: ['2026-10-25'],
  lastDate: '2026-10-25',
  respondents: [{ id: 'r1', name: '지민', slots: [], updatedAt: '' }],
};
const today = '2026-10-25';
const mine = { responseId: 'r1', token: 't' };

describe('resolveEventView', () => {
  it('데이터 없이 실패하면 오류, 아직이면 로딩', () => {
    expect(resolveEventView({ data: undefined, isError: true, credential: null, today }).kind).toBe(
      'error',
    );
    expect(
      resolveEventView({ data: undefined, isError: false, credential: null, today }).kind,
    ).toBe('loading');
  });

  it('데이터가 있으면 백그라운드 오류를 무시한다', () => {
    expect(resolveEventView({ data: event, isError: true, credential: mine, today }).kind).toBe(
      'ready',
    );
  });

  it('없는 모임과 만료', () => {
    expect(resolveEventView({ data: null, isError: false, credential: null, today }).kind).toBe(
      'not-found',
    );
    expect(
      resolveEventView({ data: event, isError: false, credential: mine, today: '2026-12-01' }).kind,
    ).toBe('expired');
  });

  it('권한이 없거나 목록에 없는 응답이면 이름 입력', () => {
    expect(
      resolveEventView({ data: event, isError: false, credential: undefined, today }).kind,
    ).toBe('loading');
    expect(
      resolveEventView({ data: event, isError: false, credential: null, today }),
    ).toMatchObject({
      kind: 'name',
      staleCredential: false,
    });
    expect(
      resolveEventView({
        data: event,
        isError: false,
        credential: { responseId: 'gone', token: 't' },
        today,
      }),
    ).toMatchObject({ kind: 'name', staleCredential: true });
  });
});
