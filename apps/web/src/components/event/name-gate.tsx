// ④ 참여 시작. "OO · 언제 돼요?" 아래 이름 칸 하나와 시작 버튼만 두고, 이미 있는 이름이면 이어서 고치기로 안내한다.
// 다른 기기에서 온 사람이 바로 내 응답을 찾도록 기존 응답자 이름 목록(눌러 가져오기)도 함께 보여 준다.

'use client';

import { isValidationMessage, nameSchema, NAME_MAX_LENGTH, RESPONDENTS_MAX } from '@eonjedwae/core';
import { isDataError } from '@eonjedwae/data';
import type { EventDetail } from '@eonjedwae/data';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Respondents } from '@/components/event/respondents';
import { useClaimFlow } from '@/components/event/use-claim-flow';
import { track } from '@/lib/analytics';
import { useMessages } from '@/lib/i18n/i18n-provider';
import type { Messages } from '@/lib/i18n/messages';
import { useJoin } from '@/lib/queries';

function joinErrorMessage(error: unknown, errors: Messages['errors']): string {
  if (isDataError(error, 'EVENT_FULL')) return errors.eventFull;
  if (isDataError(error, 'EXPIRED')) return errors.expired;
  if (isDataError(error, 'INVALID_INPUT')) return errors.nameInvalid;
  return errors.joinFailed;
}

export function NameGate({ event }: { event: EventDetail }) {
  const join = useJoin(event.slug);
  const claimFlow = useClaimFlow(event.slug);
  const [name, setName] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [takenName, setTakenName] = useState<string | null>(null);
  const full = event.respondents.length >= RESPONDENTS_MAX;
  const messages = useMessages();
  const { nameGate } = messages;

  function submit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const parsed = nameSchema.safeParse(name);
    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message;
      setInputError(isValidationMessage(issue) ? messages.validation[issue] : null);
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
        else setInputError(joinErrorMessage(error, messages.errors));
      },
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 pt-10 pb-10">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-[22px] font-bold tracking-tight text-balance">
          {messages.event.heading(event.title)}
        </h1>
        <p className="text-[15px] text-muted">
          {event.respondents.length ? nameGate.responded(event.respondents.length) : ''}
          {!full && nameGate.hint}
        </p>
      </header>

      {full ? (
        <p role="alert" className="rounded-xl bg-line-soft px-4 py-3 text-[15px]">
          {nameGate.full}
        </p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-2">
          <label htmlFor="participant-name" className="text-sm font-semibold text-muted">
            {nameGate.nameLabel}
          </label>
          <div className="flex gap-2">
            <input
              id="participant-name"
              value={name}
              onChange={(changeEvent) => setName(changeEvent.target.value)}
              maxLength={NAME_MAX_LENGTH}
              autoComplete="nickname"
              enterKeyHint="go"
              placeholder={nameGate.namePlaceholder}
              aria-invalid={inputError ? true : undefined}
              aria-describedby={inputError ? 'participant-name-error' : undefined}
              className="h-13 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-base"
            />
            <button
              type="submit"
              disabled={join.isPending}
              className="h-13 shrink-0 rounded-xl bg-accent px-6 text-base font-semibold text-accent-ink disabled:opacity-40"
            >
              {join.isPending ? nameGate.starting : nameGate.start}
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
          <p className="text-[15px] leading-relaxed">{nameGate.taken(takenName)}</p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={claimFlow.isPending}
              onClick={() => claimFlow.start(takenName, 'name_taken')}
              className="h-11 flex-1 rounded-xl bg-accent font-semibold text-accent-ink disabled:opacity-40"
            >
              {nameGate.continueMine}
            </button>
            <button
              type="button"
              onClick={() => setTakenName(null)}
              className="h-11 flex-1 rounded-xl border border-line font-semibold"
            >
              {nameGate.useOtherName}
            </button>
          </div>
        </div>
      )}

      <Respondents
        respondents={event.respondents}
        heading={nameGate.respondentsHeading}
        claiming={claimFlow.isPending}
        onClaim={(claimed) => claimFlow.start(claimed, 'respondent_list')}
      />
    </main>
  );
}
