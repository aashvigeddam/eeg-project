"use client";

import { useEffect, useRef } from "react";

// The pale light along the horizon. It never leaves the bottom edge: every layer is centered on that edge and
// only moves side to side. Several layers follow the cursor on springs of different stiffness, so when the
// cursor moves they smear out into a trail and then pool back together, like a liquid sloshing along the
// bottom. Each layer also widens and swells slightly with speed, scaling around the bottom edge so it never lifts.

type Layer = { k: number; c: number; x: number; v: number };

// Stiff to loose. Slightly underdamped, so they overshoot a little and settle.
const LAYERS: Pick<Layer, "k" | "c">[] = [
  { k: 110, c: 15 },
  { k: 55, c: 10 },
  { k: 28, c: 7.5 },
  { k: 14, c: 5.5 },
];

export default function HeroGlow() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const els = refs.current.filter(Boolean) as HTMLDivElement[];
    const hero = els[0]?.parentElement;
    if (!els.length || !hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const layers: Layer[] = LAYERS.map((p) => ({ ...p, x: 0, v: 0 }));
    let target = 0;
    let raf = 0;
    let last = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 1 / 30);
      last = now;
      let busy = false;
      layers.forEach((l, i) => {
        l.v += (l.k * (target - l.x) - l.c * l.v) * dt;
        l.x += l.v * dt;
        const speed = Math.abs(l.v);
        const widen = 1 + Math.min(speed / 1800, 0.45);
        const swell = 1 + Math.min(speed / 7000, 0.12);
        els[i].style.transform = `translate3d(${l.x.toFixed(1)}px, 0, 0) scale(${widen.toFixed(3)}, ${swell.toFixed(3)})`;
        if (speed > 1 || Math.abs(target - l.x) > 0.5) busy = true;
      });
      if (busy) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        last = 0;
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      if (e.clientY > r.bottom + 40) return;
      // Follow the cursor most of the way across, so the light stays a little toward center.
      target = (e.clientX - (r.left + r.width / 2)) * 0.85;
      kick();
    };
    const onLeave = () => {
      target = 0;
      kick();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      {LAYERS.map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={`hero-glow hero-glow-${i}`}
          aria-hidden
        />
      ))}
    </>
  );
}
