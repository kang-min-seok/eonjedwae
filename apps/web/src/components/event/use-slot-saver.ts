// 내 칸 자동 저장 훅. SlotSaveQueue를 컴포넌트 수명에 묶고, 저장 상태를 React 상태로 내보낸다.
// 페이지를 떠나거나 화면이 사라질 때 남은 변경을 바로 보내고, 다른 기기가 응답을 가져가면(BAD_TOKEN) onBadToken을 부른다.

import type { ResponseCredential } from '@eonjedwae/data';
import { isDataError } from '@eonjedwae/data';
import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/analytics';
import { useSaveSlots } from '@/lib/queries';
import { SlotSaveQueue } from '@/lib/slot-save-queue';
import type { SaveStatus } from '@/lib/slot-save-queue';

interface SlotSaverOptions {
  slug: string;
  credential: ResponseCredential;
  onBadToken(): void;
}

export function useSlotSaver({ slug, credential, onBadToken }: SlotSaverOptions) {
  const { mutateAsync } = useSaveSlots(slug);
  const [status, setStatus] = useState<SaveStatus>('idle');
  const latest = useRef({ credential, mutateAsync, onBadToken });
  const queue = useRef<SlotSaveQueue | null>(null);

  useEffect(() => {
    latest.current = { credential, mutateAsync, onBadToken };
  });

  useEffect(() => {
    const current = new SlotSaveQueue({
      save: (slots) => latest.current.mutateAsync({ credential: latest.current.credential, slots }),
      onStatus: setStatus,
      onBadToken: () => latest.current.onBadToken(),
      onFailed: (error) =>
        track('save_failed', {
          event_slug: slug,
          code: isDataError(error) ? error.code : 'UNKNOWN',
        }),
    });
    queue.current = current;
    const flush = () => void current.flush();
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      void current.flush().finally(() => current.dispose());
      queue.current = null;
    };
  }, [slug]);

  return {
    status,
    schedule: (slots: number[]) => queue.current?.schedule(slots),
    retry: () => queue.current?.retry(),
  };
}
