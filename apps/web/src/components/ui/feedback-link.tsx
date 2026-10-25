// 결과 화면 맨 아래 "의견 보내기" 링크. 누르면 시트에서 500자까지 의견을 적어 보낸다.
// 피드백 창구를 이 링크 하나로만 두기로 한 기획을 따른다. 본문은 지표 이벤트에 넣지 않는다.

'use client';

import { FEEDBACK_MAX_LENGTH, feedbackSchema } from '@eonjedwae/core';
import { useState } from 'react';
import { Sheet } from '@/components/ui/sheet';
import { useToast } from '@/components/ui/toast';
import { track } from '@/lib/analytics';
import { useSendFeedback } from '@/lib/queries';

export function FeedbackLink({ eventSlug }: { eventSlug?: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const send = useSendFeedback(eventSlug);
  const toast = useToast();

  function submit() {
    const parsed = feedbackSchema.safeParse(message);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? null);
      return;
    }
    send.mutate(parsed.data, {
      onSuccess: () => {
        track('feedback_sent', { event_slug: eventSlug ?? null });
        toast.show('보내 주셔서 고마워요.');
        setMessage('');
        setOpen(false);
      },
      onError: () => setError('보내지 못했어요. 잠시 뒤 다시 눌러 주세요.'),
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="self-center py-2 text-[13px] text-muted underline underline-offset-2"
      >
        의견 보내기
      </button>
      {open && (
        <Sheet title="의견 보내기" onClose={() => setOpen(false)}>
          <textarea
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setError(null);
            }}
            maxLength={FEEDBACK_MAX_LENGTH}
            rows={4}
            aria-label="의견"
            placeholder="불편했던 점, 있었으면 하는 것 무엇이든 좋아요."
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
            {send.isPending ? '보내는 중…' : '보내기'}
          </button>
        </Sheet>
      )}
    </>
  );
}
