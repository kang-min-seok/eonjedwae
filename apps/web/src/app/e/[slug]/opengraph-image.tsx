// 모임 링크 미리보기 이미지(1200×630). 모임 이름과 "언제 돼요?", 응답자 수를 동봉한 한글 서브셋 폰트(KS X 1001)로 그린다.
// 서버가 판단할 수 없는 모임(목 모드 브라우저 전용·읽기 실패)이나 없는 모임은 서비스 이름만 그린다. 폰트 만들기: scripts/README.md
// 왼쪽 위 마크는 파비콘(src/app/icon.svg)을 그대로 읽어 그린다. 서비스 전체 미리보기는 정적 이미지 src/app/opengraph-image.png.

import { DEFAULT_EVENT_TITLE } from '@eonjedwae/core';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { OG_COLORS } from '@/lib/og-theme';
import { lookupEvent } from '@/lib/server-data';

export const alt = '언제 돼요? — 되는 시간을 칠해 주세요';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const FONT_NAME = 'OG Sans KR';
const FONT_WEIGHT = 700;
const fontData = readFile(join(process.cwd(), 'src/app/fonts/og-bold.ttf'));
const markSrc = readFile(join(process.cwd(), 'src/app/icon.svg'), 'base64').then(
  (base64) => `data:image/svg+xml;base64,${base64}`,
);

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lookup = await lookupEvent(slug);
  const title = lookup.kind === 'found' ? lookup.event.title : DEFAULT_EVENT_TITLE;
  const count = lookup.kind === 'found' ? lookup.event.respondents.length : null;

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
        <span style={{ fontSize: 36, color: OG_COLORS.muted }}>언제돼</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ fontSize: 76, lineHeight: 1.2, letterSpacing: -1 }}>{title}</span>
        <span style={{ fontSize: 76, lineHeight: 1.2, color: OG_COLORS.accent }}>언제 돼요?</span>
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
        {count ? `지금 ${count}명 응답했어요 · 되는 시간을 칠해 주세요` : '되는 시간을 칠해 주세요'}
      </div>
    </div>,
    {
      ...size,
      fonts: [{ name: FONT_NAME, data: await fontData, style: 'normal', weight: FONT_WEIGHT }],
    },
  );
}
