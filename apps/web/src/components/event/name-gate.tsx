// ④ 참여 시작. "OO · 언제 돼요?" 아래 이름 칸 하나와 시작 버튼만 두고, 이미 있는 이름이면 이어서 고치기로 안내한다.
// 다른 기기에서 온 사람이 바로 내 응답을 찾도록 기존 응답자 이름 목록(눌러 가져오기)도 함께 보여 준다.

'use client';

import { nameSchema, NAME_MAX_LENGTH, RESPONDENTS_MAX } from '@eonjedwae/core';
import { isDataError } from '@eonjedwae/data';
import type { EventDetail } from '@eonjedwae/data';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Respondents } from '@/components/event/respondents';
import { useClaimFlow } from '@/components/event/use-claim-flow';
import { track } from '@/lib/analytics';
import { particle } from '@/lib/korean';
import { useJoin } from '@/lib/queries';

function joinErrorMessage(error: unknown): string {
  if (isDataError(error, 'EVENT_FULL')) return `이 모임은 ${RESPONDENTS_MAX}명이 모두 찼어요.`;
  if (isDataError(error, 'EXPIRED')) return '기간이 끝난 모임이에요.';
  if (isDataError(error, 'INVALID_INPUT')) return `이름은 1~${NAME_MAX_LENGTH}자로 넣어 주세요.`;
  return '시작하지 못했어요. 잠시 뒤 다시 눌러 주세요.';
}

export function NameGate({ event }: { event: EventDetail }) {
  const join = useJoin(event.slug);
  const claimFlow = useClaimFlow(event.slug);
  const [name, setName] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [takenName, setTakenName] = useState<string | null>(null);
  const full = event.respondents.length >= RESPONDENTS_MAX;

  function submit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const parsed = nameSchema.safeParse(name);
    if (!parsed.success) {
      setInputError(parsed.error.issues[0]?.message ?? null);
      return;
    }
    setInputError(null);
    setTakenName(null);
    // 성공하면 권한이 저장되며 이 화면이 사라져 mutate()의 onSuccess가 불리지 않는다 — 언마운트 뒤에도 끝나는 promise를 쓴다
    join.mutateAsync(parsed.data).then(
      () =>
        track('response_started', {
          event_slug: event.slug,
          respondent_index: event.respondents.length + 1,
        }),
      (error: unknown) => {
        if (isDataError(error, 'NAME_TAKEN')) setTakenName(parsed.data);
        else setInputError(joinErrorMessage(error));
      },
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 pt-10 pb-10">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-[22px] font-bold tracking-tight text-balance">
          {event.title} · 언제 돼요?
        </h1>
        <p className="text-[15px] text-muted">
          {event.respondents.length ? `지금 ${event.respondents.length}명 응답했어요. ` : ''}
          {!full && '이름을 넣고 되는 시간을 칠해 주세요.'}
        </p>
      </header>

      {full ? (
        <p role="alert" className="rounded-xl bg-line-soft px-4 py-3 text-[15px]">
          이 모임은 {RESPONDENTS_MAX}명이 모두 찼어요. 이미 응답했다면 아래에서 내 이름을 누르세요.
        </p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-2">
          <label htmlFor="participant-name" className="text-sm font-semibold text-muted">
            내 이름
          </label>
          <div className="flex gap-2">
            <input
              id="participant-name"
              value={name}
              onChange={(changeEvent) => setName(changeEvent.target.value)}
              maxLength={NAME_MAX_LENGTH}
              autoComplete="nickname"
              enterKeyHint="go"
              placeholder="예: 지민"
              aria-invalid={inputError ? true : undefined}
              aria-describedby={inputError ? 'participant-name-error' : undefined}
              className="h-13 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-base"
            />
            <button
              type="submit"
              disabled={join.isPending}
              className="h-13 shrink-0 rounded-xl bg-accent px-6 text-base font-semibold text-accent-ink disabled:opacity-40"
            >
              {join.isPending ? '시작 중…' : '시작'}
            </button>
          </div>
          {inputError && (
            <p id="participant-name-error" role="alert" className="text-sm text-danger">
              {inputError}
            </p>
          )}
        </form>
      )}

      {takenName && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4"
        >
          <p className="text-[15px] leading-relaxed">
            {`이미 ‘${takenName}’${particle(takenName, '이', '가')} 있어요. 내 응답이면 이어서 고칠게요.`}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={claimFlow.isPending}
              onClick={() => claimFlow.start(takenName, 'name_taken')}
              className="h-11 flex-1 rounded-xl bg-accent font-semibold text-accent-ink disabled:opacity-40"
            >
              내 응답 이어서 고치기
            </button>
            <button
              type="button"
              onClick={() => setTakenName(null)}
              className="h-11 flex-1 rounded-xl border border-line font-semibold"
            >
              다른 이름 쓰기
            </button>
          </div>
        </div>
      )}

      <Respondents
        respondents={event.respondents}
        heading="이미 응답했다면 내 이름을 누르세요"
        claiming={claimFlow.isPending}
        onClaim={(claimed) => claimFlow.start(claimed, 'respondent_list')}
      />
    </main>
  );
}
