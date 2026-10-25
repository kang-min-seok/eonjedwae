// 목 모드 표시. MSW worker가 준비되면 "목 데이터" 배지와 시나리오 메뉴(시나리오 전환, 목 DB 초기화, 내 토큰 지우기)를 띄운다.
// 요청은 데이터 클라이언트가 worker 준비까지 미루므로 여기서는 화면을 막지 않는다. 목 모드가 아니면 아무것도 그리지 않는다.

'use client';

import { SCENARIO_LABELS, SCENARIOS } from '@eonjedwae/data/mocks';
import { useEffect, useState } from 'react';
import type { MockApi } from '@/mocks/browser';
import { ensureMocking } from '@/mocks/start';

export function MockBadge() {
  if (process.env.NEXT_PUBLIC_API_MOCKING !== 'enabled') return null;
  return <MockMenu />;
}

function MockMenu() {
  const [api, setApi] = useState<MockApi | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void ensureMocking().then((started) => {
      if (!cancelled) setApi(started);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!api) return null;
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
