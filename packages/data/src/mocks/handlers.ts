// PostgREST 흉내 MSW 핸들러. supabase-js가 부르는 `<SUPABASE_URL>/rest/v1/...`를 가로채 목 DB로 응답한다.
// 오류는 실제 PostgREST와 같은 모양(HTTP 400 + { code: 'P0001', message: '<CODE>' })으로 돌려 errors.ts 변환을 그대로 검증한다.

import { delay, http, HttpResponse } from 'msw';
import type { MockDb } from '#mocks/db';
import { MockRpcError } from '#mocks/db';
import type { MockControls } from '#mocks/scenarios';

/** supabase-js 2.x의 maybeSingle()은 이 헤더 없이 배열을 받아 직접 푼다. single() 등 다른 호출을 위해 두 모양 모두 흉내 낸다. */
const OBJECT_ACCEPT = 'application/vnd.pgrst.object+json';
const EQ_PREFIX = 'eq.';
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_ACCEPTABLE = 406;
const HTTP_INTERNAL_ERROR = 500;
const HTTP_NO_CONTENT = 204;

function postgrestError(code: string, message: string, status: number) {
  return HttpResponse.json({ code, message, details: null, hint: null }, { status });
}

function rpcError(error: unknown) {
  if (error instanceof MockRpcError) return postgrestError('P0001', error.code, HTTP_BAD_REQUEST);
  throw error;
}

type RpcBody = Record<string, unknown>;

async function readBody(request: Request): Promise<RpcBody> {
  const body: unknown = await request.json().catch(() => ({}));
  return typeof body === 'object' && body !== null ? (body as RpcBody) : {};
}

export interface HandlerOptions {
  baseUrl: string;
  db: MockDb;
  controls: MockControls;
}

export function createHandlers({ baseUrl, db, controls }: HandlerOptions) {
  const rest = `${baseUrl}/rest/v1`;

  function rpc(name: string, run: (body: RpcBody) => unknown) {
    return http.post(`${rest}/rpc/${name}`, async ({ request }) => {
      await delay(controls.delayMs);
      const body = await readBody(request);
      try {
        const result = run(body);
        if (result === undefined) return new HttpResponse(null, { status: HTTP_NO_CONTENT });
        return HttpResponse.json(result);
      } catch (error) {
        return rpcError(error);
      }
    });
  }

  return [
    http.get(`${rest}/events`, async ({ request }) => {
      await delay(controls.delayMs);
      const filter = new URL(request.url).searchParams.get('slug') ?? '';
      const slug = filter.startsWith(EQ_PREFIX) ? filter.slice(EQ_PREFIX.length) : '';
      const row = db.getEvent(slug);
      if (request.headers.get('Accept')?.includes(OBJECT_ACCEPT)) {
        return row
          ? HttpResponse.json(row)
          : postgrestError(
              'PGRST116',
              'JSON object requested, multiple (or no) rows returned',
              HTTP_NOT_ACCEPTABLE,
            );
      }
      return HttpResponse.json(row ? [row] : []);
    }),
    rpc('create_event', (body) =>
      db.createEvent({
        p_title: body.p_title,
        p_mode: body.p_mode,
        p_dates: body.p_dates,
        p_start_slot: body.p_start_slot ?? null,
        p_end_slot: body.p_end_slot ?? null,
      }),
    ),
    rpc('join_event', (body) => [db.joinEvent(body.p_slug, body.p_name)]),
    rpc('claim_response', (body) => [db.claimResponse(body.p_slug, body.p_name)]),
    http.post(`${rest}/rpc/save_slots`, async ({ request }) => {
      await delay(controls.delayMs);
      if (controls.saveFailuresLeft > 0) {
        controls.saveFailuresLeft -= 1;
        return postgrestError('XX000', 'mock save failure', HTTP_INTERNAL_ERROR);
      }
      const body = await readBody(request);
      try {
        return HttpResponse.json(db.saveSlots(body.p_response_id, body.p_token, body.p_slots));
      } catch (error) {
        return rpcError(error);
      }
    }),
    rpc('send_feedback', (body) => {
      db.sendFeedback(body.p_message, body.p_event_slug ?? null);
      return undefined;
    }),
  ];
}
