// ① ② 모임 만들기 흐름. 같은 페이지 상태로 날짜 → 시간 단계를 오가고, 단계는 `?step=time`으로 남겨 뒤로 가기가 통하게 한다.
// "링크 만들기"가 성공하면 만든 사람 표시를 남기고 ③ 공유 화면으로 보낸다.

'use client';

import { createEventInputSchema, normalizeDates, todayKst } from '@eonjedwae/core';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DatePicker } from '@/components/create/date-picker';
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
import { markCreated } from '@/lib/local-response';
import { useCreateEvent } from '@/lib/queries';
import { hasVisitedAsGuest } from '@/lib/visit-origin';

const STEP_PARAM = 'step';
const TIME_STEP = 'time';

export function CreateFlow() {
  const router = useRouter();
  const step = useSearchParams().get(STEP_PARAM) === TIME_STEP ? 'time' : 'dates';
  const toast = useToast();
  const [today] = useState(todayKst);
  const [dates, setDates] = useState<ReadonlySet<string>>(new Set());
  const [title, setTitle] = useState('');
  const [timeChoice, setTimeChoice] = useState<TimeChoice>(DEFAULT_TIME_CHOICE);
  const createEvent = useCreateEvent();

  useEffect(() => {
    if (step === 'time' && dates.size === 0) router.replace('/');
  }, [step, dates.size, router]);

  useEffect(() => {
    track('create_step_viewed', { step });
  }, [step]);

  function submit() {
    if (createEvent.isPending) return;
    const parsed = createEventInputSchema(todayKst()).safeParse(
      toCreateEventInput(timeChoice, title, normalizeDates([...dates])),
    );
    if (!parsed.success) {
      toast.show(parsed.error.issues[0]?.message ?? '입력을 확인해 주세요');
      return;
    }
    const input = parsed.data;
    createEvent.mutate(input, {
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
        router.push(`/e/${slug}/share`);
      },
      onError: () => toast.show('링크를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.'),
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
            ‹ 날짜 다시 고르기
          </button>
          <h1 className="text-[22px] font-bold tracking-tight">몇 시쯤 만날까요?</h1>
          <p className="text-[15px] text-muted">고른 {dates.size}일 모두 같은 시간대로 물어봐요.</p>
        </header>
        <TimeStep value={timeChoice} onChange={setTimeChoice} />
        <BottomBar>
          <PrimaryButton onClick={submit} disabled={createEvent.isPending}>
            {createEvent.isPending ? '만드는 중…' : '링크 만들기'}
          </PrimaryButton>
        </BottomBar>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pt-6">
      <header className="flex flex-col gap-1.5">
        <h1 className="text-[22px] font-bold tracking-tight">언제 중에 만날까요?</h1>
        <p className="text-[15px] text-muted">
          날짜를 누르거나 옆으로 쭉 끌어서 여러 날을 고르세요.
        </p>
      </header>
      <DatePicker
        today={today}
        selected={dates}
        onChange={setDates}
        onLimit={() => toast.show('날짜는 31일까지 고를 수 있어요.')}
      />
      <TitleField value={title} onChange={setTitle} />
      <BottomBar>
        <PrimaryButton
          disabled={dates.size === 0}
          onClick={() => router.push(`/?${STEP_PARAM}=${TIME_STEP}`)}
        >
          {dates.size ? `다음 · ${dates.size}일` : '날짜를 골라 주세요'}
        </PrimaryButton>
      </BottomBar>
    </main>
  );
}
