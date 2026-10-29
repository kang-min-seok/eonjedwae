// 꾹 누르기 안내 카드. 3×3 칸 시연(손가락이 꾹 눌렀다가 쭉 끌며 칠함)과 한 줄 설명을, 첫 드래그에 성공할 때까지 보여 준다.
// 움직임 줄이기 설정이면 시연 대신 다 칠해진 정지 그림을 보여 준다(globals.css).

import { useMessages } from '@/lib/i18n/i18n-provider';

const DEMO_ORDER = [0, 1, 2, 1, 1, 2, 2, 2, 2];

export function CoachCard() {
  const { paint } = useMessages();
  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-3.5 rounded-xl border border-heat-ring bg-coach px-3.5 py-3">
      <div aria-hidden className="relative h-[62px] w-[62px]">
        <div className="grid grid-cols-[repeat(3,18px)] auto-rows-[18px] gap-1">
          {DEMO_ORDER.map((order, index) => (
            <i
              key={index}
              data-k={order}
              className="demo-cell block rounded border border-line bg-surface"
            />
          ))}
        </div>
        <span className="demo-ring" />
        <span className="demo-finger" />
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <strong className="text-base leading-snug">{paint.coachTitle}</strong>
        <span className="text-[13px] leading-normal text-muted">{paint.coachBody}</span>
      </div>
    </div>
  );
}
