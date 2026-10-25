// paint.ts 표 테스트 — 시작 칸 상태로 칠함/지움 결정, 사각형 적용(역방향 포함), 하루 전체 토글.

import { describe, expect, it } from 'vitest';
import { applyPaintRect, paintModeAt, sortedCodes, toggleCode, toggleCodes } from '#paint';
import { dayCodes, encodeSlot } from '#slots';

const code = (dateIndex: number, slot: number) => encodeSlot({ dateIndex, slot });

describe('paint', () => {
  it('시작 칸이 비어 있으면 칠하고, 칠해져 있으면 지운다', () => {
    const set = new Set([code(0, 36)]);
    expect(paintModeAt(set, code(0, 36))).toBe(false);
    expect(paintModeAt(set, code(0, 37))).toBe(true);
  });

  it.each([
    {
      name: '정방향 사각형',
      anchor: { dateIndex: 0, slot: 36 },
      current: { dateIndex: 1, slot: 37 },
      expected: [code(0, 36), code(0, 37), code(1, 36), code(1, 37)],
    },
    {
      name: '역방향 드래그도 같은 사각형',
      anchor: { dateIndex: 1, slot: 37 },
      current: { dateIndex: 0, slot: 36 },
      expected: [code(0, 36), code(0, 37), code(1, 36), code(1, 37)],
    },
    {
      name: '한 칸',
      anchor: { dateIndex: 2, slot: 40 },
      current: { dateIndex: 2, slot: 40 },
      expected: [code(2, 40)],
    },
  ])('$name', ({ anchor, current, expected }) => {
    const result = applyPaintRect({
      snapshot: new Set(),
      anchor,
      current,
      visibleDates: [0, 1, 2, 3],
      paint: true,
    });
    expect(sortedCodes(result)).toEqual(expected);
  });

  it('지우기 사각형은 스냅샷에서 사각형만 뺀다', () => {
    const snapshot = new Set([code(0, 36), code(0, 37), code(0, 38)]);
    const result = applyPaintRect({
      snapshot,
      anchor: { dateIndex: 0, slot: 37 },
      current: { dateIndex: 0, slot: 38 },
      visibleDates: [0, 1],
      paint: false,
    });
    expect(sortedCodes(result)).toEqual([code(0, 36)]);
    expect(snapshot.size).toBe(3);
  });

  it('페이지 밖 날짜는 무시한다', () => {
    const result = applyPaintRect({
      snapshot: new Set(),
      anchor: { dateIndex: 9, slot: 0 },
      current: { dateIndex: 0, slot: 0 },
      visibleDates: [0, 1],
      paint: true,
    });
    expect(result.size).toBe(0);
  });

  it('한 칸 토글', () => {
    expect(sortedCodes(toggleCode(new Set([1]), 1))).toEqual([]);
    expect(sortedCodes(toggleCode(new Set([1]), 2))).toEqual([1, 2]);
  });

  it('하루 전체: 일부만 칠해져 있으면 전부 칠하고, 전부 칠해져 있으면 전부 지운다', () => {
    const day = dayCodes(0, 36, 40);
    const partial = toggleCodes(new Set([code(0, 37), code(1, 36)]), day);
    expect(sortedCodes(partial)).toEqual([...day, code(1, 36)]);
    const cleared = toggleCodes(partial, day);
    expect(sortedCodes(cleared)).toEqual([code(1, 36)]);
  });
});
