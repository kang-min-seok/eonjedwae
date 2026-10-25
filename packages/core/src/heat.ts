// 히트맵 색 농도 단계. 칸의 인원을 전체 응답자 수에 비례해 1~5단계로 바꾼다(0은 아무도 없음).
// 단계 수는 globals.css의 --heat-1..5 토큰 개수와 맞춘다.

export const HEAT_LEVELS = 5;

export function heatLevel(count: number, total: number): number {
  if (count <= 0 || total <= 0) return 0;
  return Math.min(HEAT_LEVELS, Math.max(1, Math.ceil((count / total) * HEAT_LEVELS)));
}
