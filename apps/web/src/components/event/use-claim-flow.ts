// 이름 눌러 가져오기 흐름 훅. claim_response를 부르고 결과(성공 지표, 없는 이름·만료·실패 안내)를 화면 공통으로 처리한다.
// ④ 이름 중복 안내와 응답자 목록이 같은 가져오기 동작을 쓰게 하려고 분리했다.

import { isDataError } from '@eonjedwae/data';
import { useToast } from '@/components/ui/toast';
import { track } from '@/lib/analytics';
import type { AnalyticsEvents } from '@/lib/analytics';
import { useMessages } from '@/lib/i18n/i18n-provider';
import { useClaim } from '@/lib/queries';

type ClaimSource = AnalyticsEvents['response_claimed']['from'];

export function useClaimFlow(slug: string) {
  const claim = useClaim(slug);
  const toast = useToast();
  const { errors } = useMessages();

  function start(name: string, from: ClaimSource) {
    // 이름 입력 화면에서 가져오면 권한 저장과 함께 화면이 바뀌어 mutate()의 onSuccess가 불리지 않는다 — promise로 받는다
    claim.mutateAsync(name).then(
      () => {
        track('response_claimed', { event_slug: slug, from });
        toast.show(errors.claimed);
      },
      (error: unknown) => {
        if (isDataError(error, 'NOT_FOUND')) toast.show(errors.claimNotFound);
        else if (isDataError(error, 'EXPIRED')) toast.show(errors.expired);
        else toast.show(errors.claimFailed);
      },
    );
  }

  return { start, isPending: claim.isPending };
}
