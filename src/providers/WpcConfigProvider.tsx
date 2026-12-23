'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { WPC27_CONFIG } from '@/config/wpc27';

export interface DynamicWpcConfig {
  churchName: string;
  eventName: string;
  shortName: string;
  theme: string;
  tagline: string;
  dateRangeLabel: string;
  startDateIso: string;
  endDateIso: string;
  lifecycle: 'upcoming' | 'live' | 'post-event';
  logoUrl: string;
  mainFlyerUrl: string;
  scheduleFlyerUrl: string;
  ministersRevealed: boolean;
  coordinates: string;
  announcement: {
    enabled: boolean;
    badge: string;
    message: string;
    ctaLabel: string;
    ctaHref: string;
  };
  venue: typeof WPC27_CONFIG.venue;
  giving: typeof WPC27_CONFIG.giving;
  api: typeof WPC27_CONFIG.api;
  stats: typeof WPC27_CONFIG.stats;
  zones: typeof WPC27_CONFIG.zones;
  pillars: typeof WPC27_CONFIG.pillars;
  schedule: typeof WPC27_CONFIG.schedule;
  ministers: typeof WPC27_CONFIG.ministers;
  media: typeof WPC27_CONFIG.media;
  gallery: typeof WPC27_CONFIG.gallery;
  tracks: typeof WPC27_CONFIG.tracks;
  social: typeof WPC27_CONFIG.social;
}

const DEFAULT_DYNAMIC_CONFIG: DynamicWpcConfig = {
  ...WPC27_CONFIG,
  ministersRevealed: false,
  coordinates: '6.4698° N, 3.5852° E',
  announcement: {
    enabled: true,
    badge: 'REGISTRATION OPEN',
    message: 'Wisdom Power Conference ’27 (25–28 March 2027) · Free Admission at Honour Garden, Alasia',
    ctaLabel: 'Reserve Seat',
    ctaHref: '/register',
  },
};

interface WpcConfigContextValue {
  config: DynamicWpcConfig;
  refreshConfig: () => Promise<void>;
}

const WpcConfigContext = createContext<WpcConfigContextValue>({
  config: DEFAULT_DYNAMIC_CONFIG,
  refreshConfig: async () => {},
});

export function WpcConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<DynamicWpcConfig>(DEFAULT_DYNAMIC_CONFIG);

  const refreshConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/event-config', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<DynamicWpcConfig>;
      setConfig((prev) => ({ ...prev, ...data }));
    } catch {
      // Keep default config on transient network errors
    }
  }, []);

  useEffect(() => {
    void refreshConfig();
  }, [refreshConfig]);

  return (
    <WpcConfigContext.Provider value={{ config, refreshConfig }}>
      {children}
    </WpcConfigContext.Provider>
  );
}

export function useWpcConfig() {
  return useContext(WpcConfigContext);
}
