// best-times.ts 테스트 — 전원 가능 우선, 최다 인원 + 빠진 사람, 같은 조합 연속 칸 묶기, 정렬, 날짜만 모드, 0·1명.

import { describe, expect, it } from 'vitest';
import { findBestTimes } from '#best-times';
import { encodeSlot, slotRange } from '#slots';

const range = { startSlot: 36, endSlot: 48 };
const span = (dateIndex: number, start: number, end: number) =>
  slotRange(start, end).map((slot) => encodeSlot({ dateIndex, slot }));

describe('findBestTimes', () => {
  it('응답이 없으면 빈 목록', () => {
    expect(findBestTimes({ dateCount: 3, range, people: [] })).toEqual([]);
    expect(findBestTimes({ dateCount: 3, range, people: [{ id: 'a', slots: [] }] })).toEqual([]);
  });

  it('응답 1명이면 그 사람이 칠한 덩어리', () => {
    const result = findBestTimes({
      dateCount: 2,
      range,
      people: [{ id: 'a', slots: span(1, 38, 42) }],
    });
    expect(result).toEqual([
      { dateIndex: 1, startSlot: 38, endSlot: 42, availableIds: ['a'], missingIds: [] },
    ]);
  });

  it('전원 가능한 시간을 같은 조합 연속 칸으로 묶는다', () => {
    const result = findBestTimes({
      dateCount: 2,
      range,
      people: [
        { id: 'a', slots: [...span(0, 36, 44), ...span(1, 40, 42)] },
        { id: 'b', slots: [...span(0, 38, 46), ...span(1, 40, 42)] },
      ],
    });
    expect(
      result.map(({ dateIndex, startSlot, endSlot }) => [dateIndex, startSlot, endSlot]),
    ).toEqual([
      [0, 38, 44],
      [1, 40, 42],
    ]);
    expect(result[0]?.missingIds).toEqual([]);
  });

  it('전원 가능이 없으면 최다 인원과 빠진 사람', () => {
    const result = findBestTimes({
      dateCount: 1,
      range,
      people: [
        { id: 'a', slots: span(0, 36, 40) },
        { id: 'b', slots: span(0, 38, 42) },
        { id: 'c', slots: span(0, 44, 46) },
      ],
    });
    expect(result).toEqual([
      { dateIndex: 0, startSlot: 38, endSlot: 40, availableIds: ['a', 'b'], missingIds: ['c'] },
    ]);
  });

  it('길이 내림차순, 날짜·시작 오름차순으로 상위 3개', () => {
    const people = [
      {
        id: 'a',
        slots: [
          ...span(0, 36, 38),
          ...span(1, 36, 42),
          ...span(2, 40, 42),
          ...span(3, 36, 42),
          ...span(0, 44, 46),
        ],
      },
    ];
    const result = findBestTimes({ dateCount: 4, range, people });
    expect(result.map(({ dateIndex, startSlot }) => [dateIndex, startSlot])).toEqual([
      [1, 36],
      [3, 36],
      [0, 36],
    ]);
  });

  it('날짜만 모드는 날짜별 인원으로 고른다', () => {
    const result = findBestTimes({
      dateCount: 4,
      range: null,
      people: [
        { id: 'a', slots: [0, 1, 3] },
        { id: 'b', slots: [1, 3] },
        { id: 'c', slots: [2, 3] },
      ],
    });
    expect(result).toEqual([
      {
        dateIndex: 3,
        startSlot: null,
        endSlot: null,
        availableIds: ['a', 'b', 'c'],
        missingIds: [],
      },
    ]);
  });
});
