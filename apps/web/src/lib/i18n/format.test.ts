// format.ts 테스트 — ko 출력이 기존 화면 표기와 글자 단위로 같은지, en 표기.

import { describe, expect, it } from 'vitest';
import {
  dateLabel,
  fullDateLabel,
  monthName,
  monthTitle,
  weekdayHeads,
  weekdayShort,
} from '@/lib/i18n/format';

describe('ko 표기는 기존과 같다', () => {
  it('요일·날짜', () => {
    expect(weekdayHeads('ko')).toEqual(['일', '월', '화', '수', '목', '금', '토']);
    expect(weekdayShort('2026-11-07', 'ko')).toBe('토');
    expect(dateLabel('2026-10-25', 'ko')).toBe('10/25(일)');
    expect(dateLabel('2026-11-07', 'ko')).toBe('11/7(토)');
    expect(fullDateLabel('2026-10-25', 'ko')).toBe('10월 25일 일요일');
  });

  it('달', () => {
    expect(monthTitle(2026, 10, 'ko')).toBe('2026년 10월');
    expect(monthName(2027, 1, 'ko')).toBe('1월');
  });
});

describe('en 표기', () => {
  it('요일·날짜', () => {
    expect(weekdayHeads('en')).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    expect(dateLabel('2026-10-25', 'en')).toBe('Sun 10/25');
    expect(fullDateLabel('2026-10-25', 'en')).toBe('Sunday, October 25');
  });

  it('달', () => {
    expect(monthTitle(2026, 10, 'en')).toBe('October 2026');
    expect(monthName(2027, 1, 'en')).toBe('January');
  });
});
