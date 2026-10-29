// api.ts ↔ MSW 핸들러 왕복 테스트. msw/node로 PostgREST 흉내를 띄우고 6개 함수의 정상·오류 경로를 확인한다.

import { addDays, todayKst } from '@eonjedwae/core';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { claimResponse, createEvent, getEvent, joinEvent, saveSlots, sendFeedback } from '#api';
import { createDataClient } from '#client';
import { DataError } from '#errors';
import {
  createHandlers,
  FIXTURE_SLUGS,
  MOCK_ANON_KEY,
  MOCK_SUPABASE_URL,
  memoryStorage,
  MockDb,
  scenarioControls,
  scenarioSeed,
} from '#mocks/index';
import type { MockControls, Scenario } from '#mocks/index';

const today = todayKst();
const db = new MockDb(memoryStorage(), () => today);
const controls: MockControls = { delayMs: 0, saveFailuresLeft: 0 };
const server = setupServer(...createHandlers({ baseUrl: MOCK_SUPABASE_URL, db, controls }));
const client = createDataClient(MOCK_SUPABASE_URL, MOCK_ANON_KEY);

function useScenario(scenario: Scenario) {
  db.reset(scenarioSeed(scenario, today));
  Object.assign(controls, scenarioControls(scenario), { delayMs: 0 });
}

async function expectCode(promise: Promise<unknown>, code: string) {
  await expect(promise).rejects.toBeInstanceOf(DataError);
  await expect(promise).rejects.toMatchObject({ code });
}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => useScenario('default'));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('getEvent', () => {
  it('없는 slug면 null', async () => {
    expect(await getEvent(client, 'nothere1')).toBeNull();
  });

  it('시드 모임을 도메인 타입으로 읽는다', async () => {
    useScenario('three-people');
    const event = await getEvent(client, FIXTURE_SLUGS.threePeople);
    expect(event?.mode).toBe('time');
    expect(event?.respondents.map((respondent) => respondent.name)).toEqual([
      '서연',
      '지민',
      '현우',
    ]);
    if (event?.mode === 'time') expect([event.startSlot, event.endSlot]).toEqual([18, 48]);
  });
});

describe('createEvent', () => {
  it('slug를 받고 같은 모임을 읽을 수 있다', async () => {
    const slug = await createEvent(client, {
      title: '  ',
      mode: 'time',
      dates: [addDays(today, 2), today],
      startSlot: 36,
      endSlot: 48,
    });
    expect(slug).toMatch(/^[a-km-np-zA-HJ-NP-Z2-9]{8}$/);
    const event = await getEvent(client, slug);
    expect(event).toMatchObject({
      title: '우리 모임',
      dates: [today, addDays(today, 2)],
      lastDate: addDays(today, 2),
      respondents: [],
    });
  });

  it('날짜만 모드', async () => {
    const slug = await createEvent(client, { title: '여행', mode: 'date', dates: [today] });
    expect((await getEvent(client, slug))?.mode).toBe('date');
  });

  it('지난 날짜는 INVALID_INPUT', async () => {
    await expectCode(
      createEvent(client, { title: '', mode: 'date', dates: [addDays(today, -1)] }),
      'INVALID_INPUT',
    );
  });
});

