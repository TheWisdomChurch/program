'use client';

import React, { useState } from 'react';
import {
  Heart,
  Building2,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Radio,
  Users,
} from 'lucide-react';
import { WPC27_CONFIG } from '@/config/wpc27';
import { WpcModal } from '@/components/modals/WpcModal';
import { useToast } from '@/components/ToastProvider';

type Currency = 'NGN' | 'USD' | 'GBP';
type GiveTab = 'seed' | 'tiers' | 'sponsor';

const CURRENCY_META: Record<Currency, { symbol: string; presets: number[] }> = {
  NGN: { symbol: '₦', presets: [10000, 25000, 50000, 100000, 250000] },
  USD: { symbol: '$', presets: [25, 50, 100, 250, 500] },
  GBP: { symbol: '£', presets: [20, 50, 100, 200, 500] },
};

const IMPACT_TIERS = [
  {
    id: 'altar',
    title: 'Altar Partner',
    amountNgn: 25000,
    icon: Heart,
    accent: 'from-red-600/30 to-orange-600/20 border-red-400/30',
    description: 'Supports worship production, prayer altar logistics, and free attendee welcome packs.',
  },
  {
    id: 'broadcast',
    title: 'Global Broadcast Partner',
    amountNgn: 100000,
    icon: Radio,
    accent: 'from-blue-600/30 to-cyan-600/20 border-sky-400/30',
    description: 'Powers HD global livestreaming so thousands worldwide can experience WPC ’27 live.',
  },
  {
    id: 'kingdom',
    title: 'Kingdom Builder',
    amountNgn: 250000,
    icon: Users,
    accent: 'from-amber-500/30 to-red-600/20 border-amber-400/35',
    description: 'Underwrites Honour Garden hospitality, welfare, and free transportation shuttles.',
  },
];

