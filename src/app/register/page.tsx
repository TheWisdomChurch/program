'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Sparkles,
  Loader2,
  MapPin,
  Calendar,
  Wifi,
  Building,
  MessageCircle,
  CalendarPlus,
} from 'lucide-react';
import { useWpcConfig } from '@/providers/WpcConfigProvider';
import { useToast } from '@/components/ToastProvider';
import { submitWpcRegistration } from '@/lib/registration';
import { downloadSessionIcs } from '@/lib/calendar';
import type { WpcRegistrationResult } from '@/types/wpc27';

const DAY_CHIPS = [
  { id: 'thu', short: 'THU 25', full: 'Thu 25 Mar (Pre-Conference Prayers)' },
  { id: 'fri', short: 'FRI 26', full: 'Fri 26 Mar (Day 1)' },
  { id: 'sat', short: 'SAT 27', full: 'Sat 27 Mar (Day 2)' },
  { id: 'sun', short: 'SUN 28', full: 'Sun 28 Mar (Day 3 Finale)' },
];

export default function DedicatedRegisterPage() {
  const { config } = useWpcConfig();
  const { notify } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Lagos, Nigeria');
  const [attendanceMode, setAttendanceMode] = useState<'in-person' | 'online'>('in-person');
  const [selectedDays, setSelectedDays] = useState<string[]>(DAY_CHIPS.map((d) => d.full));
  const [prayerRequest, setPrayerRequest] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<WpcRegistrationResult | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [utm, setUtm] = useState<{ source?: string; medium?: string; campaign?: string }>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = new URLSearchParams(window.location.search);
    setUtm({
      source: p.get('utm_source') || undefined,
      medium: p.get('utm_medium') || undefined,
      campaign: p.get('utm_campaign') || undefined,
    });
  }, []);

  function toggleDay(full: string) {
    setSelectedDays((prev) =>
      prev.includes(full) ? prev.filter((d) => d !== full) : [...prev, full]
    );
  }

  function handleNextStep() {
    setError('');
    if (step === 1) {
      if (!fullName.trim() || !email.trim() || !phone.trim()) {
        setError('Please enter your full name, email address, and phone number to continue.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (selectedDays.length === 0) {
        setError('Please select at least one day you plan to attend.');
        return;
      }
      setStep(3);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await submitWpcRegistration({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        location: location.trim(),
        attendanceMode,
        daysAttending: selectedDays,
        prayerRequest: prayerRequest.trim() || undefined,
        utmSource: utm.source,
        utmMedium: utm.medium,
        utmCampaign: utm.campaign,
      });
      setResult(res);
      const qr = await QRCode.toDataURL(
        JSON.stringify({
          event: 'WPC27',
          passCode: res.passCode,
          name: res.fullName,
          email: res.email,
        }),
        { width: 240, margin: 1, color: { dark: '#040d26', light: '#ffffff' } }
      );
      setQrDataUrl(qr);
      notify('Registration confirmed! Your WPC ’27 Digital Pass is ready.', 'fire');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappInviteUrl = `https://wa.me/?text=${encodeURIComponent(
    `I just registered for Wisdom Power Conference '27 — THE ALMIGHTY GOD (25–28 March 2027) at Honour Garden, Alasia! Reserve your free seat here: ${
      typeof window !== 'undefined' ? window.location.origin : 'https://wpc27.wisdomchurchhq.org'
    }/register`
  )}`;

  return (
    <main className="min-h-screen wpc-cosmic-bg text-white pb-16">
      {/* Top Bar */}
      <header className="border-b border-white/10 bg-[#020614]/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-4">
          <Link
            href="/simple"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Conference</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <img
              src={config.logoUrl}
              alt="The Wisdom Church"
              width={28}
              height={28}
              className="h-7 w-7 rounded-full bg-white/10 p-0.5 object-contain"
            />
            <span className="font-display text-xs font-extrabold tracking-widest uppercase">
              WPC ’27 Registration
            </span>
          </div>

          <Link
            href="/"
            className="text-xs font-semibold text-sky-300 hover:text-sky-200 transition"
          >
            3D Arena →
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 sm:pt-14 grid lg:grid-cols-[0.95fr_1.05fr] gap-10 items-start">
        {/* LEFT COLUMN: Sticky Live Digital Pass Preview */}
        <div className="lg:sticky lg:top-24 space-y-5">
          <div>
            <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.24em] text-amber-400">
              LIVE DIGITAL PASS PREVIEW
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase mt-1 leading-[0.98]">
              Claim Your <span className="wpc-text-fire">Free Seat</span>
            </h1>
            <p className="mt-2.5 text-sm text-slate-300 max-w-md">
              Complete your 30-second registration to unlock your scannable Honour Garden QR Pass and personalized “I Will Be Attending” DP.
            </p>
          </div>

          {/* Live Pass Card */}
          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-[#071a52] via-[#050f30] to-[#45130a] p-6 sm:p-7 shadow-[0_25px_70px_rgba(37,99,235,0.3)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={config.logoUrl}
                  alt="The Wisdom Church"
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-full bg-white/10 p-0.5 object-contain"
                />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">
                    {config.churchName}
                  </p>
                  <p className="font-display text-sm font-extrabold uppercase text-white">
                    WISDOM POWER CONFERENCE ’27
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                  result
                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                }`}
              >
                {result ? 'CONFIRMED' : 'PREVIEW'}
              </span>
            </div>

            <div className="mt-6 border-y border-white/10 py-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-400">
                  ATTENDEE
                </p>
                <p className="font-display text-xl sm:text-2xl font-extrabold text-white truncate mt-0.5">
                  {fullName.trim() || 'Your Name Here'}
                </p>
                <p className="text-xs text-sky-300 mt-1 truncate">
                  {attendanceMode === 'in-person'
                    ? 'In-Person · Honour Garden, Alasia'
                    : 'Online Global Live Stream'}
                </p>
              </div>

              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="WPC '27 QR Pass"
                  width={84}
                  height={84}
                  className="h-20 w-20 rounded-xl bg-white p-1 shrink-0"
                />
              ) : (
                <div className="h-20 w-20 shrink-0 rounded-xl border border-dashed border-white/25 bg-white/5 flex items-center justify-center text-center p-2">
                  <span className="font-mono-tech text-[9px] text-slate-400 uppercase leading-tight">
                    QR PASS READY ON SUBMIT
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {DAY_CHIPS.map((chip) => {
                const active = selectedDays.includes(chip.full);
                return (
                  <span
                    key={chip.id}
                    className={`rounded-md px-2.5 py-1 font-mono-tech text-[10px] font-bold ${
                      active
                        ? 'bg-red-600/80 text-white'
                        : 'bg-white/5 text-slate-500 line-through'
                    }`}
                  >
                    {chip.short}
                  </span>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between font-mono-tech text-[10px] text-slate-400">
              <span>{result ? result.passCode : 'WPC27-PASS-PENDING'}</span>
              <span>{config.coordinates}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              25–28 March 2027
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-sky-400" />
              Honour Garden, Alasia, Lekki–Epe
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: 3-Step Guided Registration Wizard */}
        <div className="rounded-3xl wpc-glass-strong p-6 sm:p-9 border border-white/15 shadow-2xl">
          {result ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>You&apos;re Registered for WPC ’27!</span>
              </div>

              <div>
                <h2 className="font-display text-3xl font-extrabold text-white">
                  See you at Honour Garden, {result.fullName.split(' ')[0]}!
                </h2>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  {result.message} Your pass code is{' '}
                  <strong className="font-mono-tech text-amber-300">{result.passCode}</strong>.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download={`WPC27-Pass-${result.passCode}.png`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-slate-950 px-4 py-3.5 text-xs font-bold uppercase tracking-wider hover:bg-slate-100 transition"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download QR Pass</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    downloadSessionIcs(config.schedule[0].sessions[0]);
                    notify('WPC ’27 calendar reminder downloaded!', 'info');
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/15 transition cursor-pointer"
                >
                  <CalendarPlus className="h-4 w-4 text-sky-300" />
                  <span>Add to Calendar</span>
                </button>
              </div>

              <Link
                href={`/dp?name=${encodeURIComponent(result.fullName)}`}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-6 py-4 text-sm font-bold uppercase tracking-wider text-white shadow-xl hover:brightness-110 transition"
              >
                <Sparkles className="h-4 w-4" />
                <span>Create My “I Will Be Attending” DP</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href={whatsappInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-5 py-3 text-xs font-bold uppercase tracking-wider text-emerald-200 hover:bg-emerald-500/25 transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Invite Friends on WhatsApp</span>
              </a>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Step Indicator */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                {[
                  { num: 1, label: 'Your Details' },
                  { num: 2, label: 'Sessions' },
                  { num: 3, label: 'Confirm' },
                ].map((s) => (
                  <div key={s.num} className="flex items-center gap-2">
                    <span
                      className={`h-7 w-7 rounded-full flex items-center justify-center font-mono-tech text-xs font-bold ${
                        step >= s.num
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                          : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {s.num}
                    </span>
                    <span
                      className={`text-xs font-semibold hidden sm:inline ${
                        step >= s.num ? 'text-white' : 'text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>

              {error && (
                <div className="mb-4 rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-xs text-red-200">
                  {error}
                </div>
              )}

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div>
                      <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-200 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        required
                        placeholder="e.g. Samuel Adeyemi"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-200 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-200 mb-1.5">
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="reg-phone"
                          type="tel"
                          required
                          placeholder="+234 800 000 0000"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="reg-loc" className="block text-xs font-semibold text-slate-200 mb-1.5">
                          City / Location
                        </label>
                        <input
                          id="reg-loc"
                          type="text"
                          placeholder="Lagos, Nigeria"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div>
                      <span className="block text-xs font-semibold text-slate-200 mb-2">
                        How will you be joining WPC ’27?
                      </span>
                      <div className="grid sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setAttendanceMode('in-person')}
                          className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                            attendanceMode === 'in-person'
                              ? 'border-sky-400 bg-blue-600/30 text-white'
                              : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <Building className="h-5 w-5 text-amber-400 mb-2" />
                          <p className="text-sm font-bold">In-Person</p>
                          <p className="text-xs text-slate-300 mt-0.5">Honour Garden, Alasia</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setAttendanceMode('online')}
                          className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                            attendanceMode === 'online'
                              ? 'border-sky-400 bg-blue-600/30 text-white'
                              : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <Wifi className="h-5 w-5 text-sky-400 mb-2" />
                          <p className="text-sm font-bold">Online Stream</p>
                          <p className="text-xs text-slate-300 mt-0.5">Watch live from anywhere</p>
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-slate-200 mb-2">
                        Select the conference days you plan to attend
                      </span>
                      <div className="space-y-2">
                        {DAY_CHIPS.map((chip) => {
                          const active = selectedDays.includes(chip.full);
                          return (
                            <button
                              key={chip.id}
                              type="button"
                              onClick={() => toggleDay(chip.full)}
                              className={`w-full flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-semibold transition cursor-pointer ${
                                active
                                  ? 'border-amber-400/60 bg-amber-500/20 text-white'
                                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <span>{chip.full}</span>
                              <span className="font-mono-tech text-[10px] uppercase">
                                {active ? 'SELECTED ✓' : 'ADD +'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div>
                      <label htmlFor="reg-prayer" className="block text-xs font-semibold text-slate-200 mb-1.5">
                        Your Expectation / Prayer Request (Optional)
                      </label>
                      <textarea
                        id="reg-prayer"
                        rows={3}
                        placeholder="Share what you are trusting The Almighty God to do in your life at WPC '27..."
                        value={prayerRequest}
                        onChange={(e) => setPrayerRequest(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                      />
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs space-y-1.5 text-slate-300">
                      <p className="font-bold text-white uppercase tracking-wider text-[11px]">
                        Registration Summary
                      </p>
                      <p><strong>Name:</strong> {fullName}</p>
                      <p><strong>Email:</strong> {email}</p>
                      <p><strong>Attendance:</strong> {attendanceMode === 'in-person' ? 'In-Person (Honour Garden)' : 'Online Live Stream'}</p>
                      <p><strong>Days:</strong> {selectedDays.length} of 4 days selected</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Wizard Footer Actions */}
              <div className="mt-7 flex items-center justify-between gap-3 pt-4 border-t border-white/10">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400">Free admission · Instant QR Pass</span>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer"
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-xl hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Generating Pass...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        <span>Complete Free Registration</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
