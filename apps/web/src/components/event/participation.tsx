// ⑤ ⑥ 참여 중 화면. 내 응답 칸을 칠하고(⑤) 모두의 결과를 본다(⑥).
// 칠하기 그리드는 F7, 결과는 F8에서 채운다 — 지금은 참여 상태 확인용 자리다.

'use client';

import type { EventDetail, ResponseCredential } from '@eonjedwae/data';

interface ParticipationProps {
  event: EventDetail;
  credential: ResponseCredential;
}

export function Participation({ event, credential }: ParticipationProps) {
  const me = event.respondents.find((respondent) => respondent.id === credential.responseId);
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-4 pt-6">
      <h1 className="text-[21px] font-bold">{event.title} · 언제 돼요?</h1>
      <p className="text-[15px] text-muted">{me?.name}님으로 참여 중이에요.</p>
    </main>
  );
}
