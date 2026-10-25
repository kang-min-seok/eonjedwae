// 목 모드 관문. MSW worker가 준비될 때까지 화면을 막고, 준비되면 "목 데이터" 배지와 시나리오 메뉴를 띄운다.
// worker보다 먼저 요청이 나가면 실제 주소로 새므로 children을 늦게 그린다. 목 모드가 아니면 children을 그대로 그린다.

'use client';

import { SCENARIO_LABELS, SCENARIOS } from '@eonjedwae/data/mocks';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { MockApi } from '@/mocks/browser';

export function MockGate({ children }: { children: ReactNode }) {
  if (process.env.NEXT_PUBLIC_API_MOCKING !== 'enabled') return children;
  return <MockGateInner>{children}</MockGateInner>;
}

function MockGateInner({ children }: { children: ReactNode }) {
  const [api, setApi] = useState<MockApi | null>(null);

  useEffect(() => {
    let cancelled = false;
    void import('@/mocks/browser')
      .then(({ startMocking }) => startMocking())
      .then((started) => {
        if (!cancelled) setApi(started);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!api) return null;
  return (
    <>
      {children}
      <MockBadge api={api} />
    </>
  );
}

function MockBadge({ api }: { api: MockApi }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed top-[calc(env(safe-area-inset-top)+8px)] right-2 z-50 flex flex-col items-end gap-2 text-xs">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="rounded-full border border-dashed border-accent bg-surface px-2.5 py-1 font-semibold text-accent shadow-sm"
      >
        목 데이터 · {api.scenario}
      </button>
      {open && (
        <div className="flex w-56 flex-col gap-1 rounded-xl border border-line bg-surface p-2 shadow-lg">
          <label className="flex flex-col gap-1 text-muted">
            시나리오
            <select
              value={api.scenario}
              onChange={(event) => {
                const next = SCENARIOS.find((scenario) => scenario === event.target.value);
                if (next) api.setScenario(next);
              }}
              className="rounded-lg border border-line bg-bg px-2 py-1.5 text-fg"
            >
              {SCENARIOS.map((scenario) => (
                <option key={scenario} value={scenario}>
                  {SCENARIO_LABELS[scenario]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={api.resetDb}
            className="rounded-lg px-2 py-1.5 text-left hover:bg-line-soft"
          >
            목 DB 초기화
          </button>
          <button
            type="button"
            onClick={api.clearMyTokens}
            className="rounded-lg px-2 py-1.5 text-left hover:bg-line-soft"
          >
            내 토큰 지우기 (다른 기기 흉내)
          </button>
        </div>
      )}
    </div>
  );
}
