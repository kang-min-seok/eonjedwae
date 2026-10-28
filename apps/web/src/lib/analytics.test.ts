// analytics.ts 테스트 — 키 없을 때·목 모드일 때 no-op, 키 있을 때 capture, onceFor 중복 방지와 저장소 예외 흡수.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const capture = vi.fn();
vi.mock('posthog-js', () => ({ default: { capture } }));

function memorySessionStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
  };
}

/** env.ts가 모듈 로드 시점에 값을 읽으므로 환경 변수를 바꾼 뒤 새로 불러온다. */
async function loadAnalytics(env: { key?: string; mocking?: string }) {
  vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', env.key ?? '');
  vi.stubEnv('NEXT_PUBLIC_API_MOCKING', env.mocking ?? '');
  vi.resetModules();
  return import('@/lib/analytics');
}

const props = { event_slug: 'three333', method: 'copy' } as const;

beforeEach(() => {
  capture.mockClear();
  vi.stubGlobal('window', { sessionStorage: memorySessionStorage() });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('track', () => {
  it('키가 없으면 보내지 않는다', async () => {
    const { track } = await loadAnalytics({});
    track('share_clicked', props);
    expect(capture).not.toHaveBeenCalled();
  });

  it('키가 있어도 목 모드면 보내지 않는다', async () => {
    const { track } = await loadAnalytics({ key: 'phc_test', mocking: 'enabled' });
    track('share_clicked', props);
    expect(capture).not.toHaveBeenCalled();
  });

  it('키가 있으면 이름과 속성을 그대로 보낸다', async () => {
    const { track } = await loadAnalytics({ key: 'phc_test' });
    track('share_clicked', props);
    expect(capture).toHaveBeenCalledWith('share_clicked', props);
  });
});

describe('onceFor', () => {
  it('같은 이벤트·모임은 한 번만 true', async () => {
    const { onceFor } = await loadAnalytics({});
    expect(onceFor('paint_hint_shown', 'three333')).toBe(true);
    expect(onceFor('paint_hint_shown', 'three333')).toBe(false);
    expect(onceFor('paint_hint_shown', 'dates222')).toBe(true);
    expect(onceFor('first_drag_painted', 'three333')).toBe(true);
  });

  it('새로 불러와도(새로고침) 같은 세션 저장소면 다시 보내지 않는다', async () => {
    (await loadAnalytics({})).onceFor('first_drag_painted', 'three333');
    const { onceFor } = await loadAnalytics({});
    expect(onceFor('first_drag_painted', 'three333')).toBe(false);
  });

  it('저장소가 막혀도 이번 탭 안에서는 중복을 막는다', async () => {
    const fail = () => {
      throw new Error('SecurityError');
    };
    vi.stubGlobal('window', { sessionStorage: { getItem: fail, setItem: fail } });
    const { onceFor } = await loadAnalytics({});
    expect(onceFor('paint_hint_shown', 'three333')).toBe(true);
    expect(onceFor('paint_hint_shown', 'three333')).toBe(false);
  });
});
