// 히트맵 칸(또는 날짜)을 눌렀을 때 아래에서 올라오는 명단 시트. 그 시간에 되는 사람과 안 되는 사람을 칩으로 보여 준다.
// 폰에는 hover가 없어서 when2meet의 마우스 올리기 명단을 탭으로 대신한다.

import { Sheet } from '@/components/ui/sheet';
import { useMessages } from '@/lib/i18n/i18n-provider';

interface WhoSheetProps {
  title: string;
  available: readonly string[];
  missing: readonly string[];
  onClose(): void;
}

function Chips({ label, names, out }: { label: string; names: readonly string[]; out: boolean }) {
  const { results } = useMessages();
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-sm">
      <b className="w-14 text-xs font-semibold text-muted">{label}</b>
      {names.length ? (
        names.map((name) => (
          <span
            key={name}
            className={`rounded-full px-2.5 py-1 ${out ? 'bg-line-soft text-muted' : 'bg-heat-soft'}`}
          >
            {name}
          </span>
        ))
      ) : (
        <span className="rounded-full bg-line-soft px-2.5 py-1 text-muted">
          {out ? results.noneUnavailable : results.noneAvailable}
        </span>
      )}
    </div>
  );
}

export function WhoSheet({ title, available, missing, onClose }: WhoSheetProps) {
  const { results } = useMessages();
  return (
    <Sheet title={title} onClose={onClose}>
      <Chips label={results.available} names={available} out={false} />
      <Chips label={results.unavailable} names={missing} out />
    </Sheet>
  );
}
