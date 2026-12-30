import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import './globals.css';

const archivo = localFont({
  src: '../fonts/archivo.woff2',
  weight: '100 900',
  variable: '--font-archivo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Menisco Química',
};
export const viewport: Viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
