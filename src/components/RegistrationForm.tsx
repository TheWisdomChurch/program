'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { CheckCircle2, Sparkles, Loader2, Download, Share2 } from 'lucide-react';
import { submitWpcRegistration } from '@/lib/registration';
import type { WpcRegistrationResult } from '@/types/wpc27';

const DAY_OPTIONS = [
  'Thu 25 Mar (Pre-Conference Prayers)',
  'Fri 26 Mar (Day 1)',
  'Sat 27 Mar (Day 2)',
  'Sun 28 Mar (Day 3 Finale)',
];

export function RegistrationForm({ compact = false }: { compact?: boolean }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Lagos, Nigeria');
  const [attendanceMode, setAttendanceMode] = useState<'in-person' | 'online'>('in-person');
  const [daysAttending, setDaysAttending] = useState<string[]>(DAY_OPTIONS);
  const [prayerRequest, setPrayerRequest] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<WpcRegistrationResult | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [utm, setUtm] = useState<{ source?: string; medium?: string; campaign?: string }>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    setUtm({
      source: params.get('utm_source') || undefined,
      medium: params.get('utm_medium') || undefined,
      campaign: params.get('utm_campaign') || undefined,
    });
  }, []);

  function toggleDay(day: string) {
    setDaysAttending((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError('Please enter your full name, email address, and phone number.');
      return;
    }
    if (daysAttending.length === 0) {
      setError('Please select at least one conference day.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitWpcRegistration({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        location: location.trim(),
        attendanceMode,
        daysAttending,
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
        { width: 220, margin: 1, color: { dark: '#040d26', light: '#ffffff' } }
      );
      setQrDataUrl(qr);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/30 p-5 text-white">
        <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
          <CheckCircle2 className="h-4 w-4" />
          <span>Registration Confirmed</span>
        </div>
        <h3 className="font-display text-xl font-black mt-2">
          See you at Honour Garden, {result.fullName.split(' ')[0]}!
        </h3>
        <p className="text-xs text-slate-300 mt-1">{result.message}</p>

        <div className="mt-4 flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-white/95 p-4 text-slate-900">
          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt="WPC '27 QR Attendance Pass"
              width={112}
              height={112}
              className="h-28 w-28 rounded-lg border border-slate-200 shrink-0"
            />
          )}
          <div className="text-center sm:text-left">
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-700">
              WPC ’27 ATTENDANCE PASS
            </p>
            <p className="font-display text-lg font-black text-slate-900 mt-0.5">
              {result.passCode}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              {result.fullName} · {result.attendanceMode === 'in-person' ? 'In-Person (Honour Garden)' : 'Online Stream'}
            </p>
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`WPC27-Pass-${result.passCode}.png`}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
              >
                <Download className="h-3.5 w-3.5" />
                Save QR Pass
              </a>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <Link
            href={`/dp?name=${encodeURIComponent(result.fullName)}`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg hover:brightness-110 transition"
          >
            <Sparkles className="h-4 w-4" />
            <span>Create My “I Will Be Attending” DP</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              if (navigator.share) {
                void navigator.share({
                  title: "Wisdom Power Conference '27 — The Almighty God",
                  text: "I just registered for Wisdom Power Conference '27 (25–28 March 2027) at Honour Garden, Alasia! Join me:",
                  url: window.location.origin,
                });
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Invite</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-400/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className={compact ? 'space-y-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-3.5'}>
        <div>
          <label htmlFor="wpc-full-name" className="block text-xs font-semibold text-slate-200 mb-1">
            Full Name *
          </label>
          <input
            id="wpc-full-name"
            type="text"
            required
            placeholder="e.g. Samuel Adeyemi"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="wpc-email" className="block text-xs font-semibold text-slate-200 mb-1">
            Email Address *
          </label>
          <input
            id="wpc-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="wpc-phone" className="block text-xs font-semibold text-slate-200 mb-1">
            Phone / WhatsApp *
          </label>
          <input
            id="wpc-phone"
            type="tel"
            required
            placeholder="+234 800 000 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="wpc-location" className="block text-xs font-semibold text-slate-200 mb-1">
            City / Location
          </label>
          <input
            id="wpc-location"
            type="text"
            placeholder="Lagos, Nigeria"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold text-slate-200 mb-1.5">How will you attend?</span>
        <div className="grid grid-cols-2 gap-2">
          {(['in-person', 'online'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAttendanceMode(mode)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                attendanceMode === mode
                  ? 'border-sky-400 bg-blue-600/40 text-white'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {mode === 'in-person' ? 'In-Person (Honour Garden)' : 'Online Live Stream'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold text-slate-200 mb-1.5">Sessions you plan to attend</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {DAY_OPTIONS.map((day) => {
            const active = daysAttending.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition cursor-pointer ${
                  active
                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                {active ? '✓ ' : '+ '}
                {day}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="wpc-prayer" className="block text-xs font-semibold text-slate-200 mb-1">
          Expectation / Prayer Request (Optional)
        </label>
        <textarea
          id="wpc-prayer"
          rows={2}
          placeholder="Share what you are believing The Almighty God for..."
          value={prayerRequest}
          onChange={(e) => setPrayerRequest(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-xl hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Securing Your Seat...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Complete Free Registration</span>
          </>
        )}
      </button>
    </form>
  );
}
