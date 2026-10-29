// 서버(페이지·링크 미리보기)용 모임 조회. 목 모드면 시드 모임에서, 아니면 supabase-js로 읽는다.
// 결과를 found / missing / unknown으로 나눠, 목 모드에서 브라우저에만 있는 모임이나 읽기 실패를 "없는 모임"으로 단정하지 않게 한다.
// DB에서 읽은 모임은 페이지가 클라이언트 캐시에 심어 브라우저가 다시 읽지 않게 한다(cacheableEvent).

import { isValidSlug, todayKst } from '@eonjedwae/core';
import { createDataClient, getEvent, toEventDetail } from '@eonjedwae/data';
import type { EventDetail } from '@eonjedwae/data';
import { connection } from 'next/server';
import { cache } from 'react';
import { API_MOCKING, SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/env';

export type EventLookup =
  /** source: 'fixture'는 목 모드 시드라 브라우저 목 DB(참여 후 바뀜)와 다를 수 있다 */
  | { kind: 'found'; event: EventDetail; source: 'db' | 'fixture' }
  | { kind: 'missing' }
  /** 서버가 판단할 수 없음(목 모드의 브라우저 전용 모임, 읽기 실패). 화면은 클라이언트 조회에 맡긴다 */
  | { kind: 'unknown' };

async function lookupFixture(slug: string): Promise<EventLookup> {
  const { allFixtures, memoryStorage, MockDb } = await import('@eonjedwae/data/mocks');
  const db = new MockDb(memoryStorage(allFixtures(todayKst())), todayKst);
  const row = db.getEvent(slug);
  return row
    ? { kind: 'found', event: toEventDetail(row), source: 'fixture' }
    : { kind: 'unknown' };
}

async function lookupSupabase(slug: string): Promise<EventLookup> {
  try {
    const event = await getEvent(createDataClient(SUPABASE_URL, SUPABASE_ANON_KEY), slug);
    return event ? { kind: 'found', event, source: 'db' } : { kind: 'missing' };
  } catch {
    return { kind: 'unknown' };
  }
}

/** 같은 요청 안의 generateMetadata와 페이지가 한 번만 읽도록 React cache로 묶는다. */
export const lookupEvent = cache(async (slug: string): Promise<EventLookup> => {
  if (!isValidSlug(slug)) return { kind: 'missing' };
  // 오늘 날짜·DB 내용은 요청마다 달라 미리 렌더하지 않는다
  await connection();
  return API_MOCKING ? lookupFixture(slug) : lookupSupabase(slug);
});

/** 클라이언트 캐시에 심어도 되는 모임. DB에서 읽은 값만 — 목 시드를 심으면 브라우저 목 DB의 참여 결과를 덮어 편집 권한이 지워진다. */
export function cacheableEvent(lookup: EventLookup): EventDetail | undefined {
  return lookup.kind === 'found' && lookup.source === 'db' ? lookup.event : undefined;
}
