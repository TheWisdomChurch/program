import type { Metadata, Viewport } from 'next';
import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { MotionConfig } from 'framer-motion';
import { WpcConfigProvider } from '@/providers/WpcConfigProvider';
import { ToastProvider } from '@/components/ToastProvider';
import { FireCursor } from '@/components/FireCursor';
import './globals.css';

const displayFont = Syne({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const bodyFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#020614',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://wpc27.wisdomchurchhq.org'),
  title: "Wisdom Power Conference '27 — The Almighty God | The Wisdom Church",
  description:
    'Join The Wisdom Church for Wisdom Power Conference 2027 (25–28 March 2027) at Honour Garden, Alasia, Lekki–Epe Expressway, Lagos. Theme: The Almighty God. Register free and experience the 3D Honour Garden Arena.',
  keywords: [
    'Wisdom Power Conference 2027',
    'WPC 27',
    'The Wisdom Church',
    'The Almighty God',
    'Honour Garden Alasia',
    'Lekki Epe Expressway Church Conference',
    'Lagos Christian Conference 2027',
  ],
  openGraph: {
    title: "Wisdom Power Conference '27 — The Almighty God",
    description:
      '25–28 March 2027 · Honour Garden, Alasia, Lekki–Epe Expressway, Lagos. Free registration, 4 days of supernatural encounter.',
    type: 'website',
    siteName: 'The Wisdom Church',
    images: [
      {
        url: '/brand/wpc27-flyer-main.jpg',
        width: 1080,
        height: 1350,
        alt: "Wisdom Power Conference '27 — The Almighty God",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Wisdom Power Conference '27 — The Almighty God",
    description:
      '25–28 March 2027 · The Wisdom Church, Honour Garden, Alasia, Lekki–Epe Expressway, Lagos.',
    images: ['/brand/wpc27-flyer-main.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
    >
      <body className="antialiased selection:bg-blue-500/40 selection:text-white">
        <MotionConfig reducedMotion="user">
          <WpcConfigProvider>
            <ToastProvider>
              <FireCursor />
              {children}
            </ToastProvider>
          </WpcConfigProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
