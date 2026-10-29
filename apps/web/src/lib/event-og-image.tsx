// 모임 링크 미리보기 이미지(1200×630). 이미지 라우트 src/app/[lang]/e/[slug]/preview-image가 그리고, 모임 페이지·공유 페이지 메타데이터가 가리킨다.
// 모임 이름과 질문("언제 돼요?"), 응답자 수를 언어 사전 문구로, 동봉한 한글 서브셋 폰트(KS X 1001 + ASCII)로 그린다. 폰트 만들기: scripts/README.md
// 서버가 판단할 수 없는 모임(목 모드 브라우저 전용·읽기 실패)은 기본 모임 이름으로, 없는 모임은 언어별 서비스 대표 이미지(public/og)로 낸다.
// 대체 텍스트는 event-metadata가 메타데이터에 넣는다. 왼쪽 위 마크는 파비콘(src/app/icon.svg).

import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { EVENT_IMAGE_SIZE, EVENT_IMAGE_TYPE, eventImageContent } from '@/lib/event-metadata';
import type { Locale } from '@/lib/i18n/config';
import { MESSAGES } from '@/lib/i18n/messages';
import { OG_COLORS } from '@/lib/og-theme';
import { lookupEvent } from '@/lib/server-data';

/** 응답자 수가 바뀌므로 CDN에는 잠깐만 두고, 미리보기 봇이 몰려 와도 매번 다시 그리지 않을 만큼만 재사용한다 */
const IMAGE_HEADERS = {
  'content-type': EVENT_IMAGE_TYPE,
  'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=3600',
};

const FONT_NAME = 'OG Sans KR';
const FONT_WEIGHT = 700;
const fontData = readFile(join(process.cwd(), 'src/app/fonts/og-bold.ttf'));
const markSrc = readFile(join(process.cwd(), 'src/app/icon.svg'), 'base64').then(
  (base64) => `data:image/svg+xml;base64,${base64}`,
);
/** 경로를 리터럴로 써야 배포 번들의 파일 추적(output file tracing)에 이미지가 들어간다. 주소는 site-metadata의 homeImagePath와 같다 */
const homeImages: Record<Locale, Promise<Buffer>> = {
  ko: readFile(join(process.cwd(), 'public/og/home-ko.png')),
  en: readFile(join(process.cwd(), 'public/og/home-en.png')),
};

export async function renderEventImage(slug: string, locale: Locale): Promise<Response> {
  const content = eventImageContent(await lookupEvent(slug), locale);
  if (!content) {
    return new Response(new Uint8Array(await homeImages[locale]), { headers: IMAGE_HEADERS });
  }
  const { site, event } = MESSAGES[locale];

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
        <span style={{ fontSize: 36, color: OG_COLORS.muted }}>{site.brand}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ fontSize: 76, lineHeight: 1.2, letterSpacing: -1 }}>{content.title}</span>
        <span style={{ fontSize: 76, lineHeight: 1.2, color: OG_COLORS.accent }}>
          {event.question}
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
      ...EVENT_IMAGE_SIZE,
      headers: IMAGE_HEADERS,
      fonts: [{ name: FONT_NAME, data: await fontData, style: 'normal', weight: FONT_WEIGHT }],
    },
  );
}
