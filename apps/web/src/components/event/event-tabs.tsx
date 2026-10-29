// "내 시간 / 모두의 시간" 탭 버튼. 폰에서 ⑤와 ⑥을 오갈 때 쓰고, 화면 위에 고정된 탭 막대에 들어간다.
// 768px 이상은 두 패널을 좌우로 나란히 두므로 탭을 그리지 않는다.

import { useMessages } from '@/lib/i18n/i18n-provider';

export type EventTab = 'mine' | 'all';

const TABS: readonly EventTab[] = ['mine', 'all'];

export function EventTabs({ value, onChange }: { value: EventTab; onChange(tab: EventTab): void }) {
  const { tabs } = useMessages().event;
  return (
    <div role="tablist" className="grid w-full grid-cols-2 rounded-[10px] bg-line-soft p-[3px]">
      {TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={value === tab}
          onClick={() => onChange(tab)}
          className={`rounded-lg py-2 font-semibold ${
            value === tab ? 'bg-surface text-fg shadow-sm' : 'text-muted'
          }`}
        >
          {tabs[tab]}
        </button>
      ))}
    </div>
  );
}
