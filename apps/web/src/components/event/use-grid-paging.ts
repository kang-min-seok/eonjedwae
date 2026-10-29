// 그리드 날짜 페이지 넘기기 훅. 1024px 미만은 4일, 이상은 7일씩 보여 주고, 화면 폭이 바뀌면 페이지를 범위 안으로 맞춘다.
// 가로 스크롤 없이 폰에서도 칸이 충분히 크도록 날짜를 페이지로 나눈다. 내 시간·모두의 시간이 같은 페이지를 보도록 상위에서 한 번 쓴다.

import { slotRange } from '@eonjedwae/core';
import { useState } from 'react';
import { useFormat } from '@/lib/i18n/i18n-provider';
import { useIsLarge } from '@/lib/use-is-wide';

const PHONE_COLUMNS = 4;
const LARGE_COLUMNS = 7;

export interface GridPaging {
  pageDates: number[];
  label: string;
  canPrev: boolean;
  canNext: boolean;
  prev(): void;
  next(): void;
}

export function useGridPaging(dates: readonly string[]): GridPaging {
  const { dateLabel } = useFormat();
  const columns = useIsLarge() ? LARGE_COLUMNS : PHONE_COLUMNS;
  const [requested, setRequested] = useState(0);
  const pageCount = Math.max(1, Math.ceil(dates.length / columns));
  const page = Math.min(requested, pageCount - 1);
  const pageDates = slotRange(page * columns, Math.min(dates.length, (page + 1) * columns));
  const first = dates[pageDates[0] ?? 0] ?? '';
  const last = dates[pageDates.at(-1) ?? 0] ?? '';
  return {
    pageDates,
    label: first === last ? dateLabel(first) : `${dateLabel(first)} ~ ${dateLabel(last)}`,
    canPrev: page > 0,
    canNext: page < pageCount - 1,
    prev: () => setRequested(Math.max(0, page - 1)),
    next: () => setRequested(Math.min(pageCount - 1, page + 1)),
  };
}
