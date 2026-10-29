// TanStack Query 훅 모음. 컴포넌트는 @eonjedwae/data의 api를 직접 부르지 않고 이 훅만 쓴다.
// 모임 조회 갱신 규칙(10초 신선, 탭 복귀 시 갱신), 참여·가져오기 결과를 캐시에 넣고 편집 권한을 저장하는 순서를 한 곳에서 정한다.
// 모임 만들기 훅은 홈 첫 로드에서 supabase-js를 빼려고 create-event-query.ts로 따로 둔다.

import { claimResponse, getEvent, joinEvent, saveSlots, sendFeedback } from '@eonjedwae/data';
import type { EventDetail, JoinResult, ResponseCredential } from '@eonjedwae/data';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getDataClient } from '@/lib/data-client';
import { eventKeys } from '@/lib/event-keys';
import { setCredential } from '@/lib/local-response';
import { putRespondent } from '@/lib/respondent-cache';

const EVENT_STALE_MS = 10_000;

export function useEventQuery(slug: string) {
  return useQuery({
    queryKey: eventKeys.detail(slug),
    queryFn: () => getEvent(getDataClient(), slug),
    staleTime: EVENT_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

function useCredentialMutation(
  slug: string,
  request: (slug: string, name: string) => Promise<JoinResult>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => request(slug, name),
    /** 받은 응답자를 목록에 먼저 넣고 권한을 저장한다 — 목록에 없는 응답의 권한은 화면이 지운다. 다른 사람 변경은 기다리지 않고 맞춘다. */
    onSuccess: async ({ credential, respondent }) => {
      await putRespondent(queryClient, slug, respondent);
      setCredential(slug, credential);
      void queryClient.invalidateQueries({ queryKey: eventKeys.detail(slug) });
    },
  });
}

export function useJoin(slug: string) {
  return useCredentialMutation(slug, (target, name) => joinEvent(getDataClient(), target, name));
}

export function useClaim(slug: string) {
  return useCredentialMutation(slug, (target, name) =>
    claimResponse(getDataClient(), target, name),
  );
}

/** 저장 성공 시 캐시의 내 응답 칸을 바꿔, 다시 불러오기 전에도 결과 탭에 바로 반영되게 한다. */
export function useSaveSlots(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ credential, slots }: { credential: ResponseCredential; slots: number[] }) =>
      saveSlots(getDataClient(), credential, slots),
    onSuccess: (updatedAt, { credential, slots }) => {
      queryClient.setQueryData<EventDetail | null>(eventKeys.detail(slug), (event) =>
        event
          ? {
              ...event,
              respondents: event.respondents.map((respondent) =>
                respondent.id === credential.responseId
                  ? { ...respondent, slots, updatedAt }
                  : respondent,
              ),
            }
          : event,
      );
    },
  });
}

export function useSendFeedback(eventSlug?: string) {
  return useMutation({
    mutationFn: (message: string) => sendFeedback(getDataClient(), message, eventSlug),
  });
}
