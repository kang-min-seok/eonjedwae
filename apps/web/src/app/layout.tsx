import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '언제돼',
  description: '링크 하나로 모임 시간을 정해요.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
