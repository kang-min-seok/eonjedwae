// ② 시간 범위 고르기. 프리셋 3개(저녁·낮·하루 종일), 30분 단위 직접 고르기(최소 1시간), "날짜만" 선택지를 한 목록에 둔다.
// 모드 선택 화면을 따로 두지 않으려고 "날짜만"을 시간 선택지와 같은 자리에 넣었다.

'use client';

import {
  MIN_TIME_RANGE_SLOTS,
  SLOTS_PER_DAY,
  slotLabel,
  slotRange,
  TIME_PRESETS,
} from '@eonjedwae/core';
import type { ReactNode } from 'react';
import type { TimeChoice } from '@/components/create/time-choice';
import { useMessages } from '@/lib/i18n/i18n-provider';

const CUSTOM_DEFAULT = { startSlot: 38, endSlot: 44 };

interface TimeStepProps {
  value: TimeChoice;
  onChange(choice: TimeChoice): void;
}

function Option({
  selected,
  onSelect,
  title,
  detail,
  children,
}: {
  selected: boolean;
  onSelect(): void;
  title: string;
  detail?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border bg-surface ${selected ? 'border-accent ring-1 ring-accent' : 'border-line'}`}
    >
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <span className="text-base font-semibold">{title}</span>
        {detail && <span className="text-sm text-muted tabular-nums">{detail}</span>}
      </button>
      {selected && children}
    </div>
  );
}

export function TimeStep({ value, onChange }: TimeStepProps) {
  const custom = value.kind === 'custom' ? value : null;
  const { time } = useMessages();

  return (
    <div role="radiogroup" aria-label={time.rangeLabel} className="flex flex-col gap-2.5">
      {TIME_PRESETS.map((preset) => (
        <Option
          key={preset.id}
          selected={value.kind === 'preset' && value.presetId === preset.id}
          onSelect={() => onChange({ kind: 'preset', presetId: preset.id })}
          title={time.presets[preset.id]}
          detail={`${slotLabel(preset.startSlot)} ~ ${slotLabel(preset.endSlot)}`}
        />
      ))}
      <Option
        selected={custom !== null}
        onSelect={() => onChange({ kind: 'custom', ...CUSTOM_DEFAULT })}
        title={time.custom}
        detail={
          custom ? `${slotLabel(custom.startSlot)} ~ ${slotLabel(custom.endSlot)}` : undefined
        }
      >
        {custom && (
          <div className="flex items-center gap-2 px-4 pb-4">
            <select
              aria-label={time.startTime}
              value={custom.startSlot}
              onChange={(event) => {
                const startSlot = Number(event.target.value);
                const endSlot = Math.max(custom.endSlot, startSlot + MIN_TIME_RANGE_SLOTS);
                onChange({ kind: 'custom', startSlot, endSlot });
              }}
              className="h-11 flex-1 rounded-xl border border-line bg-bg px-2 tabular-nums"
            >
              {slotRange(0, SLOTS_PER_DAY - MIN_TIME_RANGE_SLOTS + 1).map((slot) => (
                <option key={slot} value={slot}>
                  {slotLabel(slot)}
                </option>
              ))}
            </select>
            <span className="text-muted">~</span>
            <select
              aria-label={time.endTime}
              value={custom.endSlot}
              onChange={(event) =>
                onChange({
                  kind: 'custom',
                  startSlot: custom.startSlot,
                  endSlot: Number(event.target.value),
                })
              }
              className="h-11 flex-1 rounded-xl border border-line bg-bg px-2 tabular-nums"
            >
              {slotRange(custom.startSlot + MIN_TIME_RANGE_SLOTS, SLOTS_PER_DAY + 1).map((slot) => (
                <option key={slot} value={slot}>
                  {slotLabel(slot)}
                </option>
              ))}
            </select>
          </div>
        )}
      </Option>
      <Option
        selected={value.kind === 'date'}
        onSelect={() => onChange({ kind: 'date' })}
        title={time.dateOnly}
      />
    </div>
  );
}
