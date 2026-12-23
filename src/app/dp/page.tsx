'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Upload,
  Download,
  ArrowLeft,
  Sparkles,
  Share2,
  ZoomIn,
  MoveVertical,
  RotateCcw,
} from 'lucide-react';
import { useWpcConfig } from '@/providers/WpcConfigProvider';
import { useToast } from '@/components/ToastProvider';

type FormatKey = 'portrait' | 'story' | 'square';
type ThemeKey = 'cosmic-fire' | 'royal-gold';

const FORMATS: Record<FormatKey, { label: string; sub: string; w: number; h: number }> = {
  portrait: { label: 'Feed 4:5', sub: '1080×1350', w: 1080, h: 1350 },
  story: { label: 'Status 9:16', sub: '1080×1920', w: 1080, h: 1920 },
  square: { label: 'Square 1:1', sub: '1080×1080', w: 1080, h: 1080 },
};

const TAGLINES = [
  'I WILL BE ATTENDING!',
  'COUNT ME IN FOR WPC ’27!',
  'SEE YOU AT HONOUR GARDEN!',
  'I AM REGISTERED!',
];

export default function WpcDpStudioPage() {
  const { config } = useWpcConfig();
  const { notify } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState(TAGLINES[0]);
  const [format, setFormat] = useState<FormatKey>('portrait');
  const [theme, setTheme] = useState<ThemeKey>('cosmic-fire');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [offsetY, setOffsetY] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initialName = new URLSearchParams(window.location.search).get('name');
    if (initialName) setName(initialName);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w: W, h: H } = FORMATS[format];
    canvas.width = W;
    canvas.height = H;

    const loadImage = (src: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    let cancelled = false;

    async function renderCanvas() {
      const [logoImg, userImg] = await Promise.all([
        loadImage(config.logoUrl),
        photoUrl ? loadImage(photoUrl) : Promise.resolve(null),
      ]);
      if (cancelled || !ctx) return;

      // 1. Rich Multi-Stop Luxury Background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      if (theme === 'cosmic-fire') {
        bg.addColorStop(0, '#020617');
        bg.addColorStop(0.38, '#071b59');
        bg.addColorStop(0.72, '#1e1038');
        bg.addColorStop(1, '#6b140c');
      } else {
        bg.addColorStop(0, '#030712');
        bg.addColorStop(0.5, '#091533');
        bg.addColorStop(1, '#261a08');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // 2. Atmospheric Radial Light Flares
      const topGlow = ctx.createRadialGradient(W * 0.5, H * 0.14, 10, W * 0.5, H * 0.14, W * 0.65);
      topGlow.addColorStop(
        0,
        theme === 'cosmic-fire' ? 'rgba(56, 189, 248, 0.36)' : 'rgba(251, 191, 36, 0.25)'
      );
      topGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, W, H);

      const botGlow = ctx.createRadialGradient(W * 0.5, H * 0.88, 10, W * 0.5, H * 0.88, W * 0.65);
      botGlow.addColorStop(
        0,
        theme === 'cosmic-fire' ? 'rgba(249, 115, 22, 0.36)' : 'rgba(217, 119, 6, 0.28)'
      );
      botGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = botGlow;
      ctx.fillRect(0, 0, W, H);

      // Subtle starlight bokeh dots
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 197) % W);
        const sy = ((i * 313) % H);
        const sr = (i % 3) + 1;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer subtle border frame
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 28, W - 56, H - 56);

      if (format === 'square') {
        // DEDICATED SQUARE (1080x1080) EDITORIAL SPLIT LAYOUT
        // Left column: Branding, Monumental Title, Theme, Tagline, Name, Date/Venue
        // Right column: Large unobstructed luminous portrait
        const leftX = 76;

        // Top-left logo + church name
        if (logoImg) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(leftX + 26, 98, 26, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(logoImg, leftX, 72, 52, 52);
          ctx.restore();
        }
        ctx.textAlign = 'left';
        ctx.fillStyle = '#bae6fd';
        ctx.font = '700 22px sans-serif';
        ctx.fillText(config.churchName, logoImg ? leftX + 68 : leftX, 106);

        // Monumental Left-Aligned Title
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 66px sans-serif';
        ctx.fillText('WISDOM', leftX, 240);
        ctx.fillText('POWER', leftX, 312);
        ctx.fillStyle = theme === 'cosmic-fire' ? '#fbbf24' : '#fde68a';
        ctx.font = '900 54px sans-serif';
        ctx.fillText('CONFERENCE ’27', leftX, 376);

        // Theme Pill
        ctx.fillStyle = theme === 'cosmic-fire' ? '#dc2626' : '#b45309';
        ctx.beginPath();
        ctx.roundRect(leftX, 408, 396, 48, 24);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 21px sans-serif';
        ctx.fillText(`THEME: ${config.theme}`, leftX + 22, 440);

        // Frosted Tagline Pill + Attendee Name
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.roundRect(leftX, 540, 440, 56, 28);
        ctx.fill();
        ctx.strokeStyle = 'rgba(251,191,36,0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.font = '900 24px sans-serif';
        ctx.fillText(tagline, leftX + 24, 577);

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 42px sans-serif';
        const displayName = (name.trim() || 'Special Guest').toUpperCase();
        ctx.fillText(displayName.slice(0, 18), leftX, 666);

        // Divider + Date & Venue Footer
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(leftX, 745, 420, 2);

        ctx.fillStyle = '#38bdf8';
        ctx.font = '800 28px sans-serif';
        ctx.fillText('25–28 MARCH 2027', leftX, 800);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 21px sans-serif';
        ctx.fillText('HONOUR GARDEN, ALASIA', leftX, 840);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 18px sans-serif';
        ctx.fillText('LEKKI–EPE EXPRESSWAY, LAGOS', leftX, 872);
        ctx.fillStyle = '#fbbf24';
        ctx.font = '700 17px sans-serif';
        ctx.fillText('FREE REGISTRATION · WPC ’27', leftX, 916);

        // Right Column: Large Luminous Portrait
        const cx = 785;
        const cy = 535;
        const r = 215;

        const halo = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r + 60);
        halo.addColorStop(0, theme === 'cosmic-fire' ? 'rgba(249,115,22,0.48)' : 'rgba(251,191,36,0.42)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 60, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = theme === 'cosmic-fire' ? '#fbbf24' : '#fde68a';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 24, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        if (userImg) {
          const baseScale = Math.max((r * 2) / userImg.width, (r * 2) / userImg.height);
          const scale = baseScale * zoom;
          const dw = userImg.width * scale;
          const dh = userImg.height * scale;
          ctx.drawImage(userImg, cx - dw / 2, cy - dh / 2 + offsetY * 3, dw, dh);
        } else {
          ctx.fillStyle = '#0c1f52';
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#93c5fd';
          ctx.font = '700 26px sans-serif';
          ctx.fillText('UPLOAD PHOTO', cx, cy + 8);
        }
        ctx.restore();

        setReady(true);
        return;
      }

      // 3. Top Header: Official Logo + Church Name (Feed 4:5 & Status 9:16)
      const topY = format === 'story' ? 120 : 82;
      if (logoImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(W / 2 - 190, topY, 26, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(logoImg, W / 2 - 216, topY - 26, 52, 52);
        ctx.restore();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = '#bae6fd';
      ctx.font = '700 26px sans-serif';
      ctx.fillText(config.churchName, logoImg ? W / 2 + 24 : W / 2, topY + 9);

      // 4. Event Monumental Title
      const titleY = topY + 92;
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 74px sans-serif';
      ctx.fillText('WISDOM POWER', W / 2, titleY);

      ctx.fillStyle = theme === 'cosmic-fire' ? '#fbbf24' : '#fde68a';
      ctx.font = '900 66px sans-serif';
      ctx.fillText('CONFERENCE ’27', W / 2, titleY + 68);

      // Theme Pill
      const pillY = titleY + 94;
      ctx.fillStyle = theme === 'cosmic-fire' ? '#dc2626' : '#b45309';
      ctx.beginPath();
      ctx.roundRect(W / 2 - 235, pillY, 470, 50, 25);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 25px sans-serif';
      ctx.fillText(`THEME: ${config.theme}`, W / 2, pillY + 34);

      // 5. Center Portrait Ring
      const cx = W / 2;
      const r = format === 'story' ? 275 : 235;
      const cy = format === 'story' ? H * 0.48 : H * 0.49;

      // Soft outer halo
      const halo = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r + 52);
      halo.addColorStop(0, theme === 'cosmic-fire' ? 'rgba(249,115,22,0.45)' : 'rgba(251,191,36,0.4)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 52, 0, Math.PI * 2);
      ctx.fill();

      // Double luminous ring
      ctx.strokeStyle = theme === 'cosmic-fire' ? '#fbbf24' : '#fde68a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 24, 0, Math.PI * 2);
      ctx.stroke();

      // Clipped Portrait
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      if (userImg) {
        const baseScale = Math.max((r * 2) / userImg.width, (r * 2) / userImg.height);
        const scale = baseScale * zoom;
        const dw = userImg.width * scale;
        const dh = userImg.height * scale;
        ctx.drawImage(userImg, cx - dw / 2, cy - dh / 2 + offsetY * 3, dw, dh);
      } else {
        ctx.fillStyle = '#0c1f52';
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.fillStyle = '#93c5fd';
        ctx.font = '700 30px sans-serif';
        ctx.fillText('UPLOAD YOUR PHOTO', cx, cy + 10);
      }
      ctx.restore();

      // 6. Frosted Tagline Pill + Attendee Name
      const tagY = cy + r + 66;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.roundRect(W / 2 - 340, tagY, 680, 66, 33);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251,191,36,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.font = '900 33px sans-serif';
      ctx.fillText(tagline, W / 2, tagY + 44);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 48px sans-serif';
      ctx.fillText((name.trim() || 'Special Guest').toUpperCase(), W / 2, tagY + 134);

      // 7. Footer Date & Venue
      const footY = H - (format === 'story' ? 170 : 112);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '800 30px sans-serif';
      ctx.fillText('25–28 MARCH 2027', W / 2, footY);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 22px sans-serif';
      ctx.fillText('THE WISDOM CHURCH · HONOUR GARDEN, ALASIA', W / 2, footY + 38);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 19px sans-serif';
      ctx.fillText('LEKKI–EPE EXPRESSWAY, LAGOS · FREE REGISTRATION', W / 2, footY + 68);

      setReady(true);
    }

    void renderCanvas();
    return () => {
      cancelled = true;
    };
  }, [name, tagline, format, theme, photoUrl, zoom, offsetY, config.churchName, config.logoUrl, config.theme]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoUrl(reader.result as string);
      setZoom(1.1);
      setOffsetY(0);
      notify('Photo loaded! Adjust zoom or position below.', 'success');
    };
    reader.readAsDataURL(file);
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.download = `WPC27-${format}-${(name || 'guest').replace(/\s+/g, '-')}.png`;
    a.href = canvas.toDataURL('image/png', 1.0);
    a.click();
    notify('High-resolution WPC ’27 DP downloaded!', 'fire');
  }

  async function handleShare() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob && navigator.canShare) {
        const file = new File([blob], 'WPC27-DP.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "Wisdom Power Conference '27 — The Almighty God",
            text: "I will be attending Wisdom Power Conference '27 (25–28 March 2027) at Honour Garden, Alasia! Register free:",
            files: [file],
          });
          return;
        }
      }
      handleDownload();
    } catch {
      // User cancelled share
    }
  }

  return (
    <main className="min-h-screen wpc-cosmic-bg text-white pb-16">
      <header className="border-b border-white/10 bg-[#020614]/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-4">
          <Link
            href="/simple"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Link>
          <span className="font-display text-xs font-extrabold uppercase tracking-widest">
            WPC ’27 DP Studio
          </span>
          <Link href="/register" className="text-xs font-bold text-amber-300 hover:text-amber-200">
            Register Free →
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 sm:pt-12 grid lg:grid-cols-[0.95fr_1.05fr] gap-8 items-start">
        {/* Controls Panel */}
        <div className="rounded-3xl wpc-glass-strong p-5 sm:p-8 border border-white/15 space-y-5">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-[0.22em] text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              SOCIAL FLYER STUDIO
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase mt-1">
              Create Your <span className="wpc-text-fire">WPC ’27 DP</span>
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Studio-grade high-resolution flyers tailored for WhatsApp Status, Instagram, and X.
            </p>
          </div>

          {/* Format Selector */}
          <div>
            <span className="block text-xs font-semibold text-slate-200 mb-1.5">Social Format</span>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(FORMATS) as FormatKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormat(key)}
                  className={`rounded-xl border px-2.5 py-2 text-center transition cursor-pointer ${
                    format === key
                      ? 'border-sky-400 bg-blue-600/35 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="block text-xs font-bold">{FORMATS[key].label}</span>
                  <span className="block font-mono-tech text-[10px] text-slate-400">
                    {FORMATS[key].sub}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Theme Selector */}
          <div>
            <span className="block text-xs font-semibold text-slate-200 mb-1.5">Visual Theme</span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'cosmic-fire' as ThemeKey, label: 'Cosmic Fire' },
                { id: 'royal-gold' as ThemeKey, label: 'Royal Gold' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                    theme === t.id
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Name & Tagline */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="dp-name" className="block text-xs font-semibold text-slate-200 mb-1">
                Your Name
              </label>
              <input
                id="dp-name"
                type="text"
                placeholder="e.g. Samuel Adeyemi"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="dp-tagline" className="block text-xs font-semibold text-slate-200 mb-1">
                Banner Caption
              </label>
              <select
                id="dp-tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#071538] px-3 py-2.5 text-xs font-semibold text-white focus:border-sky-400 focus:outline-none"
              >
                {TAGLINES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Upload Photo */}
          <div>
            <label
              htmlFor="dp-photo"
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/20 bg-white/5 px-4 py-5 text-center hover:border-sky-400/60 transition"
            >
              <Upload className="h-5 w-5 text-sky-300 mb-1.5" />
              <span className="text-xs font-bold text-white">
                {photoUrl ? 'Change Your Photo' : 'Upload Your Portrait Photo'}
              </span>
              <span className="text-[11px] text-slate-400 mt-0.5">JPG, PNG or WebP</span>
              <input
                id="dp-photo"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Photo Framing Controls */}
          {photoUrl && (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-300">Frame Your Portrait</span>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1.1);
                    setOffsetY(0);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-3 text-xs text-slate-300">
                  <ZoomIn className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span className="w-14">Zoom</span>
                  <input
                    type="range"
                    min={1}
                    max={2.2}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="flex-1 accent-amber-400"
                  />
                </label>
                <label className="flex items-center gap-3 text-xs text-slate-300">
                  <MoveVertical className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                  <span className="w-14">Position</span>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={1}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="flex-1 accent-sky-400"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={!ready}
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-xl hover:brightness-110 transition cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download HD PNG</span>
            </button>
            <button
              type="button"
              disabled={!ready}
              onClick={handleShare}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/15 transition cursor-pointer"
            >
              <Share2 className="h-4 w-4 text-sky-300" />
              <span>Share to Socials</span>
            </button>
          </div>
        </div>

        {/* Live HD Canvas Preview */}
        <div className="flex flex-col items-center lg:sticky lg:top-24">
          <canvas
            ref={canvasRef}
            className="w-full max-w-[440px] max-h-[78vh] object-contain rounded-3xl border border-white/15 shadow-[0_25px_80px_rgba(37,99,235,0.35)]"
          />
          <p className="mt-3 font-mono-tech text-[11px] text-slate-400">
            Live {FORMATS[format].sub}px HD Preview · Ready for WhatsApp, IG & X
          </p>
        </div>
      </div>
    </main>
  );
}
