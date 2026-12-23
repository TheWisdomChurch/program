'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { WPC27_CONFIG } from '@/config/wpc27';
import { wpcAudioEngine } from '@/lib/audioEngine';
import { IntroOverlay } from '@/components/IntroOverlay';
import { HudChrome } from '@/components/HudChrome';
import { DrawerSystem } from '@/components/DrawerSystem';
import { GiveModal } from '@/components/GiveModal';
import { useToast } from '@/components/ToastProvider';
import type { CampZoneId } from '@/types/wpc27';

const HonourGardenScene = dynamic(
  () => import('@/components/three/HonourGardenScene').then((m) => m.HonourGardenScene),
  { ssr: false }
);

const VALID_ZONES = new Set<CampZoneId>([
  'overview',
  'stage',
  'board',
  'gate',
  'stands',
  'market',
  'roads',
]);

export default function Wpc3dExperiencePage() {
  const { notify } = useToast();
  const [phase, setPhase] = useState<'splash' | 'flyin' | 'ready'>('splash');
  const [activeZone, setActiveZone] = useState<CampZoneId>('overview');
  const [giveOpen, setGiveOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);

  // Sync initial ?at=<zone> query parameter
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const at = new URLSearchParams(window.location.search).get('at') as CampZoneId | null;
    if (at && VALID_ZONES.has(at)) {
      setActiveZone(at);
      setPhase('ready');
    }
    return () => {
      wpcAudioEngine.stop();
    };
  }, []);

  const handleSelectZone = useCallback((zone: CampZoneId) => {
    setActiveZone(zone);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (zone === 'overview') url.searchParams.delete('at');
      else url.searchParams.set('at', zone);
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const handleEnter = useCallback(() => {
    wpcAudioEngine.start(WPC27_CONFIG.tracks[trackIndex]);
    setIsMuted(false);
    setPhase('flyin');
  }, [trackIndex]);

  useEffect(() => {
    if (phase !== 'flyin') return;
    const timer = setTimeout(() => setPhase('ready'), 7200);
    return () => clearTimeout(timer);
  }, [phase]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      wpcAudioEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleNextTrack = useCallback(() => {
    setTrackIndex((prev) => {
      const next = (prev + 1) % WPC27_CONFIG.tracks.length;
      const track = WPC27_CONFIG.tracks[next];
      wpcAudioEngine.start(track);
      if (isMuted) wpcAudioEngine.setMuted(true);
      notify(`Now playing: ${track.title} — ${track.artist}`, 'fire');
      return next;
    });
  }, [isMuted, notify]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#020614] text-white">
      <HonourGardenScene
        activeZone={activeZone}
        onSelectZone={handleSelectZone}
        flyInProgress={phase === 'flyin'}
        showHotspots={phase === 'ready'}
      />

      <IntroOverlay
        phase={phase}
        onEnter={handleEnter}
        onSkipFlyIn={() => setPhase('ready')}
      />

      {phase === 'ready' && (
        <>
          <HudChrome
            activeZone={activeZone}
            onSelectZone={handleSelectZone}
            onOpenGive={() => setGiveOpen(true)}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            currentTrack={WPC27_CONFIG.tracks[trackIndex]}
            onNextTrack={handleNextTrack}
          />
          <DrawerSystem
            activeZone={activeZone}
            onSelectZone={handleSelectZone}
            onOpenGive={() => setGiveOpen(true)}
          />
        </>
      )}

      <GiveModal open={giveOpen} onClose={() => setGiveOpen(false)} />
    </main>
  );
}
