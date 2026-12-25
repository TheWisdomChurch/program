import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { MotionConfig } from 'framer-motion';
import { WpcConfigProvider } from '@/providers/WpcConfigProvider';
import { ToastProvider } from '@/components/ToastProvider';
import { FireCursor } from '@/components/FireCursor';
import { WPC27_CONFIG } from '@/config/wpc27';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://wpc27.wisdomchurchhq.org';
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '';
const GOOGLE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;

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
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Wisdom Power Conference '27",
  title: {
    default: "The Almighty God — Wisdom Power Conference '27 | The Wisdom Church",
    template: "%s | Wisdom Power Conference '27 — The Almighty God",
  },
  description:
    'Join The Wisdom Church for Wisdom Power Conference 2027 (25–28 March 2027) at Honour Garden, Alasia, Lekki–Epe Expressway, Lagos. Theme: The Almighty God. Free admission — register online, explore the 3D Honour Garden Arena, and generate your conference DP.',
  keywords: [
    'Wisdom Power Conference 2027',
    "WPC '27",
    'WPC 27',
    'The Almighty God',
    'The Wisdom Church',
    'Honour Garden Alasia',
    'Lekki Epe Expressway Church Conference',
    'Lagos Christian Conference 2027',
    'Free Church Conference Lagos',
    'Christian Worship Conference Nigeria',
  ],
  authors: [{ name: 'The Wisdom Church', url: WPC27_CONFIG.social.website }],
  creator: 'The Wisdom Church',
  publisher: 'The Wisdom Church',
  category: 'Religion & Spirituality',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: GOOGLE_VERIFICATION ? { google: GOOGLE_VERIFICATION } : undefined,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: "THE ALMIGHTY GOD — Wisdom Power Conference '27",
    description:
      '25–28 March 2027 · Honour Garden, Alasia, Lekki–Epe Expressway, Lagos. Four days of raw power, prophetic clarity, and supernatural encounter. Register free today.',
    url: SITE_URL,
    type: 'website',
    locale: 'en_NG',
    siteName: 'The Wisdom Church',
    images: [
      {
        url: '/brand/wpc27-flyer-main.jpg',
        width: 1080,
        height: 1350,
        alt: "Wisdom Power Conference '27 — Theme: The Almighty God",
      },
      {
        url: '/brand/wpc27-flyer-schedule.jpg',
        width: 1080,
        height: 1350,
        alt: "Wisdom Power Conference '27 — 4-Day Schedule (25–28 March 2027)",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "THE ALMIGHTY GOD — Wisdom Power Conference '27",
    description:
      '25–28 March 2027 · The Wisdom Church, Honour Garden, Alasia, Lekki–Epe Expressway, Lagos. Free registration.',
    images: ['/brand/wpc27-flyer-main.jpg'],
  },
};

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'The Wisdom Church',
      url: WPC27_CONFIG.social.website,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icons/icon-512.png`,
        width: 512,
        height: 512,
      },
    },
    {
      '@type': 'Event',
      '@id': `${SITE_URL}/#event`,
      name: "Wisdom Power Conference '27 — The Almighty God",
      description: WPC27_CONFIG.tagline,
      startDate: WPC27_CONFIG.startDateIso,
      endDate: WPC27_CONFIG.endDateIso,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
      isAccessibleForFree: true,
      image: [`${SITE_URL}/brand/wpc27-flyer-main.jpg`, `${SITE_URL}/brand/wpc27-flyer-schedule.jpg`],
      location: {
        '@type': 'Place',
        name: WPC27_CONFIG.venue.name,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Honour Garden, Alasia, Lekki–Epe Expressway',
          addressLocality: 'Lagos',
          addressCountry: 'NG',
        },
      },
      organizer: {
        '@id': `${SITE_URL}/#organization`,
      },
      offers: {
        '@type': 'Offer',
        url: `${SITE_URL}/register`,
        price: '0',
        priceCurrency: 'NGN',
        availability: 'https://schema.org/InStock',
        validFrom: '2026-12-01T00:00:00+01:00',
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
    >
      <body className="antialiased selection:bg-blue-500/40 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />

        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{page_path:window.location.pathname});`}
            </Script>
          </>
        )}

        {META_PIXEL_ID && (
          <Script id="meta-pixel-init" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
          </Script>
        )}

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
