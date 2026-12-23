'use client';

import React, { useState } from 'react';
import { Store, CheckCircle2, Sparkles } from 'lucide-react';
import { WpcModal } from '@/components/modals/WpcModal';
import { useToast } from '@/components/ToastProvider';

export function VendorInquiryModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { notify } = useToast();
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Food & Refreshments');
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!businessName.trim() || !contactEmail.trim()) return;
    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'vendor-inquiry',
          name: businessName.trim(),
          email: contactEmail.trim(),
          phone: phone.trim(),
          category,
        }),
      });
    } catch {
      // Graceful UI confirmation
    }
    setSubmitted(true);
    notify('Vendor booth inquiry received! Our Hospitality team will reach out.', 'success');
  }

  return (
    <WpcModal open={open} onClose={onClose} titleId="vendor-modal-title">
      <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
        <Store className="h-3.5 w-3.5" />
        <span>EXHIBITION & FOOD COURT</span>
      </div>

      <h2 id="vendor-modal-title" className="font-display text-2xl font-extrabold uppercase mt-3">
        Apply for a Vendor Booth
      </h2>
      <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
        Serve thousands of attendees at Honour Garden, Alasia across 25–28 March 2027.
      </p>

      {submitted ? (
        <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-950/35 p-5 text-center space-y-2">
          <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto" />
          <h3 className="font-display text-lg font-bold text-white">Application Logged!</h3>
          <p className="text-xs text-slate-300">
            Thank you, <strong>{businessName}</strong>. Our WPC ’27 Exhibition Coordinator will contact <strong>{contactEmail}</strong> with stall tiers and setup guidelines.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="vendor-biz" className="block text-xs font-semibold text-slate-200 mb-1">
              Business / Brand Name *
            </label>
            <input
              id="vendor-biz"
              type="text"
              required
              placeholder="e.g. Grace Kitchen Lagos"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="vendor-cat" className="block text-xs font-semibold text-slate-200 mb-1">
              Booth Category
            </label>
            <select
              id="vendor-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#071538] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
            >
              <option>Food & Refreshments</option>
              <option>Books & Christian Resources</option>
              <option>Fashion & Lifestyle</option>
              <option>Corporate Brand Activation</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="vendor-email" className="block text-xs font-semibold text-slate-200 mb-1">
                Email Address *
              </label>
              <input
                id="vendor-email"
                type="email"
                required
                placeholder="brand@example.com"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="vendor-phone" className="block text-xs font-semibold text-slate-200 mb-1">
                Phone / WhatsApp
              </label>
              <input
                id="vendor-phone"
                type="tel"
                placeholder="+234 800 000 0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:brightness-110 transition cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Submit Vendor Inquiry</span>
          </button>
        </form>
      )}
    </WpcModal>
  );
}
