// dates.ts 테스트 — KST 오늘(UTC 15:00 경계), 형식 검증, 라벨, 선택 가능 범위, 만료, 달력.

import { describe, expect, it } from 'vitest';
import {
  addDays,
  calendarMonth,
  calendarMonthsFrom,
  dateLabel,
  datesBetween,
  diffDays,
  isExpired,
  isIsoDate,
  isSelectableDate,
  normalizeDates,
  todayKst,
} from '#dates';

describe('dates', () => {
  it('KST 오늘은 UTC 15:00에 하루 넘어간다', () => {
    expect(todayKst(new Date('2026-10-25T14:59:59Z'))).toBe('2026-10-25');
    expect(todayKst(new Date('2026-10-25T15:00:00Z'))).toBe('2026-10-26');
    expect(todayKst(new Date('2026-12-31T15:00:00Z'))).toBe('2027-01-01');
  });

  it('YYYY-MM-DD 형식과 실제 날짜만 통과한다', () => {
    expect(isIsoDate('2026-10-25')).toBe(true);
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('2026-1-5')).toBe(false);
    expect(isIsoDate('20261025')).toBe(false);
  });

  it('날짜 산술과 정규화', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(diffDays('2026-10-25', '2027-01-23')).toBe(90);
    expect(normalizeDates(['2026-10-27', '2026-10-25', '2026-10-27'])).toEqual([
      '2026-10-25',
      '2026-10-27',
    ]);
    expect(datesBetween('2026-10-27', '2026-10-25')).toEqual([
      '2026-10-25',
      '2026-10-26',
      '2026-10-27',
    ]);
  });

  it('라벨', () => {
    expect(dateLabel('2026-10-25')).toBe('10/25(일)');
    expect(dateLabel('2026-11-07')).toBe('11/7(토)');
  });

  it('오늘부터 90일 뒤까지 고를 수 있다', () => {
    const today = '2026-10-25';
    expect(isSelectableDate('2026-10-24', today)).toBe(false);
    expect(isSelectableDate(today, today)).toBe(true);
    expect(isSelectableDate(addDays(today, 90), today)).toBe(true);
    expect(isSelectableDate(addDays(today, 91), today)).toBe(false);
  });

  it('마지막 날짜 + 30일이 오늘보다 앞이면 만료', () => {
    expect(isExpired('2026-09-25', '2026-10-25')).toBe(false);
    expect(isExpired('2026-09-24', '2026-10-25')).toBe(true);
  });

  it('달력은 일요일 시작 주 단위다', () => {
    const october = calendarMonth(2026, 10);
    expect(october.key).toBe('2026-10');
    expect(october.weeks[0]).toEqual([
      null,
      null,
      null,
      null,
      '2026-10-01',
      '2026-10-02',
      '2026-10-03',
    ]);
    expect(october.weeks.at(-1)?.at(-1)).toBe('2026-10-31');
    expect(calendarMonth(2026, 11).weeks.at(-1)?.at(-1)).toBeNull();
    expect(october.weeks.flat().filter(Boolean)).toHaveLength(31);
    expect(calendarMonthsFrom('2026-12-10', 2).map((month) => month.key)).toEqual([
      '2026-12',
      '2027-01',
    ]);
  });
});
