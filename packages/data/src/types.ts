// 화면이 쓰는 도메인 타입. DB 행(snake_case)을 옮겨 담을 모임·응답자·생성 입력·편집 권한 모양을 정의한다.
// 모드별로 시간 값 유무가 달라 판별 유니온으로 나눴다 — mode만 확인하면 startSlot/endSlot을 null 검사 없이 쓸 수 있다.

export const EVENT_MODES = ['time', 'date'] as const;
export type EventMode = (typeof EVENT_MODES)[number];

/** 날짜는 앱 전체에서 `YYYY-MM-DD` 문자열로만 다룬다. */
export type IsoDate = string;

export interface Respondent {
  id: string;
  name: string;
  /** 시간 모드: 날짜순번 × 48 + 칸번호, 날짜만 모드: 날짜순번 */
  slots: number[];
  updatedAt: string;
}

interface EventBase {
  id: string;
  slug: string;
  title: string;
  /** 오름차순 */
  dates: IsoDate[];
  lastDate: IsoDate;
  respondents: Respondent[];
}

export interface TimeEvent extends EventBase {
  mode: 'time';
  /** 0~47, 30분 칸 번호 (0 = 00:00) */
  startSlot: number;
  /** startSlot + 2 ~ 48, 이 칸은 포함하지 않는다 */
  endSlot: number;
}

export interface DateEvent extends EventBase {
  mode: 'date';
}

export type EventDetail = TimeEvent | DateEvent;

interface CreateEventBase {
  /** 빈 문자열이면 서버가 기본 제목을 넣는다 */
  title: string;
  dates: IsoDate[];
}

export type CreateEventInput =
  | (CreateEventBase & { mode: 'time'; startSlot: number; endSlot: number })
  | (CreateEventBase & { mode: 'date' });

/** 응답 편집 권한. 브라우저 localStorage에만 둔다. */
export interface ResponseCredential {
  responseId: string;
  token: string;
}

/** 참여·가져오기 결과. 응답자 행을 같이 받아, 모임을 다시 읽지 않고 목록에 넣는다. */
export interface JoinResult {
  credential: ResponseCredential;
  respondent: Respondent;
}
