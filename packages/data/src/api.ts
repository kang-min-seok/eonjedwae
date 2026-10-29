// 화면이 쓰는 데이터 함수 6개. 읽기·쓰기 모두 RPC로만 하고(anon은 테이블을 직접 읽지 못한다), 실패는 모두 DataError로 던진다.
// web은 이 함수를 직접 부르지 않고 TanStack Query 훅(lib/queries.ts)으로 감싸 쓴다.

import type { DataClient } from '#client';
import { toDataError } from '#errors';
import { requireValue, toEventDetail, toJoinResult } from '#map';
import type { EventRow } from '#map';
import type { CreateEventInput, EventDetail, JoinResult, ResponseCredential } from '#types';

interface SupabaseResult<T> {
  data: T;
  error: { message: string } | null;
  status: number;
}

function unwrap<T>({ data, error, status }: SupabaseResult<T>): T {
  if (error) throw toDataError(error, status);
  return data;
}

/** 없는 slug면 null. */
export async function getEvent(client: DataClient, slug: string): Promise<EventDetail | null> {
  // get_event는 json을 돌려줘 생성 타입이 Json이다. 모양은 SQL의 json_build_object가 EventRow에 맞춘다.
  const row = unwrap(await client.rpc('get_event', { p_slug: slug })) as EventRow | null;
  return row ? toEventDetail(row) : null;
}

export async function createEvent(client: DataClient, input: CreateEventInput): Promise<string> {
  const args =
    input.mode === 'time' ? { p_start_slot: input.startSlot, p_end_slot: input.endSlot } : {};
  return requireValue(
    unwrap(
      await client.rpc('create_event', {
        p_title: input.title,
        p_mode: input.mode,
        p_dates: input.dates,
        ...args,
      }),
    ),
  );
}

export async function joinEvent(
  client: DataClient,
  slug: string,
  name: string,
): Promise<JoinResult> {
  return toJoinResult(unwrap(await client.rpc('join_event', { p_slug: slug, p_name: name })));
}

/** 이 이름의 응답에 새 토큰을 받는다. 이전 토큰은 무효가 된다. 응답자는 서버의 최신 칸을 담는다. */
export async function claimResponse(
  client: DataClient,
  slug: string,
  name: string,
): Promise<JoinResult> {
  return toJoinResult(unwrap(await client.rpc('claim_response', { p_slug: slug, p_name: name })));
}

/** 내 칸 전체를 덮어쓴다. 반환값은 서버의 updated_at. */
export async function saveSlots(
  client: DataClient,
  credential: ResponseCredential,
  slots: readonly number[],
): Promise<string> {
  return requireValue(
    unwrap(
      await client.rpc('save_slots', {
        p_response_id: credential.responseId,
        p_token: credential.token,
        p_slots: [...slots],
      }),
    ),
  );
}

export async function sendFeedback(
  client: DataClient,
  message: string,
  eventSlug?: string,
): Promise<void> {
  unwrap(
    await client.rpc('send_feedback', {
      p_message: message,
      ...(eventSlug ? { p_event_slug: eventSlug } : {}),
    }),
  );
}
