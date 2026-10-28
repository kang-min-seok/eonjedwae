// TanStack Query 훅 모음. 컴포넌트는 @eonjedwae/data의 api를 직접 부르지 않고 이 훅만 쓴다.
// 모임 조회 캐시 키와 갱신 규칙(10초 신선, 탭 복귀 시 갱신), 참여·가져오기 후 편집 권한 저장을 한 곳에서 정한다.
// 모임 만들기 훅은 홈 첫 로드에서 supabase-js를 빼려고 create-event-query.ts로 따로 둔다.

import { claimResponse, getEvent, joinEvent, saveSlots, sendFeedback } from '@eonjedwae/data';
import type { EventDetail, ResponseCredential } from '@eonjedwae/data';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getDataClient } from '@/lib/data-client';
import { setCredential } from '@/lib/local-response';

const EVENT_STALE_MS = 10_000;

export const eventKeys = {
  detail: (slug: string) => ['event', slug] as const,
};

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
  request: (slug: string, name: string) => Promise<ResponseCredential>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => request(slug, name),
    /** 새 응답이 목록에 들어온 뒤에 권한을 저장한다 — 먼저 저장하면 화면이 "목록에 없는 응답"으로 보고 권한을 지운다. */
    onSuccess: async (credential) => {
      await queryClient.invalidateQueries({ queryKey: eventKeys.detail(slug) }).catch(() => {});
      setCredential(slug, credential);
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
