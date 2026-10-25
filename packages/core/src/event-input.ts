// 화면 사전 검증용 zod 스키마 — 이름, 모임 이름, 모임 생성 입력, 의견. 최종 검증은 서버 SQL이 같은 규칙으로 한다.
// 검증 메시지를 화면에 그대로 보여 줄 수 있도록 한국어로 둔다.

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

export const nameSchema = z
  .string()
  .trim()
  .refine((value) => charLength(value) > 0, '이름을 입력해 주세요')
  .refine((value) => charLength(value) <= NAME_MAX_LENGTH, `이름은 ${NAME_MAX_LENGTH}자까지예요`);

export const titleSchema = z
  .string()
  .trim()
  .refine(
    (value) => charLength(value) <= TITLE_MAX_LENGTH,
    `모임 이름은 ${TITLE_MAX_LENGTH}자까지예요`,
  );

export const feedbackSchema = z
  .string()
  .trim()
  .refine((value) => charLength(value) > 0, '내용을 입력해 주세요')
  .refine(
    (value) => charLength(value) <= FEEDBACK_MAX_LENGTH,
    `${FEEDBACK_MAX_LENGTH}자까지 보낼 수 있어요`,
  );

function datesSchema(today: string) {
  return z
    .array(z.string().refine(isIsoDate, '날짜 형식이 아니에요'))
    .min(DATES_MIN_COUNT, '날짜를 하나 이상 골라 주세요')
    .max(DATES_MAX_COUNT, `날짜는 ${DATES_MAX_COUNT}개까지 고를 수 있어요`)
    .refine((dates) => new Set(dates).size === dates.length, '같은 날짜가 두 번 있어요')
    .refine(
      (dates) => dates.every((date) => isSelectableDate(date, today)),
      '고를 수 없는 날짜가 있어요',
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
        '시간 범위는 1시간 이상이어야 해요',
      ),
    z.object({ ...base, mode: z.literal('date') }),
  ]);
}
