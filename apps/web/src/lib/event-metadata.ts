// 모임 링크 미리보기 텍스트. 모임 페이지와 공유 페이지의 메타데이터, 미리보기 이미지의 문구·대체 텍스트를 한곳에서 만든다.
// 공유 페이지 주소를 그대로 붙여 넣어도 모임 페이지와 같은 미리보기가 나오게 하려는 것이다. 두 페이지 모두 검색에는 올리지 않는다.

import { DEFAULT_EVENT_TITLE } from '@eonjedwae/core';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { EventLookup } from '@/lib/server-data';
import { lookupEvent } from '@/lib/server-data';
import { OPEN_GRAPH_BASE, SITE_NAME, SITE_TITLE } from '@/lib/site-metadata';

export const EVENT_QUESTION = '언제 돼요?';

/** 미리보기 이미지가 그리는 내용. 없는 모임은 null(서비스 대표 이미지를 쓴다) */
export type EventImageContent = { title: string; badge: string } | null;

export function eventImageContent(lookup: EventLookup): EventImageContent {
  if (lookup.kind === 'missing') return null;
  if (lookup.kind === 'unknown')
    return { title: DEFAULT_EVENT_TITLE, badge: '되는 시간을 칠해 주세요' };
  const count = lookup.event.respondents.length;
  return {
    title: lookup.event.title,
    badge: count
      ? `지금 ${count}명 응답했어요 · 되는 시간을 칠해 주세요`
      : '되는 시간을 칠해 주세요',
  };
}

export function eventImageAlt(content: EventImageContent): string {
  if (!content) return SITE_TITLE;
  return `${SITE_NAME} — ${content.title} ${EVENT_QUESTION} ${content.badge}`;
}

function describe(respondentCount: number): string {
  return respondentCount
    ? `지금 ${respondentCount}명 응답했어요. 되는 시간을 칠해 주세요.`
    : '되는 시간을 칠해 주세요. 가입 없이 이름만 넣으면 돼요.';
}

/** 모임 페이지는 아는 사람끼리 나누는 링크이고 30일 뒤 지워지므로 검색에는 올리지 않는다(미리보기 봇은 그대로 읽는다) */
function withPreview(title: string, description: string): Metadata {
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { ...OPEN_GRAPH_BASE, title, description },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/** 모임 링크 메타데이터. 없는 모임이면 not-found로 보내 레이아웃의 서비스 대표 텍스트가 나간다 */
export async function eventMetadata(slug: string): Promise<Metadata> {
  const lookup = await lookupEvent(slug);
  if (lookup.kind === 'missing') notFound();
  if (lookup.kind === 'unknown') return withPreview(EVENT_QUESTION, describe(0));
  return withPreview(
    `${lookup.event.title} · ${EVENT_QUESTION}`,
    describe(lookup.event.respondents.length),
  );
}
