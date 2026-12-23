'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Volume2, ArrowRight } from 'lucide-react';
import { WPC27_CONFIG } from '@/config/wpc27';

export function IntroOverlay({
  phase,
  onEnter,
  onSkipFlyIn,
}: {
  phase: 'splash' | 'flyin' | 'ready';
  onEnter: () => void;
  onSkipFlyIn: () => void;
}) {
  const [captionIndex, setCaptionIndex] = useState(0);

  const captions = [
    'From across Lagos and around the world, we gather at Honour Garden.',
    'Four days of Presence, Outpouring of Power, Word of Wisdom, and Exaltation.',
    'Wisdom Power Conference ’27 — The Almighty God.',
  ];

  useEffect(() => {
    if (phase !== 'flyin') return;
    const t1 = setTimeout(() => setCaptionIndex(1), 2400);
    const t2 = setTimeout(() => setCaptionIndex(2), 4800);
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
          {/* Ambient radial glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/30 blur-[120px]" />
            <div className="absolute -bottom-24 left-1/2 h-80 w-96 -translate-x-1/2 rounded-full bg-orange-600/25 blur-[120px]" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="relative z-10 max-w-2xl"
          >
            <div className="mx-auto mb-6 flex items-center justify-center gap-3">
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

            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[0.95] text-white">
              WISDOM POWER
              <span className="block wpc-text-fire mt-1">CONFERENCE ’27</span>
            </h1>

            <p className="mt-4 text-sm sm:text-base font-bold uppercase tracking-[0.28em] text-sky-300">
              THEME: {WPC27_CONFIG.theme}
            </p>

            <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-lg mx-auto leading-relaxed">
              Step into the interactive 3D Honour Garden Arena with ambient worship sound, explore the 4-day programme, register free, and create your personalized DP.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={onEnter}
                className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-8 py-4 text-sm font-bold uppercase tracking-[0.16em] text-white shadow-[0_0_40px_rgba(249,115,22,0.45)] transition-all hover:scale-105 hover:shadow-[0_0_55px_rgba(249,115,22,0.65)] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>Enter the Experience</span>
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
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 pointer-events-none flex flex-col items-center justify-end pb-20 px-6 text-center"
        >
          <motion.p
            key={captionIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-xl rounded-2xl wpc-glass px-6 py-4 text-base sm:text-lg font-medium text-white shadow-2xl"
          >
            {captions[captionIndex]}
          </motion.p>

          <button
            type="button"
            onClick={onSkipFlyIn}
            className="pointer-events-auto mt-5 rounded-full wpc-glass px-5 py-2 text-xs font-semibold uppercase tracking-widest text-slate-200 hover:bg-white/15 cursor-pointer"
          >
            Skip · Esc
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
