// 참여·가져오기 결과를 모임 캐시에 바로 넣는다. 모임을 다시 읽지 않아도 새 응답자(또는 서버의 최신 칸)가 목록에 보이게 한다.
// 늦게 도착하는 이전 조회와의 경쟁을 막는 순서(취소 → 넣기)를 훅(queries.ts)과 떼어 두어 QueryClient만으로 검증한다.

import { upsertRespondent } from '@eonjedwae/data';
import type { EventDetail, Respondent } from '@eonjedwae/data';
import type { QueryClient } from '@tanstack/react-query';
import { eventKeys } from '@/lib/event-keys';

/** 진행 중인 조회는 넣기 전에 취소한다 — 참여 전에 시작된 조회가 나중에 와서 새 응답자 없는 목록으로 덮지 않게. */
export async function putRespondent(
  queryClient: QueryClient,
  slug: string,
  respondent: Respondent,
): Promise<void> {
  const queryKey = eventKeys.detail(slug);
  await queryClient.cancelQueries({ queryKey });
  queryClient.setQueryData<EventDetail | null>(queryKey, (event) =>
    event ? { ...event, respondents: upsertRespondent(event.respondents, respondent) } : event,
  );
}
