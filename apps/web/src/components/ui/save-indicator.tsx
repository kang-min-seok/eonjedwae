// 자동 저장 상태 표시. 저장 중·저장됨·재시도 중 문구를 보여 주고, 끝내 실패하면 "다시 시도" 버튼을 띄운다.
// 저장 버튼이 없는 대신 저장이 됐는지는 늘 보이게 하려고 둔다.

import type { SaveStatus } from '@/lib/slot-save-queue';

const LABELS: Record<Exclude<SaveStatus, 'idle' | 'failed'>, string> = {
  pending: '저장 중…',
  saving: '저장 중…',
  saved: '저장됨',
  retrying: '저장하지 못했어요. 다시 시도할게요',
};

export function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry(): void }) {
  if (status === 'idle') return null;
  if (status === 'failed') {
    return (
      <button
        type="button"
        onClick={onRetry}
        className="text-[13px] font-semibold text-danger underline underline-offset-2"
      >
        저장 안 됨 · 다시 시도
      </button>
    );
  }
  return (
    <span
      role="status"
      className={`text-[13px] ${status === 'saved' ? 'font-semibold text-accent' : 'text-muted'}`}
    >
      {LABELS[status]}
    </span>
  );
}
