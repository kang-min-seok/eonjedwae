// 응답자 목록("N명 응답"). 내 이름을 표시하고, 내 것이 아닌 이름을 누르면 "이 이름으로 이어서 고칠까요?" 확인 뒤 가져온다.
// 다른 기기에서 내 응답을 이어서 고치는 유일한 입구라 ④ 이름 입력과 ⑥ 결과 화면이 같이 쓴다.

'use client';

import type { Respondent } from '@eonjedwae/data';
import { useState } from 'react';
import { Sheet } from '@/components/ui/sheet';
import { withParticle } from '@/lib/korean';

interface RespondentsProps {
  respondents: readonly Respondent[];
  myId?: string;
  heading?: string;
  claiming: boolean;
  onClaim(name: string): void;
}

export function Respondents({ respondents, myId, heading, claiming, onClaim }: RespondentsProps) {
  const [confirming, setConfirming] = useState<string | null>(null);

  if (!respondents.length) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-muted">
        {heading ?? `${respondents.length}명 응답`}
      </h2>
      <ul className="flex flex-wrap gap-1.5">
        {respondents.map((respondent) => {
          const isMe = respondent.id === myId;
          return (
            <li key={respondent.id}>
              <button
                type="button"
                disabled={isMe}
                onClick={() => setConfirming(respondent.name)}
                aria-label={
                  isMe
                    ? `${respondent.name} (나)`
                    : `${withParticle(respondent.name, '으로', '로')} 이어서 고치기`
                }
                className={`rounded-full px-3 py-1.5 text-sm ${
                  isMe
                    ? 'bg-accent font-semibold text-accent-ink'
                    : 'bg-heat-soft text-fg hover:ring-1 hover:ring-heat-ring'
                }`}
              >
                {respondent.name}
                {isMe && ' (나)'}
              </button>
            </li>
          );
        })}
      </ul>
      {confirming && (
        <Sheet
          title={`'${confirming}' 이름으로 이어서 고칠까요?`}
          onClose={() => setConfirming(null)}
        >
          <p className="text-[15px] leading-relaxed text-muted">
            내 응답이 맞을 때만 눌러 주세요. 이 기기에서 고치면 전에 쓰던 기기에서는 더 고칠 수
            없어요.
          </p>
          <button
            type="button"
            disabled={claiming}
            onClick={() => {
              onClaim(confirming);
              setConfirming(null);
            }}
            className="h-12 rounded-xl bg-accent font-semibold text-accent-ink disabled:opacity-40"
          >
            네, 제 응답이에요
          </button>
        </Sheet>
      )}
    </section>
  );
}
