// ⑥ 모두의 시간 패널. 추천 시간 카드, 히트맵(날짜만 모드는 날짜별 막대), 응답자 목록(눌러 가져오기), 모임 만들기 입구, 의견 보내기를 묶는다.
// 내 칸은 서버 값 대신 지금 칠하고 있는 로컬 값으로 반영된 people을 받아, 저장 전에도 결과가 바로 맞게 보인다.

'use client';

import type { EventDetail, Respondent } from '@eonjedwae/data';
import { BestTimes } from '@/components/event/best-times';
import { CreateOwnEvent } from '@/components/event/create-own-event';
import { DateBars } from '@/components/event/date-bars';
import { Heatmap } from '@/components/event/heatmap';
import { Respondents } from '@/components/event/respondents';
import type { GridPaging } from '@/components/event/use-grid-paging';
import { useClaimFlow } from '@/components/event/use-claim-flow';
import { FeedbackLink } from '@/components/ui/feedback-link';

interface ResultsProps {
  event: EventDetail;
  people: readonly Respondent[];
  myId: string;
  paging: GridPaging;
}

export function Results({ event, people, myId, paging }: ResultsProps) {
  const claimFlow = useClaimFlow(event.slug);

  return (
    <section className="flex flex-col gap-4">
      <BestTimes event={event} people={people} />
      {event.mode === 'time' ? (
        <Heatmap event={event} people={people} paging={paging} />
      ) : (
        <DateBars dates={event.dates} people={people} />
      )}
      <Respondents
        respondents={people}
        myId={myId}
        claiming={claimFlow.isPending}
        onClaim={(name) => claimFlow.start(name, 'respondent_list')}
      />
      <CreateOwnEvent eventSlug={event.slug} />
      <FeedbackLink eventSlug={event.slug} />
    </section>
  );
}
