// 루트 레이아웃. 언어(`[lang]`)별 문서, IBM Plex Sans KR 폰트, 기본 메타·뷰포트, 앱 전역 Provider를 둔다.
// 언어는 proxy가 주소·Accept-Language로 정해 `/[lang]/…`로 넘기고, 언어마다 미리 렌더한다(generateStaticParams).
// 확대를 막지 않는 뷰포트로 접근성을 지키고, 노치 영역까지 쓰도록 viewport-fit=cover를 켠다.

import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_KR } from 'next/font/google';
import { Providers } from '@/app/providers';
import { LOCALES } from '@/lib/i18n/config';
import { I18nProvider } from '@/lib/i18n/i18n-provider';
import { getLocale, getMessages } from '@/lib/i18n/server';
import { homeImage, openGraphBase, siteTitle } from '@/lib/site-metadata';
import { SITE_URL } from '@/lib/site-url';
import '@/app/globals.css';

// 한국어 폰트는 유니코드 조각 수백 개로 나뉘어, preload를 켜면 안 쓰는 조각까지 전부 최우선으로 받아 LCP를 막는다.
// preload를 끄면 unicode-range대로 화면에 쓰인 글자의 조각만 받는다. 굵기도 쓰는 3개로 줄여 @font-face를 줄인다.
const plex = IBM_Plex_Sans_KR({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-plex',
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/** 없는 모임처럼 하위 페이지가 메타데이터를 만들지 못하면 서비스 대표 텍스트·이미지가 나간다 */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { description } = (await getMessages()).site;
  const title = siteTitle(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    openGraph: { ...openGraphBase(locale), title, description, images: [homeImage(locale)] },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${plex.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <I18nProvider locale={locale}>
          <Providers>{children}</Providers>
        </I18nProvider>
      </body>
    </html>
  );
}
