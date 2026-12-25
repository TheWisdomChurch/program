'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Volume2, VolumeX, Music2, Sparkles, Compass, Video, RotateCcw } from 'lucide-react';
import { WPC27_CONFIG } from '@/config/wpc27';
import type { CampTrack, CampZoneId } from '@/types/wpc27';

export function HudChrome({
  activeZone,
  onSelectZone,
  onOpenGive,
  isMuted,
  onToggleMute,
  currentTrack,
  onNextTrack,
  cinemaTour,
  onToggleCinemaTour,
  onReplayUnveiling,
}: {
  activeZone: CampZoneId;
  onSelectZone: (zone: CampZoneId) => void;
  onOpenGive: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  currentTrack: CampTrack;
  onNextTrack: () => void;
  cinemaTour: boolean;
  onToggleCinemaTour: () => void;
  onReplayUnveiling: () => void;
}) {
  return (
    <>
      {/* Top Navigation Bar */}
      <header className="fixed top-0 inset-x-0 z-30 flex items-center justify-between px-4 sm:px-6 py-4 pointer-events-none">
        <button
          type="button"
          onClick={() => onSelectZone('overview')}
          className="pointer-events-auto flex items-center gap-2.5 rounded-full wpc-glass px-3.5 py-2 text-left transition hover:border-blue-400/50 cursor-pointer"
        >
          <img
            src={WPC27_CONFIG.logoUrl}
            alt="The Wisdom Church"
            width={28}
            height={28}
            className="h-7 w-7 rounded-full object-contain bg-white/10 p-0.5"
          />
          <div className="leading-none">
            <span className="block font-display text-xs font-extrabold tracking-[0.14em] text-white">
              WPC ’27
            </span>
            <span className="block text-[10px] text-sky-300 font-medium mt-0.5">
              THE ALMIGHTY GOD
            </span>
          </div>
        </button>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenGive}
            className="inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-lg hover:brightness-110 transition cursor-pointer"
          >
            <Heart className="h-3.5 w-3.5" />
            <span>Give</span>
          </button>

          <button
            type="button"
            onClick={onToggleCinemaTour}
            title={cinemaTour ? 'Pause automated Cinema Tour' : 'Start automated Cinema Tour'}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              cinemaTour && activeZone === 'overview'
                ? 'bg-sky-500/20 border border-sky-400/60 text-sky-200 shadow-lg shadow-sky-500/20'
                : 'wpc-glass text-slate-300 hover:text-white hover:border-blue-400/40'
            }`}
          >
            <Video className={`h-3.5 w-3.5 ${cinemaTour && activeZone === 'overview' ? 'text-sky-300 animate-pulse' : 'text-slate-400'}`} />
            <span>{cinemaTour && activeZone === 'overview' ? 'Cinema On' : 'Cinema'}</span>
          </button>

          <button
            type="button"
            onClick={onNextTrack}
            title="Switch ambient worship track"
            className="hidden md:inline-flex items-center gap-2.5 rounded-full wpc-glass px-3.5 py-2 text-xs text-slate-200 hover:border-blue-400/40 transition cursor-pointer"
          >
            <Music2 className="h-3.5 w-3.5 text-amber-400" />
            <span className="max-w-44 truncate font-medium">{currentTrack.title}</span>
            {!isMuted && (
              <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
                <span className="w-0.5 h-full bg-amber-400 rounded-full wpc-eq-bar" style={{ animationDelay: '0ms' }} />
                <span className="w-0.5 h-full bg-sky-400 rounded-full wpc-eq-bar" style={{ animationDelay: '220ms' }} />
                <span className="w-0.5 h-full bg-red-400 rounded-full wpc-eq-bar" style={{ animationDelay: '440ms' }} />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute ambient worship sound' : 'Mute ambient worship sound'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full wpc-glass text-white hover:border-blue-400/50 transition cursor-pointer"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-amber-300" />}
          </button>
        </div>
      </header>

      {/* Hero Corner Overlay (visible in overview) */}
      {activeZone === 'overview' && (
        <div className="fixed top-20 left-4 sm:left-6 z-20 max-w-sm rounded-2xl wpc-glass p-4 sm:p-5 shadow-2xl pointer-events-auto">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-sky-300">
              WISDOM POWER CONFERENCE ’27
            </p>
            <span className="rounded bg-red-600/90 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.2em] text-white">
              THEME
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-black uppercase tracking-tight text-transparent bg-clip-text bg-linear-to-b from-white via-amber-100 to-amber-400 mt-1.5 leading-[0.94] drop-shadow-[0_6px_24px_rgba(245,158,11,0.35)]">
            {WPC27_CONFIG.theme}
          </h2>
          <p className="mt-2 text-xs text-slate-300">
            {WPC27_CONFIG.dateRangeLabel} · {WPC27_CONFIG.venue.shortLocation}
          </p>
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectZone('gate')}
              className="inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-blue-600 to-indigo-600 hover:brightness-110 px-4 py-1.5 text-xs font-bold text-white shadow-lg transition cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Register Free
            </button>
            <Link
              href="/dp"
              className="rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition"
            >
              Create My DP
            </Link>
            <button
              type="button"
              onClick={onReplayUnveiling}
              title="Replay Theme Unveiling"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-white/15 transition cursor-pointer"
            >
              <RotateCcw className="h-3 w-3 text-sky-300" />
              <span>Unveil</span>
            </button>
          </div>
          {!cinemaTour && (
            <p className="mt-2.5 text-[10px] text-sky-300/80 font-medium">
              Interactive 3D Orbit active — drag to rotate, scroll to zoom
            </p>
          )}
        </div>
      )}

      {/* Bottom-Left Simple View Switcher (desktop bottom-left, hidden on small mobile where it sits cleanly in top bar) */}
      <div className="hidden sm:block fixed bottom-5 left-6 z-30">
        <Link
          href="/simple"
          className="inline-flex items-center gap-2 rounded-full wpc-glass px-3.5 py-2 text-xs font-semibold text-slate-200 hover:text-white hover:border-blue-400/50 transition"
        >
          <Compass className="h-3.5 w-3.5 text-sky-400" />
          <span>Simple view</span>
        </Link>
      </div>

      {/* Bottom-Center Floating Dock */}
      <nav
        aria-label="Places in Honour Garden Arena"
        className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[94vw] overflow-x-auto rounded-full wpc-glass-strong p-1.5 shadow-2xl"
      >
        <div className="flex items-center gap-1">
          {WPC27_CONFIG.zones.map((zone) => {
            const active = activeZone === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => onSelectZone(zone.id)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
