// 모임 링크 미리보기 이미지. 그리는 일은 @/lib/event-og-image가 하고, 여기는 라우트 규약만 맞춘다.

import { eventImageMetadata, renderEventImage } from '@/lib/event-og-image';

export function generateImageMetadata({ params }: { params: { slug: string } }) {
  return eventImageMetadata(params.slug);
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return renderEventImage((await params).slug);
}
