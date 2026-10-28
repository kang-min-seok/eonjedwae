// 모임 링크 미리보기 이미지(1200×630)와 그 메타데이터. 모임 페이지·공유 페이지의 opengraph-image가 같이 쓴다.
// 모임 이름과 "언제 돼요?", 응답자 수를 동봉한 한글 서브셋 폰트(KS X 1001)로 그린다. 폰트 만들기: scripts/README.md
// 서버가 판단할 수 없는 모임(목 모드 브라우저 전용·읽기 실패)은 기본 모임 이름으로, 없는 모임은 서비스 대표 이미지(src/app/opengraph-image.png)로 낸다.
// 대체 텍스트도 모임마다 달라 generateImageMetadata로 만든다. 왼쪽 위 마크는 파비콘(src/app/icon.svg).

import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { EVENT_QUESTION, eventImageAlt, eventImageContent } from '@/lib/event-metadata';
import { OG_COLORS } from '@/lib/og-theme';
import { lookupEvent } from '@/lib/server-data';
import { SITE_NAME } from '@/lib/site-metadata';

const size = { width: 1200, height: 630 };
const contentType = 'image/png';

const FONT_NAME = 'OG Sans KR';
const FONT_WEIGHT = 700;
const fontData = readFile(join(process.cwd(), 'src/app/fonts/og-bold.ttf'));
const markSrc = readFile(join(process.cwd(), 'src/app/icon.svg'), 'base64').then(
  (base64) => `data:image/svg+xml;base64,${base64}`,
);
const siteImage = readFile(join(process.cwd(), 'src/app/opengraph-image.png'));

export async function eventImageMetadata(slug: string) {
  const content = eventImageContent(await lookupEvent(slug));
  return [{ id: 'preview', alt: eventImageAlt(content), size, contentType }];
}

export async function renderEventImage(slug: string): Promise<Response> {
  const content = eventImageContent(await lookupEvent(slug));
  if (!content) {
    return new Response(new Uint8Array(await siteImage), {
      headers: { 'content-type': contentType },
    });
  }

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 80px',
        background: OG_COLORS.bg,
        color: OG_COLORS.fg,
        fontFamily: FONT_NAME,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse(Satori)는 img만 그린다 */}
        <img src={await markSrc} width={56} height={56} alt="" />
        <span style={{ fontSize: 36, color: OG_COLORS.muted }}>{SITE_NAME}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ fontSize: 76, lineHeight: 1.2, letterSpacing: -1 }}>{content.title}</span>
        <span style={{ fontSize: 76, lineHeight: 1.2, color: OG_COLORS.accent }}>
          {EVENT_QUESTION}
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          alignSelf: 'flex-start',
          padding: '16px 28px',
          borderRadius: 999,
          background: OG_COLORS.surface,
          border: `2px solid ${OG_COLORS.line}`,
          fontSize: 34,
          color: OG_COLORS.muted,
        }}
      >
        {content.badge}
      </div>
    </div>,
    {
      ...size,
      fonts: [{ name: FONT_NAME, data: await fontData, style: 'normal', weight: FONT_WEIGHT }],
    },
  );
}