describe('joinEvent · claimResponse · saveSlots', () => {
  it('참여 → 저장 → 다시 읽기', async () => {
    useScenario('three-people');
    const { credential, respondent } = await joinEvent(client, FIXTURE_SLUGS.threePeople, ' 민수 ');
    expect(respondent).toMatchObject({ id: credential.responseId, name: '민수', slots: [] });
    const updatedAt = await saveSlots(client, credential, [40, 39, 40]);
    expect(updatedAt).toMatch(/\+00:00$/);
    const event = await getEvent(client, FIXTURE_SLUGS.threePeople);
    const me = event?.respondents.find((respondent) => respondent.id === credential.responseId);
    expect(me).toMatchObject({ name: '민수', slots: [39, 40] });
  });

  it('같은 이름은 NAME_TAKEN', async () => {
    useScenario('three-people');
    await expectCode(joinEvent(client, FIXTURE_SLUGS.threePeople, '지민'), 'NAME_TAKEN');
  });

  it('50명이면 EVENT_FULL', async () => {
    useScenario('full');
    await expectCode(joinEvent(client, FIXTURE_SLUGS.full, '새사람'), 'EVENT_FULL');
  });

  it('만료 모임은 EXPIRED, 없는 모임은 EVENT_NOT_FOUND', async () => {
    useScenario('expired');
    await expectCode(joinEvent(client, FIXTURE_SLUGS.expired, '새사람'), 'EXPIRED');
    await expectCode(joinEvent(client, 'nothere1', '새사람'), 'EVENT_NOT_FOUND');
  });

  it('가져오기 후 이전 토큰은 BAD_TOKEN', async () => {
    useScenario('three-people');
    const { credential: first } = await joinEvent(client, FIXTURE_SLUGS.threePeople, '민수');
    const { credential: second } = await claimResponse(client, FIXTURE_SLUGS.threePeople, '민수');
    expect(second.responseId).toBe(first.responseId);
    expect(second.token).not.toBe(first.token);
    await expectCode(saveSlots(client, first, [40]), 'BAD_TOKEN');
    await expect(saveSlots(client, second, [40])).resolves.toEqual(expect.any(String));
  });

  it('가져오기는 서버에 저장된 최신 칸을 같이 돌려준다', async () => {
    useScenario('three-people');
    const { credential } = await joinEvent(client, FIXTURE_SLUGS.threePeople, '민수');
    const updatedAt = await saveSlots(client, credential, [40, 39]);
    const { respondent } = await claimResponse(client, FIXTURE_SLUGS.threePeople, ' 민수 ');
    expect(respondent).toEqual({
      id: credential.responseId,
      name: '민수',
      slots: [39, 40],
      updatedAt,
    });
  });

  it('없는 이름 가져오기는 NOT_FOUND', async () => {
    useScenario('three-people');
    await expectCode(claimResponse(client, FIXTURE_SLUGS.threePeople, '없는사람'), 'NOT_FOUND');
  });

  it('모임 범위 밖 칸은 INVALID_INPUT', async () => {
    useScenario('three-people');
    const { credential } = await joinEvent(client, FIXTURE_SLUGS.threePeople, '민수');
    await expectCode(saveSlots(client, credential, [0]), 'INVALID_INPUT');
  });

  it('save-fail 시나리오는 처음 2번 UNKNOWN으로 실패한다', async () => {
    useScenario('three-people');
    const { credential } = await joinEvent(client, FIXTURE_SLUGS.threePeople, '민수');
    controls.saveFailuresLeft = scenarioControls('save-fail').saveFailuresLeft;
    await expectCode(saveSlots(client, credential, [40]), 'UNKNOWN');
    await expectCode(saveSlots(client, credential, [40]), 'UNKNOWN');
    await expect(saveSlots(client, credential, [40])).resolves.toEqual(expect.any(String));
  });
});

describe('sendFeedback', () => {
  it('저장되고, 빈 내용은 INVALID_INPUT', async () => {
    await sendFeedback(client, '좋아요', FIXTURE_SLUGS.threePeople);
    expect(db.snapshot().feedback).toEqual([
      { event_slug: FIXTURE_SLUGS.threePeople, message: '좋아요' },
    ]);
    await expectCode(sendFeedback(client, '  '), 'INVALID_INPUT');
  });
});

describe('네트워크 실패', () => {
  it('fetch가 실패하면 NETWORK', async () => {
    server.use(
      http.post(`${MOCK_SUPABASE_URL}/rest/v1/rpc/send_feedback`, () => HttpResponse.error()),
    );
    await expectCode(sendFeedback(client, '좋아요'), 'NETWORK');
  });
});
