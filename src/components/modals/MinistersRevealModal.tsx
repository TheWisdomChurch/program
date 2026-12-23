'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, BellRing, CheckCircle2, ArrowRight, Flame } from 'lucide-react';
import { WpcModal } from '@/components/modals/WpcModal';
import { useWpcConfig } from '@/providers/WpcConfigProvider';
import { useToast } from '@/components/ToastProvider';

export function MinistersRevealModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { config } = useWpcConfig();
  const { notify } = useToast();
  const [alertEmail, setAlertEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  async function handleAlertSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'minister-reveal-alert',
          email: alertEmail.trim(),
        }),
      });
    } catch {
      // Graceful UI confirmation
    }
    setSubscribed(true);
    notify('You are on the First-Access Minister Reveal list!', 'fire');
  }

  return (
    <WpcModal open={open} onClose={onClose} titleId="ministers-reveal-title" maxWidth="max-w-xl">
      <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
        <Flame className="h-3.5 w-3.5" />
        <span>LINEUP UNVEILING SOON</span>
      </div>

      <h2
        id="ministers-reveal-title"
        className="font-display text-2xl sm:text-3xl font-extrabold uppercase mt-3 leading-tight"
      >
        Expect the Unexpected at <span className="wpc-text-fire">WPC ’27</span>
      </h2>

      {!config.ministersRevealed ? (
        <>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed">
            We have not publicly announced our guest ministers yet—and that is intentional. As we prepare for <strong className="text-white">THE ALMIGHTY GOD</strong> (25–28 March 2027 at Honour Garden, Alasia), God is assembling anointed teachers, prophetic voices, and psalmists for a historic 4-day outpouring.
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {[
              { num: '01', label: 'Apostolic Word', sub: 'Unveiling Soon' },
              { num: '02', label: 'Prophetic Voice', sub: 'Unveiling Soon' },
              { num: '03', label: 'Anointed Psalmist', sub: 'Unveiling Soon' },
            ].map((slot) => (
              <div
                key={slot.num}
                className="relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-blue-950/70 to-black/60 px-3 py-4 text-center"
              >
                <span className="font-mono-tech text-[10px] font-bold text-amber-400/90">
                  VESSEL {slot.num}
                </span>
                <div className="mx-auto my-2 h-10 w-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-sky-300" />
                </div>
                <span className="block text-[11px] font-bold text-white leading-tight">
                  {slot.label}
                </span>
                <span className="block text-[9px] uppercase tracking-wider text-slate-400 mt-0.5">
                  {slot.sub}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
              <BellRing className="h-4 w-4" />
              <span>Be the First to Know When Ministers Are Unveiled</span>
            </div>

            {subscribed ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-4 py-3 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>You&apos;re in! We will notify <strong>{alertEmail}</strong> the moment the official WPC ’27 lineup drops.</span>
              </div>
            ) : (
              <form onSubmit={handleAlertSubmit} className="mt-3 flex flex-col sm:flex-row gap-2.5">
                <input
                  type="email"
                  required
                  placeholder="Enter your email for reveal alerts..."
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  className="flex-1 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer whitespace-nowrap"
                >
                  Notify Me First
                </button>
              </form>
            )}
          </div>

          <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/10">
            <p className="text-xs text-slate-400">
              Registered attendees automatically receive early reveal emails.
            </p>
            <Link
              href="/register"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 to-orange-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:brightness-110 transition whitespace-nowrap"
            >
              <span>Register Free Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </>
      ) : (
        <div className="mt-5 space-y-3">
          {config.ministers.map((m) => (
            <div key={m.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-start gap-3">
              <div className={`h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br ${m.accent} flex items-center justify-center font-display text-sm font-black text-white`}>
                {m.initials}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{m.name}</h3>
                <p className="text-xs text-amber-300">{m.role}</p>
                <p className="text-xs text-slate-300 mt-1">{m.bio}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </WpcModal>
  );
}
