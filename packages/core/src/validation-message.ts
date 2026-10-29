// 검증 실패 메시지 키. core는 언어를 모르므로 zod 스키마는 키만 내고, 화면이 사전으로 번역한다.
// zod를 끌어오지 않는 모듈이라 화면이 키 판정만 할 때 첫 로드 번들에 zod가 실리지 않는다.

export const VALIDATION_MESSAGES = [
  'nameRequired',
  'nameTooLong',
  'titleTooLong',
  'feedbackRequired',
  'feedbackTooLong',
  'dateFormat',
  'datesMin',
  'datesMax',
  'datesDuplicate',
  'datesUnselectable',
  'timeRangeTooShort',
] as const;

export type ValidationMessage = (typeof VALIDATION_MESSAGES)[number];

export function isValidationMessage(value: unknown): value is ValidationMessage {
  return VALIDATION_MESSAGES.some((message) => message === value);
}
