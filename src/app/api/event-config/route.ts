import { NextResponse } from 'next/server';
import { WPC27_CONFIG } from '@/config/wpc27';

export const revalidate = 60;

export async function GET() {
  const dynamicPayload = {
    ...WPC27_CONFIG,
    ministersRevealed: false,
    announcement: {
      enabled: true,
      badge: 'REGISTRATION OPEN',
      message: 'Wisdom Power Conference ’27 (25–28 March 2027) · Free Admission at Honour Garden, Alasia',
      ctaLabel: 'Reserve Seat',
      ctaHref: '/register',
    },
    coordinates: '6.4698° N, 3.5852° E',
  };

  return NextResponse.json(dynamicPayload, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
