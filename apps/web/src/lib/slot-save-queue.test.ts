// slot-save-queue.ts 테스트(가짜 타이머) — 400ms 묶기, 보내는 중 추가 변경, 실패 후 1회 재시도, 재시도 실패, BAD_TOKEN.

import { DataError } from '@eonjedwae/data';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SAVE_DEBOUNCE_MS, SAVE_RETRY_DELAY_MS, SlotSaveQueue } from '@/lib/slot-save-queue';
import type { SaveStatus } from '@/lib/slot-save-queue';

function setup(save: (slots: number[]) => Promise<unknown>) {
  const statuses: SaveStatus[] = [];
  const onBadToken = vi.fn();
  const onFailed = vi.fn();
  const saveSpy = vi.fn(save);
  const queue = new SlotSaveQueue({
    save: saveSpy,
    onStatus: (status) => statuses.push(status),
    onBadToken,
    onFailed,
  });
  return { queue, statuses, saveSpy, onBadToken, onFailed };
}

describe('SlotSaveQueue', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('400ms 안의 변경을 마지막 값 하나로 묶는다', async () => {
    const { queue, saveSpy, statuses } = setup(async () => {});
    queue.schedule([1]);
    queue.schedule([1, 2]);
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS - 1);
    expect(saveSpy).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(saveSpy).toHaveBeenCalledTimes(1);
    expect(saveSpy).toHaveBeenCalledWith([1, 2]);
    expect(statuses.at(-1)).toBe('saved');
  });

  it('보내는 중 들어온 변경은 끝난 뒤 최신 값으로 한 번 더 보낸다', async () => {
    let finish: () => void = () => {};
    const { queue, saveSpy, statuses } = setup(
      (slots) =>
        new Promise<void>((resolve) => {
          if (slots.length === 1) finish = resolve;
          else resolve();
        }),
    );
    queue.schedule([1]);
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS);
    queue.schedule([1, 2]);
    queue.schedule([1, 2, 3]);
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS);
    expect(saveSpy).toHaveBeenCalledTimes(1);
    finish();
    await vi.advanceTimersByTimeAsync(0);
    expect(saveSpy).toHaveBeenCalledTimes(2);
    expect(saveSpy).toHaveBeenLastCalledWith([1, 2, 3]);
    expect(statuses.at(-1)).toBe('saved');
  });

  it('실패하면 1회 재시도해 성공한다', async () => {
    let calls = 0;
    const { queue, saveSpy, statuses } = setup(async () => {
      calls += 1;
      if (calls === 1) throw new DataError('NETWORK');
    });
    queue.schedule([5]);
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS);
    expect(statuses.at(-1)).toBe('retrying');
    await vi.advanceTimersByTimeAsync(SAVE_RETRY_DELAY_MS);
    expect(saveSpy).toHaveBeenCalledTimes(2);
    expect(statuses.at(-1)).toBe('saved');
  });

  it('재시도도 실패하면 failed로 멈추고, 다시 시도로 보낸다', async () => {
    let fail = true;
    const { queue, saveSpy, statuses, onFailed } = setup(async () => {
      if (fail) throw new DataError('UNKNOWN');
    });
    queue.schedule([5]);
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS + SAVE_RETRY_DELAY_MS);
    expect(saveSpy).toHaveBeenCalledTimes(2);
    expect(statuses.at(-1)).toBe('failed');
    expect(onFailed).toHaveBeenCalledTimes(1);
    fail = false;
    queue.retry();
    await vi.advanceTimersByTimeAsync(0);
    expect(saveSpy).toHaveBeenLastCalledWith([5]);
    expect(statuses.at(-1)).toBe('saved');
  });

  it('BAD_TOKEN은 재시도하지 않고 알린다', async () => {
    const { queue, saveSpy, onBadToken, statuses } = setup(async () => {
      throw new DataError('BAD_TOKEN');
    });
    queue.schedule([5]);
    await vi.advanceTimersByTimeAsync(SAVE_DEBOUNCE_MS + SAVE_RETRY_DELAY_MS);
    expect(saveSpy).toHaveBeenCalledTimes(1);
    expect(onBadToken).toHaveBeenCalledTimes(1);
    expect(statuses.at(-1)).toBe('idle');
  });
});
