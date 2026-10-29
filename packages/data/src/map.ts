// DB 행(snake_case) → 도메인 타입(camelCase) 변환. 모드별 판별 유니온을 만들고 RPC 반환 행의 빈 값을 걸러 낸다.
// 생성 타입은 RPC `returns table` 결과를 항상 있는 값으로 표시하므로, 행이 비어 오는 경우는 여기서 오류로 바꾼다.

import { DataError } from '#errors';
import { byName } from '#respondents';
import type { EventDetail, JoinResult, Respondent } from '#types';

/** 모임 조회 select. responses는 컬럼 권한 때문에 반드시 나열해야 한다(`*` 금지). */
export const EVENT_SELECT =
  'id,slug,title,mode,dates,start_slot,end_slot,last_date,responses(id,name,slots,updated_at)';

export interface ResponseRow {
  id: string;
  name: string;
  slots: number[];
  updated_at: string;
}

export interface EventRow {
  id: string;
  slug: string;
  title: string;
  mode: string;
  dates: string[];
  start_slot: number | null;
  end_slot: number | null;
  last_date: string;
  responses: ResponseRow[];
}

function toRespondent(row: ResponseRow): Respondent {
  return { id: row.id, name: row.name, slots: row.slots, updatedAt: row.updated_at };
}

export function toEventDetail(row: EventRow): EventDetail {
  const base = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    dates: row.dates,
    lastDate: row.last_date,
    respondents: row.responses.map(toRespondent).sort(byName),
  };
  if (row.mode === 'date') return { ...base, mode: 'date' };
  if (row.mode === 'time' && row.start_slot !== null && row.end_slot !== null) {
    return { ...base, mode: 'time', startSlot: row.start_slot, endSlot: row.end_slot };
  }
  throw new DataError('UNKNOWN', { cause: row });
}

/** `join_event`·`claim_response`가 돌려주는 행. 응답 id는 `response_id`로 온다. */
export interface JoinRow extends Omit<ResponseRow, 'id'> {
  response_id: string;
  token: string;
}

/** 참여·가져오기 RPC의 첫 행 → 편집 권한 + 응답자. 비어 있으면 계약 위반이다. */
export function toJoinResult(rows: readonly JoinRow[] | null): JoinResult {
  const row = rows?.[0];
  if (!row?.response_id || !row.token) throw new DataError('UNKNOWN', { cause: rows });
  return {
    credential: { responseId: row.response_id, token: row.token },
    respondent: toRespondent({ ...row, id: row.response_id }),
  };
}

/** 스칼라를 돌려주는 RPC(slug, updated_at)의 값. supabase-js는 `T | null`로 주지만 성공 응답에서 비면 계약 위반이다. */
export function requireValue<T>(value: T | null): T {
  if (value === null) throw new DataError('UNKNOWN');
  return value;
}
