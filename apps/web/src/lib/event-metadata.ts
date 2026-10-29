// 모임 링크 미리보기 텍스트. 모임 페이지와 공유 페이지의 메타데이터, 미리보기 이미지의 문구·대체 텍스트를 한곳에서 만든다.
// 공유 페이지 주소를 그대로 붙여 넣어도 모임 페이지와 같은 미리보기가 나오게 하려는 것이다. 두 페이지 모두 검색에는 올리지 않는다.
// 이미지는 파일 규약(opengraph-image) 대신 여기서 openGraph.images로 지정한다. 모임별 대체 텍스트를 내려고 generateImageMetadata를 쓰면
// Next가 generateStaticParams를 붙여 이미지 라우트를 정적(ISR)으로 분류하고, 요청 때 모임을 읽는 순간 500이 나기 때문이다.

import { DEFAULT_EVENT_TITLE } from '@eonjedwae/core';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { EventLookup } from '@/lib/server-data';
import { lookupEvent } from '@/lib/server-data';
import { OPEN_GRAPH_BASE, SITE_NAME, SITE_TITLE } from '@/lib/site-metadata';

export const EVENT_QUESTION = '언제 돼요?';

/** 미리보기 이미지 크기·형식. 이미지 라우트(src/app/e/[slug]/preview-image)와 메타데이터가 같이 쓴다 */
export const EVENT_IMAGE_SIZE = { width: 1200, height: 630 } as const;
export const EVENT_IMAGE_TYPE = 'image/png';

function eventImagePath(slug: string): string {
  return `/e/${slug}/preview-image`;
}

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
function withPreview(
  slug: string,
  lookup: EventLookup,
  title: string,
  description: string,
): Metadata {
  const image = {
    url: eventImagePath(slug),
    ...EVENT_IMAGE_SIZE,
    type: EVENT_IMAGE_TYPE,
    alt: eventImageAlt(eventImageContent(lookup)),
  };
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { ...OPEN_GRAPH_BASE, title, description, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

/** 모임 링크 메타데이터. 없는 모임이면 not-found로 보내 레이아웃의 서비스 대표 텍스트가 나간다 */
export async function eventMetadata(slug: string): Promise<Metadata> {
  const lookup = await lookupEvent(slug);
  if (lookup.kind === 'missing') notFound();
  if (lookup.kind === 'unknown') return withPreview(slug, lookup, EVENT_QUESTION, describe(0));
  return withPreview(
    slug,
    lookup,
    `${lookup.event.title} · ${EVENT_QUESTION}`,
    describe(lookup.event.respondents.length),
  );
}
