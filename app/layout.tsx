import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import './globals.css';

const roboto = Roboto({
  variable: '--font-roboto',
  subsets: ['cyrillic', 'cyrillic-ext', 'latin'],
});

export const metadata: Metadata = {
  title: 'ЭМДҮЗ',
  description: 'Эрүүл мэндийн даатгалын үндэсний зөвлөл',
  icons: { icon: '/images/favicon.ico' },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mn" className={roboto.variable}>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
