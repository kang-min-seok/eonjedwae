// ② 시간 단계의 선택값(프리셋·직접 고르기·날짜만)과, 그 선택을 모임 생성 입력으로 바꾸는 순수 함수.
// 화면 상태 모양과 서버 계약 모양을 분리해 두려고 변환을 여기 모았다.

import { TIME_PRESETS } from '@eonjedwae/core';
import type { TimePreset } from '@eonjedwae/core';
import type { CreateEventInput } from '@eonjedwae/data';
import type { AnalyticsEvents } from '@/lib/analytics';

export type TimeChoice =
  | { kind: 'preset'; presetId: TimePreset['id'] }
  | { kind: 'custom'; startSlot: number; endSlot: number }
  | { kind: 'date' };

export const DEFAULT_TIME_CHOICE: TimeChoice = { kind: 'preset', presetId: 'evening' };

export function toCreateEventInput(
  choice: TimeChoice,
  title: string,
  dates: string[],
): CreateEventInput {
  if (choice.kind === 'date') return { mode: 'date', title, dates };
  if (choice.kind === 'custom') {
    return { mode: 'time', title, dates, startSlot: choice.startSlot, endSlot: choice.endSlot };
  }
  const preset = TIME_PRESETS.find((candidate) => candidate.id === choice.presetId);
  return {
    mode: 'time',
    title,
    dates,
    startSlot: preset?.startSlot ?? 0,
    endSlot: preset?.endSlot ?? 0,
  };
}

const PRESET_ANALYTICS: Record<TimePreset['id'], 'evening' | 'day' | 'allday'> = {
  evening: 'evening',
  day: 'day',
  'all-day': 'allday',
};

export function analyticsPreset(
  choice: TimeChoice,
): AnalyticsEvents['event_created']['time_preset'] {
  if (choice.kind === 'date') return null;
  if (choice.kind === 'custom') return 'custom';
  return PRESET_ANALYTICS[choice.presetId];
}
