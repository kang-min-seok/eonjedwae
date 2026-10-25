// 칠한 칸 자동 저장 대기열. 변경을 400ms 모아 한 번에 보내고, 보내는 중 들어온 변경은 끝난 뒤 최신 값으로 한 번 더 보낸다.
// 실패하면 1회 재시도하고 그래도 실패면 "저장 안 됨"으로 멈춰 사용자의 다시 시도를 기다린다. BAD_TOKEN은 재시도하지 않는다.

import { isDataError } from '@eonjedwae/data';

export type SaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'retrying' | 'failed';

export const SAVE_DEBOUNCE_MS = 400;
export const SAVE_RETRY_DELAY_MS = 1000;
const MAX_ATTEMPTS = 2;

export interface SlotSaveQueueOptions {
  save(slots: number[]): Promise<unknown>;
  onStatus(status: SaveStatus): void;
  onBadToken(): void;
  onFailed?(error: unknown): void;
}

type SendResult = 'ok' | 'failed' | 'bad-token';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class SlotSaveQueue {
  private waiting: number[] | null = null;
  private failed: number[] | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private sending = false;
  private disposed = false;

  constructor(private readonly options: SlotSaveQueueOptions) {}

  schedule(slots: number[]): void {
    this.waiting = slots;
    this.failed = null;
    this.setStatus('pending');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), SAVE_DEBOUNCE_MS);
  }

  /** 기다리지 않고 바로 보낸다(페이지를 떠날 때, 다시 시도 버튼). */
  async flush(): Promise<void> {
    clearTimeout(this.timer);
    if (this.sending || this.waiting === null || this.disposed) return;
    const slots = this.waiting;
    this.waiting = null;
    this.sending = true;
    const result = await this.send(slots);
    this.sending = false;
    if (this.disposed || result !== 'ok') return;
    if (this.waiting !== null) return this.flush();
    this.setStatus('saved');
  }

  retry(): void {
    if (this.failed === null) return;
    this.waiting = this.failed;
    this.failed = null;
    void this.flush();
  }

  dispose(): void {
    this.disposed = true;
    clearTimeout(this.timer);
  }

  private setStatus(status: SaveStatus) {
    if (!this.disposed) this.options.onStatus(status);
  }

  private async send(initial: number[]): Promise<SendResult> {
    let slots = initial;
    for (let attempt = 1; ; attempt++) {
      this.setStatus(attempt === 1 ? 'saving' : 'retrying');
      try {
        await this.options.save(slots);
        return 'ok';
      } catch (error) {
        if (isDataError(error, 'BAD_TOKEN')) {
          this.waiting = null;
          this.setStatus('idle');
          this.options.onBadToken();
          return 'bad-token';
        }
        if (attempt >= MAX_ATTEMPTS) {
          this.failed = this.waiting ?? slots;
          this.waiting = null;
          this.setStatus('failed');
          this.options.onFailed?.(error);
          return 'failed';
        }
        this.setStatus('retrying');
        await wait(SAVE_RETRY_DELAY_MS);
        if (this.disposed) return 'failed';
        slots = this.waiting ?? slots;
        this.waiting = null;
      }
    }
  }
}
