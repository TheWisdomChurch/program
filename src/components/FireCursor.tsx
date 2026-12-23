'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  hue: number;
}

/**
 * GPU-lightweight Fire & Ember Cursor for desktop fine-pointer devices.
 * Automatically disabled on touch devices and when prefers-reduced-motion is enabled.
 */
export function FireCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const sparks: Spark[] = [];
    const pointer = { x: -100, y: -100, active: false, hoveringInteractive: false };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      const target = e.target as HTMLElement | null;
      pointer.hoveringInteractive = Boolean(
        target?.closest('a, button, input, textarea, select, [role="button"]')
      );

      // Spawn 2 warm fire/ember sparks per move
      for (let i = 0; i < 2; i++) {
        sparks.push({
          x: e.clientX + (Math.random() - 0.5) * 6,
          y: e.clientY + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 0.9,
          vy: -0.8 - Math.random() * 1.4,
          life: 1,
          size: pointer.hoveringInteractive ? 3.5 + Math.random() * 2.5 : 2.2 + Math.random() * 2,
          hue: 16 + Math.random() * 28, // fiery red-orange to gold
        });
      }
      if (sparks.length > 48) sparks.splice(0, sparks.length - 48);
    };

    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw rising fire trail sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.045;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        const radius = Math.max(0.5, s.size * s.life);
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, radius * 2.6);
        grad.addColorStop(0, `hsla(${s.hue + 14}, 100%, 72%, ${s.life * 0.9})`);
        grad.addColorStop(0.5, `hsla(${s.hue}, 100%, 52%, ${s.life * 0.55})`);
        grad.addColorStop(1, `hsla(${s.hue - 10}, 100%, 40%, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, radius * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw luminous flame core at pointer
      if (pointer.active) {
        const coreR = pointer.hoveringInteractive ? 18 : 12;
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          1,
          pointer.x,
          pointer.y,
          coreR
        );
        glow.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
        glow.addColorStop(0.35, 'rgba(251, 146, 60, 0.65)');
        glow.addColorStop(0.7, 'rgba(220, 38, 38, 0.25)');
        glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, coreR, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90]"
    />
  );
}
