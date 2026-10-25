// 목 시나리오 정의. 시나리오 이름 → 시드 DB와 오류·지연 주입 설정을 정한다.
// 화면의 모든 상태(빈 DB, 50명 초과, 만료, 저장 실패, 느린 망)를 서버 없이 전환해 재현하려고 둔다.

import { emptyState } from '#mocks/db';
import type { MockDbState } from '#mocks/db';
import { FIXTURES } from '#mocks/fixtures';

export const SCENARIOS = [
  'default',
  'three-people',
  'date-mode',
  'full',
  'expired',
  'save-fail',
  'slow',
] as const;

export type Scenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Scenario, string> = {
  default: '빈 DB',
  'three-people': '3명 응답 (three333)',
  'date-mode': '날짜만 모드 (dates222)',
  full: '50명 찬 모임 (fifty555)',
  expired: '만료된 모임 (expired9)',
  'save-fail': '저장 2번 실패 (three333)',
  slow: '느린 망 1.5초 (three333)',
};

const DEFAULT_DELAY_MS = 150;
const SLOW_DELAY_MS = 1500;
const SAVE_FAILURES = 2;

/** 핸들러가 읽는 주입 설정. saveFailuresLeft는 실패할 때마다 줄어든다. */
export interface MockControls {
  delayMs: number;
  saveFailuresLeft: number;
}

export function isScenario(value: unknown): value is Scenario {
  return (SCENARIOS as readonly unknown[]).includes(value);
}

export function scenarioSeed(scenario: Scenario, today: string): MockDbState {
  switch (scenario) {
    case 'default':
      return emptyState();
    case 'date-mode':
      return FIXTURES.dateMode(today);
    case 'full':
      return FIXTURES.full(today);
    case 'expired':
      return FIXTURES.expired(today);
    case 'three-people':
    case 'save-fail':
    case 'slow':
      return FIXTURES.threePeople(today);
  }
}

export function scenarioControls(scenario: Scenario): MockControls {
  return {
    delayMs: scenario === 'slow' ? SLOW_DELAY_MS : DEFAULT_DELAY_MS,
    saveFailuresLeft: scenario === 'save-fail' ? SAVE_FAILURES : 0,
  };
}
