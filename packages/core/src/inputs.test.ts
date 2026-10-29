// heat.ts, limits.ts, slug.ts, event-input.ts 테스트 — 농도 단계, 코드 포인트 글자 수, slug 형식, 입력 스키마·메시지 키.

import { describe, expect, it } from 'vitest';
import { createEventInputSchema, feedbackSchema, nameSchema, titleSchema } from '#event-input';
import { heatLevel } from '#heat';
import { charLength } from '#limits';
import { generateSlug, isValidSlug } from '#slug';
import { isValidationMessage } from '#validation-message';

const today = '2026-10-25';

function firstMessage(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.error?.issues[0]?.message;
}

describe('heatLevel', () => {
  it('0명은 0, 전원은 5, 나머지는 비례', () => {
    expect(heatLevel(0, 4)).toBe(0);
    expect(heatLevel(4, 4)).toBe(5);
    expect(heatLevel(1, 4)).toBe(2);
    expect(heatLevel(1, 50)).toBe(1);
  });
});

describe('charLength', () => {
  it('이모지를 한 글자로 센다', () => {
    expect(charLength('민수😀')).toBe(3);
  });
});

describe('slug', () => {
  it('생성한 slug는 형식을 만족한다', () => {
    let seed = 0;
    const slug = generateSlug((size) => seed++ % size);
    expect(slug).toHaveLength(8);
    expect(isValidSlug(slug)).toBe(true);
    expect(isValidSlug('abcdefgl')).toBe(false);
    expect(isValidSlug('abc')).toBe(false);
  });
});

describe('입력 스키마', () => {
  it('이름은 앞뒤 공백을 지우고 1~12자', () => {
    expect(nameSchema.parse('  민수 ')).toBe('민수');
    expect(nameSchema.safeParse('   ').success).toBe(false);
    expect(nameSchema.safeParse('가'.repeat(13)).success).toBe(false);
  });

  it('모임 이름은 비어도 되고 30자까지', () => {
    expect(titleSchema.parse(' ')).toBe('');
    expect(titleSchema.safeParse('가'.repeat(31)).success).toBe(false);
  });

  it('의견은 1~500자', () => {
    expect(feedbackSchema.safeParse('').success).toBe(false);
    expect(feedbackSchema.safeParse('좋아요').success).toBe(true);
  });

  it('모임 생성 입력', () => {
    const schema = createEventInputSchema(today);
    expect(
      schema.safeParse({ title: '', mode: 'time', dates: [today], startSlot: 36, endSlot: 48 })
        .success,
    ).toBe(true);
    expect(schema.safeParse({ title: '', mode: 'date', dates: [today] }).success).toBe(true);
    expect(
      schema.safeParse({ title: '', mode: 'time', dates: [today], startSlot: 36, endSlot: 37 })
        .success,
    ).toBe(false);
    expect(schema.safeParse({ title: '', mode: 'date', dates: [] }).success).toBe(false);
    expect(schema.safeParse({ title: '', mode: 'date', dates: ['2026-10-24'] }).success).toBe(
      false,
    );
    expect(schema.safeParse({ title: '', mode: 'date', dates: [today, today] }).success).toBe(
      false,
    );
  });

  it('실패 메시지는 언어 중립 키다', () => {
    const schema = createEventInputSchema(today);
    expect(firstMessage(nameSchema.safeParse('   '))).toBe('nameRequired');
    expect(firstMessage(nameSchema.safeParse('가'.repeat(13)))).toBe('nameTooLong');
    expect(firstMessage(titleSchema.safeParse('가'.repeat(31)))).toBe('titleTooLong');
    expect(firstMessage(feedbackSchema.safeParse(''))).toBe('feedbackRequired');
    expect(firstMessage(schema.safeParse({ title: '', mode: 'date', dates: [] }))).toBe('datesMin');
    expect(firstMessage(schema.safeParse({ title: '', mode: 'date', dates: [today, today] }))).toBe(
      'datesDuplicate',
    );
    expect(firstMessage(schema.safeParse({ title: '', mode: 'date', dates: ['2026-10-24'] }))).toBe(
      'datesUnselectable',
    );
    expect(
      firstMessage(
        schema.safeParse({ title: '', mode: 'time', dates: [today], startSlot: 36, endSlot: 37 }),
      ),
    ).toBe('timeRangeTooShort');
  });

  it('메시지 키 판정', () => {
    expect(isValidationMessage('nameRequired')).toBe(true);
    expect(isValidationMessage('이름을 입력해 주세요')).toBe(false);
  });
});
