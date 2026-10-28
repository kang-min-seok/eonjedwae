// 공유 페이지 미리보기 이미지. 페이지가 openGraph를 새로 정하면 상위 세그먼트 이미지가 따라오지 않아, 모임 이미지를 여기서도 낸다.

import { eventImageMetadata, renderEventImage } from '@/lib/event-og-image';

export function generateImageMetadata({ params }: { params: { slug: string } }) {
  return eventImageMetadata(params.slug);
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return renderEventImage((await params).slug);
}
