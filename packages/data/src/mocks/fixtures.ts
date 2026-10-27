// 시나리오별 시드 모임. 날짜는 오늘(KST) 기준으로 만들어 언제 열어도 선택 가능·만료 상태가 의도대로 나온다.
// 브라우저 목과 서버 쪽 링크 미리보기(목 모드)가 같은 시드를 읽는다.

import { addDays, encodeSlot, RESPONDENTS_MAX, slotRange } from '@eonjedwae/core';
import type { MockDbState, MockEvent, MockResponse } from '#mocks/db';

export const FIXTURE_SLUGS = {
  threePeople: 'three333',
  dateMode: 'dates222',
  full: 'fifty555',
  expired: 'expired9',
} as const;

const FIXTURE_UPDATED_AT = '2026-10-25T00:00:00+00:00';
const EXPIRED_DAYS_AGO = 40;
const WEEK_DAYS = 7;
const DATE_MODE_DAYS = 14;
const SLOTS_PER_HOUR = 2;
const ALL_DAY = { start: 18, end: 48 };

function dateRange(today: string, startOffset: number, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(today, startOffset + i));
}

function timeEvent(id: string, slug: string, title: string, dates: string[]): MockEvent {
  return {
    id,
    slug,
    title,
    mode: 'time',
    dates,
    start_slot: ALL_DAY.start,
    end_slot: ALL_DAY.end,
    last_date: dates.at(-1) ?? '',
  };
}

function response(eventId: string, index: number, name: string, slots: number[]): MockResponse {
  return {
    id: `${eventId}-r${index}`,
    event_id: eventId,
    name,
    slots,
    updated_at: FIXTURE_UPDATED_AT,
    token: `fixture-token-${eventId}-${index}`,
  };
}

/** 날짜순번 → [시작 시, 끝 시) 목록을 칸 코드로. 시험판 예시 데이터 형식. */
function hoursToSlots(byDate: Record<number, [number, number][]>): number[] {
  return Object.entries(byDate).flatMap(([dateIndex, spans]) =>
    spans.flatMap(([from, to]) =>
      slotRange(from * SLOTS_PER_HOUR, to * SLOTS_PER_HOUR).map((slot) =>
        encodeSlot({ dateIndex: Number(dateIndex), slot }),
      ),
    ),
  );
}

function threePeople(today: string): MockDbState {
  const event = timeEvent(
    'event-three',
    FIXTURE_SLUGS.threePeople,
    '동기 저녁 모임',
    dateRange(today, 0, WEEK_DAYS),
  );
  return {
    events: [event],
    responses: [
      response(
        event.id,
        1,
        '지민',
        hoursToSlots({
          0: [[18, 23]],
          1: [[19, 22]],
          3: [
            [9, 12],
            [18, 24],
          ],
          5: [[10, 22]],
          6: [[14, 20]],
        }),
      ),
      response(
        event.id,
        2,
        '서연',
        hoursToSlots({ 0: [[19, 24]], 2: [[18, 21]], 3: [[20, 24]], 5: [[12, 18]], 6: [[9, 24]] }),
      ),
      response(
        event.id,
        3,
        '현우',
        hoursToSlots({ 0: [[18, 21]], 1: [[20, 24]], 3: [[18, 23]], 4: [[19, 22]], 6: [[15, 22]] }),
      ),
    ],
    feedback: [],
  };
}

function dateMode(today: string): MockDbState {
  const dates = dateRange(today, 1, DATE_MODE_DAYS);
  const event: MockEvent = {
    id: 'event-date',
    slug: FIXTURE_SLUGS.dateMode,
    title: '1박 2일 여행',
    mode: 'date',
    dates,
    start_slot: null,
    end_slot: null,
    last_date: dates.at(-1) ?? '',
  };
  return {
    events: [event],
    responses: [
      response(event.id, 1, '도윤', [0, 1, 5, 6, 12]),
      response(event.id, 2, '하은', [1, 5, 6, 7]),
      response(event.id, 3, '준서', [5, 6, 12, 13]),
    ],
    feedback: [],
  };
}

function full(today: string): MockDbState {
  const event = timeEvent(
    'event-full',
    FIXTURE_SLUGS.full,
    '동아리 정기 모임',
    dateRange(today, 1, WEEK_DAYS),
  );
  return {
    events: [event],
    responses: Array.from({ length: RESPONDENTS_MAX }, (_, i) =>
      response(event.id, i + 1, `참여자${i + 1}`, hoursToSlots({ [i % WEEK_DAYS]: [[19, 22]] })),
    ),
    feedback: [],
  };
}

function expired(today: string): MockDbState {
  const event = timeEvent(
    'event-expired',
    FIXTURE_SLUGS.expired,
    '지난달 회식',
    dateRange(today, -EXPIRED_DAYS_AGO - 2, 3),
  );
  return {
    events: [event],
    responses: [response(event.id, 1, '민준', hoursToSlots({ 0: [[19, 22]] }))],
    feedback: [],
  };
}

export const FIXTURES = { threePeople, dateMode, full, expired } as const;

/** 모든 시드 모임을 합친 상태. 서버 쪽 미리보기(목 모드)가 slug로 찾을 때 쓴다. */
export function allFixtures(today: string): MockDbState {
  const states = Object.values(FIXTURES).map((build) => build(today));
  return {
    events: states.flatMap((state) => state.events),
    responses: states.flatMap((state) => state.responses),
    feedback: [],
  };
}
