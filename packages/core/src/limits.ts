// 입력·모임 크기 제한 상수. 화면 사전 검증과 MSW 목이 쓰고, 최종 검증은 서버 SQL이 같은 값으로 한다.
// 값이 SQL 체크 제약·RPC 검사와 어긋나면 화면은 통과시키고 서버가 거절하므로, 바꿀 때는 마이그레이션과 같이 바꾼다.

export const NAME_MAX_LENGTH = 12;
export const TITLE_MAX_LENGTH = 30;
export const FEEDBACK_MAX_LENGTH = 500;

export const DATES_MIN_COUNT = 1;
export const DATES_MAX_COUNT = 31;
/** 오늘(KST)부터 이 일수 뒤까지 고를 수 있다(양 끝 포함). */
export const DATE_WINDOW_DAYS = 90;

export const RESPONDENTS_MAX = 50;

/** 마지막 후보 날짜 뒤 이 일수가 지나면 모임이 만료된다. */
export const EXPIRY_DAYS = 30;

/** 서버 SQL·목 DB 안전망용 기본 제목. 화면은 사전의 defaultTitle을 채워 보낸다. */
export const DEFAULT_EVENT_TITLE = '우리 모임';

/** 글자 수를 SQL `char_length`와 같게(코드 포인트 기준) 센다. */
export function charLength(text: string): number {
  return [...text].length;
}
