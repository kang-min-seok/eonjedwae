// 모임 화면 상태 판별. 조회 결과·이 브라우저의 편집 권한·오늘 날짜를 받아 화면이 그릴 상태 하나를 판별 유니온으로 돌려준다.
// 오류 분기를 로딩보다 먼저 두고, 이미 데이터가 있는 상태에서 백그라운드 갱신만 실패하면 데이터를 그대로 보여 준다.

import { isExpired } from '@eonjedwae/core';
import type { EventDetail, ResponseCredential } from '@eonjedwae/data';

export type EventView =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'not-found' }
  | { kind: 'expired'; event: EventDetail }
  | { kind: 'name'; event: EventDetail; staleCredential: boolean }
  | { kind: 'ready'; event: EventDetail; credential: ResponseCredential };

export interface EventViewInput {
  /** undefined = 아직 받은 적 없음, null = 없는 모임 */
  data: EventDetail | null | undefined;
  isError: boolean;
  /** undefined = 하이드레이션 전이라 아직 모름 */
  credential: ResponseCredential | null | undefined;
  today: string;
}

export function resolveEventView({ data, isError, credential, today }: EventViewInput): EventView {
  if (data === undefined) return isError ? { kind: 'error' } : { kind: 'loading' };
  if (data === null) return { kind: 'not-found' };
  if (isExpired(data.lastDate, today)) return { kind: 'expired', event: data };
  if (credential === undefined) return { kind: 'loading' };
  if (!credential) return { kind: 'name', event: data, staleCredential: false };
  const mine = data.respondents.some((respondent) => respondent.id === credential.responseId);
  return mine
    ? { kind: 'ready', event: data, credential }
    : { kind: 'name', event: data, staleCredential: true };
}
