// 화면 사전 검증용 zod 스키마 — 이름, 모임 이름, 모임 생성 입력, 의견. 최종 검증은 서버 SQL이 같은 규칙으로 한다.
// 검증 메시지는 언어 중립 키(ValidationMessage)로 내고, 화면이 사전으로 번역한다.

import { z } from 'zod';
import { isIsoDate, isSelectableDate } from '#dates';
import {
  charLength,
  DATES_MAX_COUNT,
  DATES_MIN_COUNT,
  FEEDBACK_MAX_LENGTH,
  NAME_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '#limits';
import { isValidTimeRange } from '#slots';
import type { ValidationMessage } from '#validation-message';

const message = (key: ValidationMessage) => key;

export const nameSchema = z
  .string()
  .trim()
  .refine((value) => charLength(value) > 0, message('nameRequired'))
  .refine((value) => charLength(value) <= NAME_MAX_LENGTH, message('nameTooLong'));

export const titleSchema = z
  .string()
  .trim()
  .refine((value) => charLength(value) <= TITLE_MAX_LENGTH, message('titleTooLong'));

export const feedbackSchema = z
  .string()
  .trim()
  .refine((value) => charLength(value) > 0, message('feedbackRequired'))
  .refine((value) => charLength(value) <= FEEDBACK_MAX_LENGTH, message('feedbackTooLong'));

function datesSchema(today: string) {
  return z
    .array(z.string().refine(isIsoDate, message('dateFormat')))
    .min(DATES_MIN_COUNT, message('datesMin'))
    .max(DATES_MAX_COUNT, message('datesMax'))
    .refine((dates) => new Set(dates).size === dates.length, message('datesDuplicate'))
    .refine(
      (dates) => dates.every((date) => isSelectableDate(date, today)),
      message('datesUnselectable'),
    );
}

export function createEventInputSchema(today: string) {
  const base = { title: titleSchema, dates: datesSchema(today) };
  return z.discriminatedUnion('mode', [
    z
      .object({
        ...base,
        mode: z.literal('time'),
        startSlot: z.number().int(),
        endSlot: z.number().int(),
      })
      .refine(
        ({ startSlot, endSlot }) => isValidTimeRange(startSlot, endSlot),
        message('timeRangeTooShort'),
      ),
    z.object({ ...base, mode: z.literal('date') }),
  ]);
}
