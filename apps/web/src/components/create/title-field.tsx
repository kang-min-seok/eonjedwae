// 모임 이름 선택 입력. 처음엔 "모임 이름 (선택)" 버튼으로 접혀 있고, 누르면 30자 입력칸이 열린다.
// 비워 두면 언어별 기본 이름("우리 모임")이 들어가므로 첫 화면에서 날짜에 집중하도록 접어 둔다.

'use client';

import { charLength, TITLE_MAX_LENGTH } from '@eonjedwae/core';
import { useState } from 'react';
import { useMessages } from '@/lib/i18n/i18n-provider';

interface TitleFieldProps {
  value: string;
  onChange(value: string): void;
}

export function TitleField({ value, onChange }: TitleFieldProps) {
  const [open, setOpen] = useState(value !== '');
  const { create, defaultTitle } = useMessages();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="self-start rounded-lg px-1 py-2 text-[15px] font-semibold text-accent"
      >
        {create.titleToggle}
      </button>
    );
  }

  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-muted">{create.titleLabel}</span>
      <input
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={TITLE_MAX_LENGTH}
        placeholder={defaultTitle}
        className="h-12 rounded-xl border border-line bg-surface px-3 text-base"
      />
      <span className="self-end text-xs text-muted tabular-nums">
        {charLength(value.trim())}/{TITLE_MAX_LENGTH}
      </span>
    </label>
  );
}