export function GiveModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { notify } = useToast();
  const [tab, setTab] = useState<GiveTab>('seed');
  const [currency, setCurrency] = useState<Currency>('NGN');
  const [amount, setAmount] = useState<number>(25000);
  const [customAmount, setCustomAmount] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [pledgeSubmitted, setPledgeSubmitted] = useState(false);

  const hasLiveGivingUrl = Boolean(WPC27_CONFIG.giving.onlineGivingUrl);
  const meta = CURRENCY_META[currency];
  const effectiveAmount = customAmount ? Number(customAmount) || amount : amount;

  function handleCurrencyChange(next: Currency) {
    setCurrency(next);
    setAmount(CURRENCY_META[next].presets[1]);
    setCustomAmount('');
  }

  async function handlePledgeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (partnerEmail.trim()) {
      try {
        await fetch('/api/alerts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'minister-reveal-alert',
            email: partnerEmail.trim(),
            name: `WPC27 Partner (${currency} ${effectiveAmount.toLocaleString()})`,
            category: 'giving-pledge',
          }),
        });
      } catch {
        // Non-blocking
      }
    }
    setPledgeSubmitted(true);
    notify(`Thank you! Your ${meta.symbol}${effectiveAmount.toLocaleString()} partnership pledge is logged.`, 'fire');
  }

  return (
    <WpcModal open={open} onClose={onClose} titleId="give-modal-title" maxWidth="max-w-xl">
      <div className="pr-8">
        <p className="font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
          KINGDOM PARTNERSHIP · WPC ’27
        </p>
        <h2 id="give-modal-title" className="font-display text-2xl sm:text-3xl font-extrabold uppercase mt-1">
          Give & <span className="wpc-text-fire">Partner</span>
        </h2>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
          Partner with The Wisdom Church to host thousands free at Honour Garden, Alasia (25–28 March 2027).
        </p>
      </div>

      {/* Segmented Tabs */}
      <div className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-white/5 p-1 border border-white/10">
        {[
          { id: 'seed' as GiveTab, label: 'Give Seed' },
          { id: 'tiers' as GiveTab, label: 'Impact Tiers' },
          { id: 'sponsor' as GiveTab, label: 'Corporate' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl py-2 text-xs font-bold transition cursor-pointer ${
              tab === t.id
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'seed' && (
        <div className="mt-5 space-y-4">
          {/* Currency Switcher */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Select Currency</span>
            <div className="inline-flex rounded-full bg-white/5 p-0.5 border border-white/10">
              {(['NGN', 'USD', 'GBP'] as Currency[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleCurrencyChange(c)}
                  className={`rounded-full px-3 py-1 font-mono-tech text-[11px] font-bold transition cursor-pointer ${
                    currency === c ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Preset Amounts */}
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {meta.presets.map((amt) => {
              const active = !customAmount && amount === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setAmount(amt);
                    setCustomAmount('');
                  }}
                  className={`rounded-xl py-2.5 font-mono-tech text-xs font-bold transition cursor-pointer border ${
                    active
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {meta.symbol}
                  {amt.toLocaleString()}
                </button>
              );
            })}
          </div>

          {/* Custom Amount */}
          <div>
            <label htmlFor="give-custom-amt" className="block text-xs font-semibold text-slate-300 mb-1">
              Or enter custom amount ({currency})
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono-tech text-sm font-bold text-amber-300">
                {meta.symbol}
              </span>
              <input
                id="give-custom-amt"
                type="number"
                min={1}
                placeholder={String(amount)}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 pl-9 pr-4 py-2.5 font-mono-tech text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          {hasLiveGivingUrl ? (
            <a
              href={WPC27_CONFIG.giving.onlineGivingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-xl hover:brightness-110 transition"
            >
              <span>
                Give {meta.symbol}
                {effectiveAmount.toLocaleString()} Now
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : pledgeSubmitted ? (
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/30 p-4 flex items-start gap-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="font-bold text-white">Partnership Pledge Recorded!</p>
                <p className="mt-0.5 text-emerald-100/90">
                  The secure payment gateway link will be sent directly to your email as soon as giving opens.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handlePledgeSubmit} className="space-y-3 pt-1">
              <input
                type="email"
                required
                placeholder="Your email to receive the secure payment link..."
                value={partnerEmail}
                onChange={(e) => setPartnerEmail(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-5 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-xl hover:brightness-110 transition cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  Pledge {meta.symbol}
                  {effectiveAmount.toLocaleString()} Partnership
                </span>
              </button>
            </form>
          )}

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>100% goes toward Wisdom Power Conference ’27 ministry & outreach</span>
          </p>
        </div>
      )}

      {tab === 'tiers' && (
        <div className="mt-5 space-y-3">
          {IMPACT_TIERS.map((tier) => {
            const Icon = tier.icon;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  setCurrency('NGN');
                  setAmount(tier.amountNgn);
                  setCustomAmount('');
                  setTab('seed');
                }}
                className={`w-full text-left rounded-2xl border bg-gradient-to-r ${tier.accent} p-4 transition hover:brightness-110 cursor-pointer flex items-start gap-3.5`}
              >
                <div className="h-10 w-10 rounded-xl bg-black/30 flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5 text-amber-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">{tier.title}</h3>
                    <span className="font-mono-tech text-xs font-bold text-amber-300">
                      ₦{tier.amountNgn.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 mt-1 leading-relaxed">{tier.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'sponsor' && (
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Building2 className="h-4 w-4 text-sky-400" />
            <span>Corporate & Organisational Sponsorship</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Partner with WPC ’27 through financial sponsorship, in-kind logistics, hospitality, media equipment, or brand activations at Honour Garden, Alasia.
          </p>
          <a
            href={
              WPC27_CONFIG.giving.sponsorshipUrl ||
              'mailto:partners@wisdomchurchhq.org?subject=WPC%2027%20Corporate%20Sponsorship'
            }
            target={WPC27_CONFIG.giving.sponsorshipUrl ? '_blank' : undefined}
            rel={WPC27_CONFIG.giving.sponsorshipUrl ? 'noopener noreferrer' : undefined}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition"
          >
            <span>Request Sponsorship Deck</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </WpcModal>
  );
}
