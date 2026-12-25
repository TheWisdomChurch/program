'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Volume2, ArrowRight, Music2 } from 'lucide-react';
import { WPC27_CONFIG } from '@/config/wpc27';
import type { CampTrack } from '@/types/wpc27';

export function IntroOverlay({
  phase,
  onEnter,
  onSkipFlyIn,
  currentTrack,
}: {
  phase: 'splash' | 'flyin' | 'ready';
  onEnter: () => void;
  onSkipFlyIn: () => void;
  currentTrack?: CampTrack;
}) {
  const [unveilStep, setUnveilStep] = useState(0);

  useEffect(() => {
    if (phase !== 'flyin') {
      setUnveilStep(0);
      return;
    }
    const t1 = setTimeout(() => setUnveilStep(1), 2400);
    const t2 = setTimeout(() => setUnveilStep(2), 4900);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkipFlyIn();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('keydown', onKey);
    };
  }, [phase, onSkipFlyIn]);

  return (
    <AnimatePresence>
      {phase === 'splash' && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7 } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center wpc-cosmic-bg px-6 text-center"
        >
          {/* Ambient radial glow + subtle architectural halo rings */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center">
            <div className="absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/30 blur-[120px]" />
            <div className="absolute -bottom-24 left-1/2 h-80 w-96 -translate-x-1/2 rounded-full bg-orange-600/25 blur-[120px]" />
            <div className="h-130 w-130 sm:h-170 sm:w-170 rounded-full border border-white/6 animate-[spin_60s_linear_infinite]" />
            <div className="absolute h-95 w-95 sm:h-125 sm:w-125 rounded-full border border-amber-400/9 animate-[spin_45s_linear_infinite_reverse]" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="relative z-10 w-full max-w-5xl px-2"
          >
            <div className="mx-auto mb-5 flex items-center justify-center gap-3">
              <img
                src={WPC27_CONFIG.logoUrl}
                alt="The Wisdom Church Logo"
                width={44}
                height={44}
                className="h-11 w-11 rounded-full bg-white/10 p-1 object-contain ring-1 ring-white/20"
              />
              <span className="text-xs font-bold uppercase tracking-[0.26em] text-blue-200">
                {WPC27_CONFIG.churchName}
              </span>
            </div>

            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              {WPC27_CONFIG.dateRangeLabel} · HONOUR GARDEN, ALASIA
            </p>

            <p className="font-display text-sm sm:text-base md:text-lg font-extrabold uppercase tracking-[0.26em] text-sky-300">
              WISDOM POWER CONFERENCE ’27
            </p>

            <div className="mt-4 flex items-center justify-center gap-3">
              <span className="h-px w-12 sm:w-20 bg-linear-to-r from-transparent to-amber-400/70" />
              <span className="inline-block rounded-md bg-red-600 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.32em] text-white shadow-lg shadow-red-600/35">
                THEME
              </span>
              <span className="h-px w-12 sm:w-20 bg-linear-to-l from-transparent to-amber-400/70" />
            </div>

            <h1 className="mt-4 px-4 font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[0.94] text-transparent bg-clip-text bg-linear-to-b from-white via-amber-100 to-amber-400 drop-shadow-[0_12px_45px_rgba(245,158,11,0.45)]">
              <span className="block">THE</span>
              <span className="block">ALMIGHTY</span>
              <span className="block">GOD</span>
            </h1>

            <p className="mt-5 text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Step into the interactive 3D Honour Garden Arena with live audio-reactive worship visuals, explore the 4-day programme, register free, and create your personalized DP.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300">
              <span className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1">4 Days of Power</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1">10,000+ Attendees</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-amber-300">Free Admission</span>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={onEnter}
                className="group inline-flex items-center gap-3 rounded-full bg-linear-to-r from-red-600 via-orange-500 to-amber-500 px-8 py-4 text-sm font-bold uppercase tracking-[0.16em] text-white shadow-[0_0_40px_rgba(249,115,22,0.45)] transition-all hover:scale-105 hover:shadow-[0_0_55px_rgba(249,115,22,0.65)] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>Unveil the Experience</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href="/simple"
                className="rounded-full border border-white/20 bg-white/5 px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 hover:bg-white/10 transition-colors"
              >
                Open Simple View
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}

      {phase === 'flyin' && (
        <motion.div
          key="flyin"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7 } }}
          className="fixed inset-0 z-40 pointer-events-none flex flex-col items-center justify-between"
        >
          {/* Top Cinema Letterbox Bar */}
          <motion.div
            initial={{ y: -64 }}
            animate={{ y: 0 }}
            exit={{ y: -64 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="w-full h-10 sm:h-14 bg-black/95 border-b border-white/10 flex items-center justify-between px-6"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-slate-400">
              {WPC27_CONFIG.churchName}
            </span>
            {currentTrack && (
              <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300/90">
                <Music2 className="h-3 w-3" />
                {currentTrack.title}
              </span>
            )}
          </motion.div>

          {/* Center Monumental Theme Unveiling Stage */}
          <div className="relative flex-1 w-full flex items-center justify-center px-6 text-center">
            <AnimatePresence mode="wait">
              {unveilStep === 0 && (
                <motion.div
                  key="step-0"
                  initial={{ opacity: 0, scale: 0.92, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.06, filter: 'blur(8px)' }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                  className="max-w-2xl"
                >
                  <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.38em] text-sky-300 drop-shadow-[0_0_24px_rgba(56,189,248,0.65)]">
                    THE WISDOM CHURCH PRESENTS
                  </p>
                  <div className="mx-auto mt-4 h-px w-36 bg-linear-to-r from-transparent via-amber-400 to-transparent" />
                  <p className="mt-4 text-sm sm:text-base font-medium tracking-[0.2em] uppercase text-slate-200/90">
                    HONOUR GARDEN · ALASIA, LAGOS
                  </p>
                </motion.div>
              )}

              {unveilStep === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, scale: 0.88, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.08, filter: 'blur(10px)' }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="max-w-3xl"
                >
                  <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.34em] text-amber-300 mb-3">
                    FOUR DAYS OF RAW POWER &amp; PROPHETIC CLARITY
                  </p>
                  <h2 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-white drop-shadow-[0_10px_45px_rgba(0,0,0,0.9)]">
                    WISDOM POWER <span className="wpc-text-fire">’27</span>
                  </h2>
                </motion.div>
              )}

              {unveilStep === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, scale: 0.82 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="relative max-w-4xl"
                >
                  {/* Golden-Crimson Unveiling Flare */}
                  <div className="pointer-events-none absolute -inset-12 rounded-full bg-linear-to-r from-blue-600/30 via-amber-500/30 to-red-600/30 blur-3xl" />

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.6 }}
                    className="relative inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-black/50 backdrop-blur-md px-5 py-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.34em] text-amber-300 shadow-2xl"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    CONFERENCE THEME UNVEILED
                  </motion.div>

                  <motion.h2
                    initial={{ opacity: 0, letterSpacing: '0.18em' }}
                    animate={{ opacity: 1, letterSpacing: '0.02em' }}
                    transition={{ delay: 0.25, duration: 0.9, ease: 'easeOut' }}
                    className="relative mt-5 px-4 font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase leading-[0.94] text-transparent bg-clip-text bg-linear-to-b from-white via-amber-100 to-amber-400 drop-shadow-[0_12px_50px_rgba(245,158,11,0.5)]"
                  >
                    <span className="block">THE</span>
                    <span className="block">ALMIGHTY</span>
                    <span className="block">GOD</span>
                  </motion.h2>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.6 }}
                    className="relative mt-5 text-xs sm:text-sm font-bold uppercase tracking-[0.28em] text-sky-200"
                  >
                    {WPC27_CONFIG.dateRangeLabel} · HONOUR GARDEN, ALASIA
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Cinema Letterbox Bar */}
          <motion.div
            initial={{ y: 64 }}
            animate={{ y: 0 }}
            exit={{ y: 64 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="w-full h-12 sm:h-14 bg-black/95 border-t border-white/10 flex items-center justify-between px-6"
          >
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    unveilStep === dot ? 'w-7 bg-amber-400' : 'w-1.5 bg-white/25'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={onSkipFlyIn}
              className="pointer-events-auto rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-200 hover:bg-white/20 transition cursor-pointer"
            >
              Skip · Esc
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
