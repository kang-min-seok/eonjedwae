// 브라우저 MSW worker 시작과 목 시나리오 전환. 목 DB는 localStorage['msw-db'], 고른 시나리오는 sessionStorage에 둔다.
// 목 모드에서만 동적 import로 불러와 프로덕션 번들에 들어가지 않는다.

import { todayKst } from '@eonjedwae/core';
import {
  createHandlers,
  isScenario,
  MockDb,
  scenarioControls,
  scenarioSeed,
} from '@eonjedwae/data/mocks';
import type { MockDbState, MockStorage, Scenario } from '@eonjedwae/data/mocks';
import { setupWorker } from 'msw/browser';
import { SUPABASE_URL } from '@/lib/env';
import { clearAllBrowserCredentials } from '@/lib/local-response';

const DB_KEY = 'msw-db';
const SCENARIO_KEY = 'msw-scenario';
const SCENARIO_PARAM = 'scenario';
const DEFAULT_SCENARIO: Scenario = 'default';

const localStorageAdapter: MockStorage = {
  load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      return raw ? (JSON.parse(raw) as MockDbState) : null;
    } catch {
      return null;
    }
  },
  save(state) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(state));
    } catch {
      // 저장소가 막히면 이번 탭 메모리에서만 유지된다
    }
  },
};

function storedScenario(): Scenario {
  try {
    const value = sessionStorage.getItem(SCENARIO_KEY);
    return isScenario(value) ? value : DEFAULT_SCENARIO;
  } catch {
    return DEFAULT_SCENARIO;
  }
}

function storeScenario(scenario: Scenario) {
  try {
    sessionStorage.setItem(SCENARIO_KEY, scenario);
  } catch {
    // 시나리오 유지는 편의 기능이라 실패해도 된다
  }
}

/** ?scenario=… 가 있으면 그 시나리오로 바꾸고 주소에서 지운다. 바뀌었으면 true. */
function takeScenarioFromUrl(): Scenario | null {
  const url = new URL(window.location.href);
  const value = url.searchParams.get(SCENARIO_PARAM);
  if (!isScenario(value)) return null;
  url.searchParams.delete(SCENARIO_PARAM);
  window.history.replaceState(window.history.state, '', url);
  return value;
}

export interface MockApi {
  scenario: Scenario;
  setScenario(scenario: Scenario): void;
  resetDb(): void;
  clearMyTokens(): void;
}

export async function startMocking(): Promise<MockApi> {
  const fromUrl = takeScenarioFromUrl();
  const scenario = fromUrl ?? storedScenario();
  const db = new MockDb(localStorageAdapter, todayKst);
  if (fromUrl || !localStorageAdapter.load()) {
    storeScenario(scenario);
    db.reset(scenarioSeed(scenario, todayKst()));
  }
  const worker = setupWorker(
    ...createHandlers({ baseUrl: SUPABASE_URL, db, controls: scenarioControls(scenario) }),
  );
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true });

  return {
    scenario,
    setScenario(next) {
      storeScenario(next);
      db.reset(scenarioSeed(next, todayKst()));
      window.location.reload();
    },
    resetDb() {
      db.reset(scenarioSeed(scenario, todayKst()));
      clearAllBrowserCredentials();
      window.location.reload();
    },
    clearMyTokens() {
      clearAllBrowserCredentials();
      window.location.reload();
    },
  };
}
