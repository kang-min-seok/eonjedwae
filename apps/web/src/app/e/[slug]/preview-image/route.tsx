// 모임 링크 미리보기 이미지 라우트. 그리는 일은 @/lib/event-og-image가 하고, 메타데이터(event-metadata)가 이 주소를 가리킨다.
// generateStaticParams가 없어야 요청 때 실행된다 — 파일 규약 opengraph-image + generateImageMetadata는 정적(ISR)으로 분류돼 500이 났다.

import { renderEventImage } from '@/lib/event-og-image';

export async function GET(_request: Request, { params }: RouteContext<'/e/[slug]/preview-image'>) {
  return renderEventImage((await params).slug);
}
