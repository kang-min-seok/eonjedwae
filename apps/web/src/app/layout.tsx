// 루트 레이아웃. 한국어 문서, IBM Plex Sans KR 폰트, 기본 메타·뷰포트, 앱 전역 Provider를 둔다.
// 확대를 막지 않는 뷰포트로 접근성을 지키고, 노치 영역까지 쓰도록 viewport-fit=cover를 켠다.

import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_KR } from 'next/font/google';
import { Providers } from '@/app/providers';
import { OPEN_GRAPH_BASE, SITE_DESCRIPTION, SITE_NAME } from '@/lib/site-metadata';
import './globals.css';

const plex = IBM_Plex_Sans_KR({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-plex',
});

export const metadata: Metadata = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  openGraph: { ...OPEN_GRAPH_BASE, title: SITE_NAME, description: SITE_DESCRIPTION },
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
