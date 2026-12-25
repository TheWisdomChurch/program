'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  Menu,
  X,
  CalendarPlus,
  MapPin,
  Copy,
  Check,
  ExternalLink,
  Heart,
  Sparkles,
  Box,
  ArrowRight,
  BellRing,
  Flame,
} from 'lucide-react';
import { downloadSessionIcs } from '@/lib/calendar';
import { GiveModal } from '@/components/GiveModal';
import { MinistersRevealModal } from '@/components/modals/MinistersRevealModal';
import { AnnouncementBar } from '@/components/AnnouncementBar';
import { useWpcConfig } from '@/providers/WpcConfigProvider';
import { useToast } from '@/components/ToastProvider';

function useCountdown(targetIso: string) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const target = new Date(targetIso).getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return timeLeft;
}

export default function SimpleLandingPage() {
  const { config } = useWpcConfig();
  const { notify } = useToast();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });
  const countdown = useCountdown(config.startDateIso);

  const [navOpen, setNavOpen] = useState(false);
  const [giveOpen, setGiveOpen] = useState(false);
  const [ministersModalOpen, setMinistersModalOpen] = useState(false);
  const [activeDayId, setActiveDayId] = useState(config.schedule[0].id);
  const [copied, setCopied] = useState(false);

  const activeDay = config.schedule.find((d) => d.id === activeDayId) || config.schedule[0];

  function handleCopyAddress() {
    void navigator.clipboard.writeText(config.venue.address);
    setCopied(true);
    notify('Honour Garden address copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-[#020614] text-white pb-20 md:pb-0">
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-1 origin-left bg-gradient-to-r from-sky-400 via-red-500 to-amber-400 z-50"
      />
      <AnnouncementBar />

      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#020614]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-3">
          <Link href="/simple" className="flex items-center gap-2.5">
            <img
              src={config.logoUrl}
              alt="The Wisdom Church"
              width={30}
              height={30}
              className="h-7 w-7 rounded-full bg-white/10 p-0.5 object-contain"
            />
            <div className="leading-none">
              <span className="block font-display text-sm font-extrabold tracking-wider text-white">
                WPC ’27
              </span>
              <span className="block font-mono-tech text-[9px] font-bold tracking-[0.18em] text-sky-300">
                THE ALMIGHTY GOD
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-xs font-semibold uppercase tracking-wider text-slate-300">
            <a href="#schedule" className="hover:text-white transition">Programme</a>
            <button
              type="button"
              onClick={() => setMinistersModalOpen(true)}
              className="hover:text-white transition cursor-pointer"
            >
              Ministers
            </button>
            <a href="#venue" className="hover:text-white transition">Venue</a>
            <Link href="/dp" className="text-amber-300 hover:text-amber-200 transition">Create DP</Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/10 px-3.5 py-1.5 text-sky-200 hover:bg-sky-500/20 transition"
            >
              <Box className="h-3.5 w-3.5" />
              <span>3D Arena</span>
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-gradient-to-r from-red-600 to-orange-500 px-4 py-2 text-white font-bold hover:brightness-110 transition"
            >
              Register Free
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setNavOpen((v) => !v)}
            aria-label="Toggle navigation"
            className="md:hidden rounded-lg p-2 text-white hover:bg-white/10"
          >
            {navOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {navOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#040d26] px-6 py-4 space-y-3 text-sm font-semibold">
            <a href="#schedule" onClick={() => setNavOpen(false)} className="block text-slate-200">Programme</a>
            <button
              type="button"
              onClick={() => {
                setNavOpen(false);
                setMinistersModalOpen(true);
              }}
              className="block text-slate-200"
            >
              Ministers (Unveiling Soon)
            </button>
            <a href="#venue" onClick={() => setNavOpen(false)} className="block text-slate-200">Venue</a>
            <Link href="/dp" className="block text-amber-300">Create My DP</Link>
            <Link href="/" className="block text-sky-300">Enter 3D Arena</Link>
          </div>
        )}
      </header>

      {/* BAND 1: FOCUSED HERO + INLINE COUNTDOWN */}
      <section className="relative overflow-hidden wpc-cosmic-bg py-14 sm:py-20 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-600/20 px-3.5 py-1 font-mono-tech text-[11px] font-bold uppercase tracking-[0.2em] text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              {config.dateRangeLabel} · HONOUR GARDEN, ALASIA
            </p>

            <p className="mt-5 font-display text-sm sm:text-lg font-extrabold uppercase tracking-[0.22em] text-sky-300">
              WISDOM POWER CONFERENCE ’27
            </p>

            <div className="mt-2.5 flex items-center gap-2.5">
              <span className="inline-block rounded-md bg-red-600 px-2.5 py-0.5 font-mono-tech text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.28em] text-white shadow-lg shadow-red-600/30">
                THEME
              </span>
              <span className="h-px w-16 bg-linear-to-r from-amber-400/80 to-transparent" />
            </div>

            <h1 className="mt-2 font-display text-5xl sm:text-7xl lg:text-[5.25rem] font-black uppercase tracking-tight leading-[0.88] text-transparent bg-clip-text bg-linear-to-b from-white via-amber-100 to-amber-400 drop-shadow-[0_10px_35px_rgba(245,158,11,0.35)]">
              {config.theme}
            </h1>

            <p className="mt-3.5 max-w-lg text-sm sm:text-base text-slate-300 leading-relaxed">
              {config.tagline}
            </p>

            {/* Compact Countdown Row */}
            <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-3 max-w-sm">
              {[
                { label: 'Days', value: countdown.days },
                { label: 'Hrs', value: countdown.hours },
                { label: 'Min', value: countdown.minutes },
                { label: 'Sec', value: countdown.seconds },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/15 bg-white/5 px-2.5 py-2.5 text-center"
                >
                  <span className="block font-mono-tech text-xl sm:text-2xl font-bold text-white">
                    {String(item.value).padStart(2, '0')}
                  </span>
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-sky-300">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-xl hover:brightness-110 transition"
              >
                <span>Register Free</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-xs sm:text-sm font-bold text-white hover:bg-white/15 transition"
              >
                <Box className="h-4 w-4 text-sky-300" />
                <span>3D Arena</span>
              </Link>
              <Link
                href="/dp"
                className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/15 px-5 py-3.5 text-xs sm:text-sm font-bold text-amber-200 hover:bg-amber-500/25 transition"
              >
                <span>Create DP</span>
              </Link>
            </div>
          </div>

          <div className="mx-auto max-w-sm lg:max-w-md w-full">
            <div className="overflow-hidden rounded-3xl border border-white/15 shadow-[0_25px_80px_rgba(37,99,235,0.35)]">
              <img
                src={config.mainFlyerUrl}
                alt="Wisdom Power Conference '27 — The Almighty God"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: 4-DAY PROGRAMME (TIGHT & INTERACTIVE) */}
      <section id="schedule" className="bg-[#06133F] py-14 sm:py-18 px-4 sm:px-6 border-t border-white/10">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.24em] text-amber-400">
                CONFERENCE WEEK AT A GLANCE
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold uppercase mt-1">
                25–28 March 2027
              </h2>
            </div>

            <div className="grid grid-cols-4 sm:flex gap-1.5 sm:gap-2">
              {config.schedule.map((day) => (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => setActiveDayId(day.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                    day.id === activeDay.id
                      ? 'bg-red-600 text-white shadow-lg'
                      : 'bg-white/10 text-slate-200 hover:bg-white/15'
                  }`}
                >
                  {day.shortDay} {day.dateNumber}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid md:grid-cols-2 gap-4">
            {activeDay.sessions.map((session) => (
              <div
                key={session.id}
                className="rounded-2xl border border-white/15 bg-[#040d26]/80 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-red-600/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                      {session.tag}
                    </span>
                    <span className="font-mono-tech text-xs font-bold text-sky-300">
                      {session.timeLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold mt-3">{session.title}</h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {session.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    downloadSessionIcs(session);
                    notify(`${session.title} added to calendar (.ics)`, 'info');
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300 hover:text-amber-200 cursor-pointer"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  <span>Add to Calendar</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 3: MINISTERS ANTICIPATION BANNER */}
      <section className="bg-[#040d26] py-12 px-4 sm:px-6 border-t border-white/10">
        <div className="mx-auto max-w-6xl rounded-3xl bg-gradient-to-br from-[#071a52] via-[#040d26] to-[#58120c] border border-white/15 p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/35 px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-widest text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              MINISTERS UNVEILING SOON
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase mt-3">
              Expect Anointed Vessels for THE ALMIGHTY GOD
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Our guest ministers and worship leaders are being revealed progressively. Join the First-Access Alert list to know the moment they drop.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMinistersModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-orange-500 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg hover:brightness-110 transition cursor-pointer whitespace-nowrap"
          >
            <BellRing className="h-4 w-4" />
            <span>Get First-Access Reveal</span>
          </button>
        </div>
      </section>

      {/* BAND 4: COMPACT VENUE & ACTION CARD */}
      <section id="venue" className="bg-[#09183D] py-14 px-4 sm:px-6 border-t border-white/10">
        <div className="mx-auto max-w-6xl grid md:grid-cols-2 gap-6 items-center">
          <div className="rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-8">
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
              THE VENUE
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase mt-1">
              {config.venue.name}
            </h2>
            <p className="mt-2 text-sm text-slate-200">{config.venue.address}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={config.venue.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Google Maps</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/15 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Address'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-blue-900/60 to-red-950/60 p-6 sm:p-8 text-center sm:text-left">
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-sky-300">
              READY TO ATTEND?
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase mt-1">
              Reserve Your Seat & Share Your DP
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-300">
              Admission is 100% free. Register in 30 seconds to get your QR Pass and “I Will Be Attending” flyer.
            </p>
            <div className="mt-5 flex flex-wrap justify-center sm:justify-start gap-2.5">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-orange-500 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:brightness-110 transition"
              >
                <span>Register Free</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setGiveOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-500/15 px-5 py-3 text-xs font-bold uppercase tracking-wider text-amber-200 hover:bg-amber-500/25 transition cursor-pointer"
              >
                <Heart className="h-3.5 w-3.5" />
                <span>Give</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 5: MARQUEE FOOTER */}
      <footer className="border-t border-white/10 bg-[#020614] pt-10 pb-8">
        <div className="wpc-marquee-wrap overflow-hidden border-y border-white/10 py-4">
          <div className="wpc-marquee-track gap-10">
            {Array.from({ length: 6 }).map((_, idx) => (
              <span
                key={idx}
                className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-white/90 whitespace-nowrap"
              >
                WISDOM POWER CONFERENCE ’27 · <span className="wpc-text-fire">THE ALMIGHTY GOD</span> · 25–28 MARCH 2027 ·
              </span>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2.5">
            <img src={config.logoUrl} alt="The Wisdom Church" width={22} height={22} className="h-5 w-5 rounded-full object-contain" />
            <span>© 2027 The Wisdom Church. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/" className="text-sky-300 hover:text-white">3D Arena</Link>
            <Link href="/register" className="text-white hover:text-amber-300">Register</Link>
            <Link href="/dp" className="text-amber-300 hover:text-white">Create DP</Link>
            <button type="button" onClick={() => setGiveOpen(true)} className="hover:text-white cursor-pointer">Give</button>
          </div>
        </div>
      </footer>

      <GiveModal open={giveOpen} onClose={() => setGiveOpen(false)} />
      <MinistersRevealModal open={ministersModalOpen} onClose={() => setMinistersModalOpen(false)} />

      {/* Sticky Mobile Conversion Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-white/15 bg-[#020614]/95 backdrop-blur-xl px-4 py-3 flex items-center gap-2.5">
        <Link
          href="/register"
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 to-orange-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
        >
          <span>Register Free</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/dp"
          className="rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200"
        >
          Create DP
        </Link>
      </div>
    </div>
  );
}
