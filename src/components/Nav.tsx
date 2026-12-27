"use client";

import { useEffect, useState } from "react";
import { LINKS } from "@/lib/links";

export type NavLink = { href: string; label: string; mobile?: boolean };

// Floating pill. Dark glass over the hero, white once it crosses the horizon.
export default function Nav({ links }: { links: NavLink[] }) {
  const [light, setLight] = useState(false);

  useEffect(() => {
    const horizon = document.getElementById("horizon");
    if (!horizon) return;
    const io = new IntersectionObserver(
      ([e]) => setLight(e.boundingClientRect.top < 40),
      { threshold: [0, 1], rootMargin: "-40px 0px 0px 0px" },
    );
    io.observe(horizon);
    const onScroll = () => setLight(horizon.getBoundingClientRect().top < 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-5 sm:px-6">
      <nav
        aria-label="Page"
        className={`nav-shell pointer-events-auto mx-auto flex h-14 max-w-[44rem] items-center justify-between gap-2 rounded-full border pl-5 pr-2 backdrop-blur-md transition-[background-color,border-color,color,box-shadow] duration-300 ${
          light
            ? "border-mist bg-white/90 text-night shadow-[0_6px_24px_-12px_rgba(10,26,63,0.25)]"
            : "on-dark border-white/15 bg-night/55 text-white"
        }`}
      >
        <ul className="-ml-3 flex min-w-0 items-center sm:gap-1">
          {links.map((l) => (
            <li key={l.href} className={l.mobile ? "" : "hidden sm:block"}>
              <a
                href={l.href}
                className={`inline-flex h-11 items-center rounded-full px-3 text-sm transition-colors sm:px-4 ${
                  light ? "text-slate hover:text-night" : "text-white/75 hover:text-white"
                }`}
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={LINKS.paper}
          className={`inline-flex h-10 shrink-0 items-center rounded-full px-5 text-sm font-medium transition-colors ${
            light ? "bg-deep text-white hover:bg-navy" : "bg-white text-night hover:bg-mist"
          }`}
        >
          Paper
        </a>
      </nav>
    </div>
  );
}
