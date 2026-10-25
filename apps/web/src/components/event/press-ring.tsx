// 손가락 둘레에 그리는 84px 누르기 진행 고리. 누르는 동안 차오르고(charging), 칠하기가 시작되면 줄어들며 사라진다(go).
// 손가락이 칸을 가려도 누르기 진행이 보이도록 칸보다 크게 그린다.

import type { PressRingState } from '@/components/event/use-hold-to-paint';

export function PressRing({ ring, onDone }: { ring: PressRingState | null; onDone(): void }) {
  if (!ring) return null;
  return (
    <span
      aria-hidden
      key={`${ring.phase}-${ring.x}-${ring.y}`}
      data-phase={ring.phase}
      onAnimationEnd={() => {
        if (ring.phase === 'go') onDone();
      }}
      className="press-ring"
      style={{ left: ring.x, top: ring.y }}
    />
  );
}
