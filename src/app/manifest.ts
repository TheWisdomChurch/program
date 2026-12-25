import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wisdom Power Conference '27 — The Almighty God",
    short_name: "WPC '27",
    description:
      'Four days of raw power, prophetic clarity, and supernatural encounter at The Wisdom Church, Honour Garden, Alasia (25–28 March 2027).',
    start_url: '/',
    display: 'standalone',
    background_color: '#020614',
    theme_color: '#020614',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
