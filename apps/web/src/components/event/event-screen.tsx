// ④ ⑤ ⑥ 모임 화면의 상태 기계. 조회·편집 권한·오늘 날짜로 상태를 정해 로딩·오류·없음·만료·이름 입력·참여 중 화면을 고른다.
// 목록에서 사라진 응답(삭제·목 초기화)의 권한은 최신 조회가 끝난 뒤에만 지워, 참여 직후 갱신 전 상태에서 잘못 지우지 않게 한다.

'use client';

import { todayKst } from '@eonjedwae/core';
import { useEffect, useRef, useState } from 'react';
import { resolveEventView } from '@/components/event/event-view';
import { NameGate } from '@/components/event/name-gate';
import { Participation } from '@/components/event/participation';
import { LoadingMessage, NewEventLink, StatusMessage } from '@/components/ui/status-message';
import { track } from '@/lib/analytics';
import { isCreator, setCredential, useCredential } from '@/lib/local-response';
import { useEventQuery } from '@/lib/queries';
import { markVisitedAsGuest } from '@/lib/visit-origin';

export function EventScreen({ slug }: { slug: string }) {
  const query = useEventQuery(slug);
  const credential = useCredential(slug);
  const [today] = useState(todayKst);
  const view = resolveEventView({
    data: query.data,
    isError: query.isError,
    credential,
    today,
  });
  const staleCredential = view.kind === 'name' && view.staleCredential;
  const viewed = useRef(false);

  useEffect(() => {
    if (staleCredential && !query.isFetching) setCredential(slug, null);
  }, [staleCredential, query.isFetching, slug]);

  useEffect(() => {
    if (viewed.current || !query.data || credential === undefined) return;
    viewed.current = true;
    const creator = isCreator(slug);
    if (!creator) markVisitedAsGuest();
    track('event_page_viewed', {
      event_slug: slug,
      is_creator: creator,
      has_local_response: credential !== null,
      respondent_count: query.data.respondents.length,
    });
  }, [query.data, credential, slug]);

  switch (view.kind) {
    case 'loading':
      return <LoadingMessage />;
    case 'error':
      return (
        <StatusMessage
          title="모임을 불러오지 못했어요"
          body="인터넷 연결을 확인하고 다시 시도해 주세요."
          action={
            <button
              type="button"
              onClick={() => void query.refetch()}
              className="h-13 rounded-xl bg-accent font-semibold text-accent-ink"
            >
              다시 시도
            </button>
          }
        />
      );
    case 'not-found':
      return <StatusMessage title="없거나 기간이 끝난 모임이에요" action={<NewEventLink />} />;
    case 'expired':
      return (
        <StatusMessage
          title="기간이 끝난 모임이에요"
          body={`'${view.event.title}'의 마지막 날짜가 지났어요. 새 모임을 만들어 주세요.`}
          action={<NewEventLink />}
        />
      );
    case 'name':
      return <NameGate event={view.event} />;
    case 'ready':
      // 결과 화면에서 다른 이름을 가져오면 응답이 바뀐다. 다시 마운트해야 이전 응답의 칠한 칸·저장 대기열이 새 응답으로 넘어가지 않는다
      return (
        <Participation
          key={view.credential.responseId}
          event={view.event}
          credential={view.credential}
        />
      );
  }
}
