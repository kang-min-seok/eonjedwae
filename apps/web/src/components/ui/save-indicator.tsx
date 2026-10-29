// 자동 저장 상태 표시. 저장이 실패할 때만 보인다(재시도 중 문구 / 다시 시도 버튼).
// 평소 저장 중·저장됨은 그리지 않아 칠하기 화면을 조용하게 둔다.

import { useMessages } from '@/lib/i18n/i18n-provider';
import type { SaveStatus } from '@/lib/slot-save-queue';

export function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry(): void }) {
  const { save } = useMessages();
  if (status === 'retrying') {
    return (
      <span role="status" className="self-end text-[13px] text-muted">
        {save.retrying}
      </span>
    );
  }
  if (status === 'failed') {
    return (
      <button
        type="button"
        onClick={onRetry}
        className="self-end text-[13px] font-semibold text-danger underline underline-offset-2"
      >
        {save.failed}
      </button>
    );
  }
  return null;
}
