// 루트 레이아웃. 한국어 문서, IBM Plex Sans KR 폰트, 기본 메타·뷰포트, 앱 전역 Provider를 둔다.
// 확대를 막지 않는 뷰포트로 접근성을 지키고, 노치 영역까지 쓰도록 viewport-fit=cover를 켠다.

import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_KR } from 'next/font/google';
import { Providers } from '@/app/providers';
import { OPEN_GRAPH_BASE, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '@/lib/site-metadata';
import './globals.css';

// 한국어 폰트는 유니코드 조각 수백 개로 나뉘어, preload를 켜면 안 쓰는 조각까지 전부 최우선으로 받아 LCP를 막는다.
// preload를 끄면 unicode-range대로 화면에 쓰인 글자의 조각만 받는다. 굵기도 쓰는 3개로 줄여 @font-face를 줄인다.
const plex = IBM_Plex_Sans_KR({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-plex',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: { ...OPEN_GRAPH_BASE, title: SITE_TITLE, description: SITE_DESCRIPTION },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ko" className={`${plex.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
