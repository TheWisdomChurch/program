'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useWpcConfig } from '@/providers/WpcConfigProvider';

export function AnnouncementBar() {
  const { config } = useWpcConfig();
  if (!config.announcement.enabled) return null;

  return (
    <div className="bg-gradient-to-r from-blue-900 via-red-700 to-orange-600 px-4 py-2 text-center text-xs text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span className="rounded-full bg-black/30 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-amber-200">
          {config.announcement.badge}
        </span>
        <span className="font-medium text-white/95">{config.announcement.message}</span>
        <Link
          href={config.announcement.ctaHref}
          className="inline-flex items-center gap-1 font-bold underline decoration-amber-300 underline-offset-4 hover:text-amber-200"
        >
          <span>{config.announcement.ctaLabel}</span>
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
