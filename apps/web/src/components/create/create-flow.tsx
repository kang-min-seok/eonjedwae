// ① ② 모임 만들기 흐름. 같은 페이지 상태로 날짜 → 시간 단계를 오가고, 단계는 `?step=time`으로 남겨 뒤로 가기가 통하게 한다.
// "링크 만들기"가 성공하면 만든 사람 표시를 남기고 ③ 공유 화면으로 보낸다.

'use client';

import { isValidationMessage, normalizeDates, todayKst } from '@eonjedwae/core';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { DatePicker } from '@/components/create/date-picker';
import { DatesStepShell } from '@/components/create/dates-step-shell';
import {
  analyticsPreset,
  DEFAULT_TIME_CHOICE,
  toCreateEventInput,
} from '@/components/create/time-choice';
import type { TimeChoice } from '@/components/create/time-choice';
import { TimeStep } from '@/components/create/time-step';
import { TitleField } from '@/components/create/title-field';
import { BottomBar, PrimaryButton } from '@/components/ui/bottom-bar';
import { useToast } from '@/components/ui/toast';
import { track } from '@/lib/analytics';
import { useLocalePath, useMessages } from '@/lib/i18n/i18n-provider';
import { eventPath } from '@/lib/i18n/paths';
import { preloadCreateEvent, useCreateEvent } from '@/lib/create-event-query';
import { markCreated } from '@/lib/local-response';
import { hasVisitedAsGuest } from '@/lib/visit-origin';

const STEP_PARAM = 'step';
const TIME_STEP = 'time';

function loadEventInputSchema() {
  return import('@eonjedwae/core/event-input');
}

export function CreateFlow() {
  const router = useRouter();
  const step = useSearchParams().get(STEP_PARAM) === TIME_STEP ? 'time' : 'dates';
  const toast = useToast();
  const messages = useMessages();
  const localePath = useLocalePath();
  const [today] = useState(todayKst);
  const [dates, setDates] = useState<ReadonlySet<string>>(new Set());
  const [title, setTitle] = useState('');
  const [timeChoice, setTimeChoice] = useState<TimeChoice>(DEFAULT_TIME_CHOICE);
  const createEvent = useCreateEvent();
  /** 검증 스키마를 불러오는 동안 두 번 눌러 모임이 두 개 생기지 않게 막는다 */
  const validating = useRef(false);

  useEffect(() => {
    if (step === 'time' && dates.size === 0) router.replace(localePath('/'));
  }, [step, dates.size, router, localePath]);

  useEffect(() => {
    track('create_step_viewed', { step });
  }, [step]);

  /** 제출에 쓸 청크(검증 스키마·데이터 계층)는 시간 단계에서 미리 받는다. 기다리지 않으며 첫 로드 번들에는 넣지 않는다 */
  useEffect(() => {
    if (step !== 'time') return;
    loadEventInputSchema().catch(() => {});
    preloadCreateEvent();
  }, [step]);

  /** 검증 스키마(zod)는 제출할 때 불러와 홈 첫 로드 번들에서 뺀다 */
  async function submit() {
    if (createEvent.isPending || validating.current) return;
    validating.current = true;
    const schemaModule = await loadEventInputSchema().catch(() => null);
    validating.current = false;
    if (!schemaModule) {
      toast.show(messages.create.createFailed);
      return;
    }
    const parsed = schemaModule
      .createEventInputSchema(todayKst())
      .safeParse(toCreateEventInput(timeChoice, title, normalizeDates([...dates])));
    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message;
      toast.show(
        isValidationMessage(issue) ? messages.validation[issue] : messages.create.invalidInput,
      );
      return;
    }
    const input = parsed.data;
    // 제목을 비우면 만드는 사람 언어의 기본 이름을 채워 보낸다. 서버 SQL의 기본 이름은 이 경로를 거치지 않은 요청의 안전망이다
    const titled = { ...input, title: input.title || messages.defaultTitle };
    createEvent.mutate(titled, {
      onSuccess: (slug) => {
        markCreated(slug);
        track('event_created', {
          event_slug: slug,
          mode: input.mode,
          date_count: input.dates.length,
          time_preset: analyticsPreset(timeChoice),
          has_title: input.title !== '',
          came_from_link: hasVisitedAsGuest(),
        });
        router.push(localePath(`${eventPath(slug)}/share`));
      },
      onError: () => toast.show(messages.create.createFailed),
    });
  }

  if (step === 'time') {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 pt-6">
        <header className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => router.back()}
            className="self-start py-1 text-sm text-muted"
          >
            {messages.create.backToDates}
          </button>
          <h1 className="text-[22px] font-bold tracking-tight">{messages.create.timeHeading}</h1>
          <p className="text-[15px] text-muted">{messages.create.timeHint(dates.size)}</p>
        </header>
        <TimeStep value={timeChoice} onChange={setTimeChoice} />
        <BottomBar>
          <PrimaryButton onClick={() => void submit()} disabled={createEvent.isPending}>
            {createEvent.isPending ? messages.create.creating : messages.create.createLink}
          </PrimaryButton>
        </BottomBar>
      </main>
    );
  }

  return (
    <DatesStepShell>
      <DatePicker
        today={today}
        selected={dates}
        onChange={setDates}
        onLimit={() => toast.show(messages.create.dateLimit)}
      />
      <TitleField value={title} onChange={setTitle} />
      <BottomBar>
        <PrimaryButton
          disabled={dates.size === 0}
          onClick={() => router.push(localePath(`/?${STEP_PARAM}=${TIME_STEP}`))}
        >
          {dates.size ? messages.create.next(dates.size) : messages.create.pickDates}
        </PrimaryButton>
      </BottomBar>
    </DatesStepShell>
  );
}
