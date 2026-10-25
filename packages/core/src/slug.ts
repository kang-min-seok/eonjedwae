// 모임 주소 slug 규칙. 헷갈리는 글자(소문자 l·o, 대문자 I·O, 숫자 0·1)를 뺀 56자에서 8자를 고른다.
// 실제 발급은 서버 SQL이 하고, 여기 규칙은 MSW 목 발급과 주소 형식 사전 확인에 쓴다.

export const SLUG_ALPHABET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const SLUG_LENGTH = 8;
const SLUG_PATTERN = /^[a-km-np-zA-HJ-NP-Z2-9]{8}$/;

export function isValidSlug(value: string): boolean {
  return SLUG_PATTERN.test(value);
}

export function generateSlug(randomIndex: (size: number) => number): string {
  return Array.from(
    { length: SLUG_LENGTH },
    () => SLUG_ALPHABET[randomIndex(SLUG_ALPHABET.length)],
  ).join('');
}
