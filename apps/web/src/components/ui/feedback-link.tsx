// 결과 화면 맨 아래 "의견 보내기" 링크. 누르면 시트에서 500자까지 의견을 적어 보낸다.
// 피드백 창구를 이 링크 하나로만 두기로 한 기획을 따른다. 본문은 지표 이벤트에 넣지 않는다.

'use client';

import { FEEDBACK_MAX_LENGTH, feedbackSchema, isValidationMessage } from '@eonjedwae/core';
import { useState } from 'react';
import { Sheet } from '@/components/ui/sheet';
import { useToast } from '@/components/ui/toast';
import { track } from '@/lib/analytics';
import { useMessages } from '@/lib/i18n/i18n-provider';
import { useSendFeedback } from '@/lib/queries';

export function FeedbackLink({ eventSlug }: { eventSlug?: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const send = useSendFeedback(eventSlug);
  const toast = useToast();
  const { feedback, validation } = useMessages();

  function submit() {
    const parsed = feedbackSchema.safeParse(message);
    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message;
      setError(isValidationMessage(issue) ? validation[issue] : null);
      return;
    }
    send.mutate(parsed.data, {
      onSuccess: () => {
        track('feedback_sent', { event_slug: eventSlug ?? null });
        toast.show(feedback.sent);
        setMessage('');
        setOpen(false);
      },
      onError: () => setError(feedback.failed),
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="self-center py-2 text-[13px] text-muted underline underline-offset-2"
      >
        {feedback.link}
      </button>
      {open && (
        <Sheet title={feedback.link} onClose={() => setOpen(false)}>
          <textarea
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setError(null);
            }}
            maxLength={FEEDBACK_MAX_LENGTH}
            rows={4}
            aria-label={feedback.fieldLabel}
            placeholder={feedback.placeholder}
            className="rounded-xl border border-line bg-bg p-3 text-base"
          />
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={send.isPending}
            className="h-12 rounded-xl bg-accent font-semibold text-accent-ink disabled:opacity-40"
          >
            {send.isPending ? feedback.sending : feedback.send}
          </button>
        </Sheet>
      )}
    </>
  );
}
