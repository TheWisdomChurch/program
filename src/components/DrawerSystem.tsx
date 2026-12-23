'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  CalendarPlus,
  MapPin,
  Copy,
  Check,
  ExternalLink,
  Heart,
  Store,
  Sparkles,
  Flame,
  BellRing,
} from 'lucide-react';
import { WPC27_CONFIG } from '@/config/wpc27';
import { downloadSessionIcs } from '@/lib/calendar';
import { RegistrationForm } from '@/components/RegistrationForm';
import { MinistersRevealModal } from '@/components/modals/MinistersRevealModal';
import { VendorInquiryModal } from '@/components/modals/VendorInquiryModal';
import { useWpcConfig } from '@/providers/WpcConfigProvider';
import { useToast } from '@/components/ToastProvider';
import type { CampZoneId } from '@/types/wpc27';

const DRAWER_ZONES: CampZoneId[] = ['stage', 'board', 'gate', 'stands', 'market', 'roads'];

export function DrawerSystem({
  activeZone,
  onSelectZone,
  onOpenGive,
}: {
  activeZone: CampZoneId;
  onSelectZone: (zone: CampZoneId) => void;
  onOpenGive: () => void;
}) {
  const { config } = useWpcConfig();
  const { notify } = useToast();
  const [selectedDayId, setSelectedDayId] = useState(WPC27_CONFIG.schedule[0].id);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [ministersModalOpen, setMinistersModalOpen] = useState(false);
  const [vendorModalOpen, setVendorModalOpen] = useState(false);

  const isOpen = activeZone !== 'overview';
  const currentIndex = DRAWER_ZONES.indexOf(activeZone);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onSelectZone('overview');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onSelectZone]);

  function goPrev() {
    if (currentIndex <= 0) onSelectZone(DRAWER_ZONES[DRAWER_ZONES.length - 1]);
    else onSelectZone(DRAWER_ZONES[currentIndex - 1]);
  }

  function goNext() {
    if (currentIndex < 0 || currentIndex >= DRAWER_ZONES.length - 1) onSelectZone(DRAWER_ZONES[0]);
    else onSelectZone(DRAWER_ZONES[currentIndex + 1]);
  }

  function copyAddress() {
    void navigator.clipboard.writeText(WPC27_CONFIG.venue.address);
    setCopiedAddress(true);
    notify('Honour Garden address copied to clipboard!', 'success');
    setTimeout(() => setCopiedAddress(false), 2000);
  }

  const activeDay =
    WPC27_CONFIG.schedule.find((d) => d.id === selectedDayId) || WPC27_CONFIG.schedule[0];

  return (
    <>
      <AnimatePresence key="drawer-presence">
        {isOpen && (
        <motion.aside
          key="drawer"
          role="complementary"
          aria-label="Zone details"
          initial={{ y: 48, opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 48, opacity: 0.6 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-0 inset-x-0 h-[82dvh] sm:h-auto sm:inset-x-auto sm:top-20 sm:bottom-20 sm:right-5 z-40 sm:w-[460px] flex flex-col rounded-t-3xl sm:rounded-3xl wpc-glass-strong shadow-2xl border-t sm:border border-white/15 overflow-hidden"
        >
          {/* Mobile bottom-sheet handle */}
          <div className="pt-3 pb-1 flex justify-center sm:hidden" aria-hidden="true">
            <div className="h-1.5 w-12 rounded-full bg-white/25" />
          </div>

          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 sm:px-5 py-3 sm:py-4 shrink-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous place"
                className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next place"
                className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-sky-300 ml-1">
                {WPC27_CONFIG.zones.find((z) => z.id === activeZone)?.label}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelectZone('overview')}
              aria-label="Close panel"
              className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain wpc-scroll p-4 sm:p-5 pb-8 space-y-5">
            {activeZone === 'stage' && (
              <>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
                    THE STAGE · HONOUR GARDEN
                  </p>
                  <h3 className="font-display text-2xl font-black uppercase mt-1">
                    Ministers & Worship
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    {config.ministersRevealed
                      ? 'Anointed voices and psalmists ministering across 4 unforgettable days.'
                      : 'Our official WPC ’27 minister lineup is being unveiled progressively.'}
                  </p>
                </div>

                {!config.ministersRevealed ? (
                  <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-br from-blue-950/80 via-slate-900/80 to-red-950/60 p-5 space-y-3.5">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      <Flame className="h-3.5 w-3.5" />
                      <span>Unveiling Soon</span>
                    </div>
                    <h4 className="font-display text-lg font-extrabold text-white">
                      Build Your Expectation for THE ALMIGHTY GOD
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      We haven&apos;t announced the guest ministers yet—because God is preparing something truly extraordinary for 25–28 March 2027. Join the First-Access Reveal list so you&apos;re notified the moment they drop.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMinistersModalOpen(true)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white hover:brightness-110 transition cursor-pointer"
                    >
                      <BellRing className="h-3.5 w-3.5" />
                      <span>Get First-Access Minister Reveal</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {config.ministers.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-start gap-3.5"
                      >
                        <div
                          className={`h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br ${m.accent} flex items-center justify-center font-display text-sm font-black text-white shadow-lg`}
                        >
                          {m.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-white">{m.name}</h4>
                            {m.isHost && (
                              <span className="rounded-full bg-blue-500/25 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                                HOST
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-semibold text-amber-300 mt-0.5">{m.role}</p>
                          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{m.bio}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={onOpenGive}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/15 px-4 py-3 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition cursor-pointer"
                >
                  <Heart className="h-3.5 w-3.5" />
                  <span>Partner with WPC ’27 — Give →</span>
                </button>
              </>
            )}

            {activeZone === 'board' && (
              <>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
                    CONFERENCE WEEK AT A GLANCE
                  </p>
                  <h3 className="font-display text-2xl font-black uppercase mt-1">
                    25–28 March 2027
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    All times in West Africa Time (WAT). Add any session directly to your calendar.
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {WPC27_CONFIG.schedule.map((day) => {
                    const active = day.id === activeDay.id;
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => setSelectedDayId(day.id)}
                        className={`rounded-xl py-2.5 text-center transition cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-red-600 to-red-700 text-white shadow-lg'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span className="block text-[10px] font-bold uppercase">{day.shortDay}</span>
                        <span className="block font-display text-lg font-black leading-tight">
                          {day.dateNumber}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl bg-blue-950/50 border border-blue-400/20 px-3.5 py-2.5">
                    <p className="text-xs font-bold text-sky-300">{activeDay.fullDateLabel}</p>
                    <p className="text-sm font-bold text-white mt-0.5">{activeDay.headline}</p>
                  </div>

                  {activeDay.sessions.map((session) => (
                    <div
                      key={session.id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-red-600/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-200">
                          {session.tag}
                        </span>
                        <span className="text-xs font-semibold text-amber-300">
                          {session.timeLabel}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white mt-2">{session.title}</h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {session.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => downloadSessionIcs(session)}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        <span>Add to Calendar (.ics)</span>
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeZone === 'gate' && (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
                      FREE ADMISSION · INSTANT QR PASS
                    </p>
                    <h3 className="font-display text-2xl font-extrabold uppercase mt-1">
                      Register for WPC ’27
                    </h3>
                  </div>
                  <Link
                    href="/register"
                    className="shrink-0 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-[11px] font-bold text-sky-200 hover:bg-sky-500/25 transition"
                  >
                    Full View ↗
                  </Link>
                </div>
                <p className="text-xs text-slate-300 -mt-2">
                  Secure your seat at Honour Garden, Alasia and unlock your personalized “I Will Be Attending” DP.
                </p>
                <RegistrationForm compact />
              </>
            )}

            {activeZone === 'stands' && (
              <>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
                    THE ENCOUNTER
                  </p>
                  <h3 className="font-display text-2xl font-black uppercase mt-1">
                    Moments & Pillars
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    10,000+ expected attendees in-person and online — one sound lifting up The Almighty God.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {WPC27_CONFIG.pillars.map((p) => (
                    <div key={p.letter} className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                      <span className="font-display text-2xl font-black wpc-text-fire">
                        {p.letter}
                      </span>
                      <h4 className="text-xs font-bold text-white mt-1">{p.title}</h4>
                      <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                        {p.description}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {WPC27_CONFIG.gallery.map((g) => (
                    <div key={g.id} className="overflow-hidden rounded-xl border border-white/10">
                      <img
                        src={g.imageUrl}
                        alt={g.label}
                        className="h-36 w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeZone === 'market' && (
              <>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
                    EXHIBITION & HOSPITALITY
                  </p>
                  <h3 className="font-display text-2xl font-black uppercase mt-1">
                    Vendors & Food Court
                  </h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    Showcase your brand, food, books, or creative products to thousands of attendees at Honour Garden, Alasia throughout 25–28 March 2027.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Store className="h-4 w-4 text-amber-400" />
                    <span>Vendor Booth Applications</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Dedicated exhibition stalls with power, security, and high foot-traffic zones are available for approved Christian businesses and food vendors.
                  </p>
                  <button
                    type="button"
                    onClick={() => setVendorModalOpen(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Apply for a Vendor Booth</span>
                  </button>
                </div>
              </>
            )}

            {activeZone === 'roads' && (
              <>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
                    THE VENUE
                  </p>
                  <h3 className="font-display text-2xl font-black uppercase mt-1">
                    Honour Garden, Alasia
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">{WPC27_CONFIG.venue.address}</p>
                </div>

                <div className="flex gap-2">
                  <a
                    href={WPC27_CONFIG.venue.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-xs font-bold text-white transition"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Get Directions</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={copyAddress}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
                  >
                    {copiedAddress ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedAddress ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    Access & Arrival Guide
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                    {WPC27_CONFIG.venue.accessRoutes.map((route) => (
                      <li key={route}>{route}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </motion.aside>
      )}
      </AnimatePresence>
      <MinistersRevealModal key="ministers-modal" open={ministersModalOpen} onClose={() => setMinistersModalOpen(false)} />
      <VendorInquiryModal key="vendor-modal" open={vendorModalOpen} onClose={() => setVendorModalOpen(false)} />
    </>
  );
}
