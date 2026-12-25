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
  const [cinemaTour, setCinemaTour] = useState(true);

  // Rotate to the next song on every page reload so visitors experience all tracks
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = window.localStorage.getItem('wpc27_track_index');
      const nextIdx =
        stored !== null
          ? (Number.parseInt(stored, 10) + 1) % WPC27_CONFIG.tracks.length
          : 0;
      const safeIdx = Number.isFinite(nextIdx) ? nextIdx : 0;
      setTrackIndex(safeIdx);
      window.localStorage.setItem('wpc27_track_index', String(safeIdx));
    } catch {
      // ignore storage restrictions
    }
  }, []);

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

  const playTrackAt = useCallback(
    (index: number, showToast = false) => {
      const track = WPC27_CONFIG.tracks[index];
      setTrackIndex(index);
      wpcAudioEngine.start(track, () => {
        const nextIndex = (index + 1) % WPC27_CONFIG.tracks.length;
        playTrackAt(nextIndex, false);
      });
      if (isMuted) wpcAudioEngine.setMuted(true);
      if (showToast) {
        notify(`Now playing: ${track.title} — ${track.artist}`, 'fire');
      }
    },
    [isMuted, notify]
  );

  const handleEnter = useCallback(() => {
    playTrackAt(trackIndex, false);
    setIsMuted(false);
    setPhase('flyin');
  }, [playTrackAt, trackIndex]);

  useEffect(() => {
    if (phase !== 'flyin') return;
    const timer = setTimeout(() => setPhase('ready'), 8200);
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
    const next = (trackIndex + 1) % WPC27_CONFIG.tracks.length;
    playTrackAt(next, true);
  }, [playTrackAt, trackIndex]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#020614] text-white">
      <HonourGardenScene
        activeZone={activeZone}
        onSelectZone={handleSelectZone}
        flyInProgress={phase === 'flyin'}
        showHotspots={phase === 'ready'}
        currentTrack={WPC27_CONFIG.tracks[trackIndex]}
        cinemaTour={cinemaTour}
      />

      <IntroOverlay
        phase={phase}
        onEnter={handleEnter}
        onSkipFlyIn={() => setPhase('ready')}
        currentTrack={WPC27_CONFIG.tracks[trackIndex]}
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
            cinemaTour={cinemaTour}
            onToggleCinemaTour={() => setCinemaTour((prev) => !prev)}
            onReplayUnveiling={() => {
              setActiveZone('overview');
              setPhase('flyin');
            }}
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
