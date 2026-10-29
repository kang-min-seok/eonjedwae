// respondent-cache.ts 테스트 — 참여는 이름순으로 추가, 가져오기는 서버 칸으로 교체, 늦게 온 이전 조회가 새 응답자를 지우지 않음.

import type { EventDetail, Respondent } from '@eonjedwae/data';
import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { eventKeys } from '@/lib/event-keys';
import { putRespondent } from '@/lib/respondent-cache';

const SLUG = 'abcdefgh';

function respondent(id: string, name: string, slots: number[] = []): Respondent {
  return { id, name, slots, updatedAt: '2026-10-29T00:00:00+00:00' };
}

function event(respondents: Respondent[]): EventDetail {
  return {
    id: 'e1',
    slug: SLUG,
    title: '모임',
    mode: 'date',
    dates: ['2026-11-01'],
    lastDate: '2026-11-01',
    respondents,
  };
}

function names(queryClient: QueryClient): string[] | undefined {
  return queryClient
    .getQueryData<EventDetail>(eventKeys.detail(SLUG))
    ?.respondents.map((current) => current.name);
}

describe('putRespondent', () => {
  it('새 응답자를 이름순 자리에 넣는다', async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(
      eventKeys.detail(SLUG),
      event([respondent('a', '서연'), respondent('c', '현우')]),
    );
    await putRespondent(queryClient, SLUG, respondent('b', '지민'));
    expect(names(queryClient)).toEqual(['서연', '지민', '현우']);
  });

  it('같은 응답은 서버의 최신 칸으로 바꾼다', async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(eventKeys.detail(SLUG), event([respondent('a', '서연', [0])]));
    await putRespondent(queryClient, SLUG, respondent('a', '서연', [0, 1]));
    const data = queryClient.getQueryData<EventDetail>(eventKeys.detail(SLUG));
    expect(data?.respondents).toEqual([respondent('a', '서연', [0, 1])]);
  });

  it('넣기 전에 시작된 조회가 늦게 와도 새 응답자가 남는다', async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(eventKeys.detail(SLUG), event([respondent('a', '서연')]));
    let resolveStale: (value: EventDetail) => void = () => {};
    const staleFetch = queryClient
      .fetchQuery({
        queryKey: eventKeys.detail(SLUG),
        queryFn: () => new Promise<EventDetail>((resolve) => (resolveStale = resolve)),
        staleTime: 0,
      })
      .catch(() => {});

    await putRespondent(queryClient, SLUG, respondent('b', '지민'));
    resolveStale(event([respondent('a', '서연')]));
    await staleFetch;

    expect(names(queryClient)).toEqual(['서연', '지민']);
  });

  it('캐시가 비었거나 없는 모임이면 그대로 둔다', async () => {
    const queryClient = new QueryClient();
    await putRespondent(queryClient, SLUG, respondent('a', '서연'));
    expect(queryClient.getQueryData(eventKeys.detail(SLUG))).toBeUndefined();
    queryClient.setQueryData(eventKeys.detail(SLUG), null);
    await putRespondent(queryClient, SLUG, respondent('a', '서연'));
    expect(queryClient.getQueryData(eventKeys.detail(SLUG))).toBeNull();
  });
});
