"use client";

import { useEffect, useRef, useState } from "react";
import type { Patient } from "@/lib/data";

const FA_MAX = 200;
const FA_TICKS = [0, 50, 100, 150, 200];

/** Before (outlined) and after (filled) false alarms per hour, one row per patient. */
export function BeforeAfter({ patients }: { patients: Patient[] }) {
  const rows = [...patients].sort((a, b) => b.falseAlarmsPerHour - a.falseAlarmsPerHour);
  const x = (v: number) => `${(v / FA_MAX) * 100}%`;

  return (
    <figure className="rounded-[20px] border border-mist p-4 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <figcaption className="text-sm font-medium text-night">False alarms per hour, before and after</figcaption>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate">
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border-[1.5px] border-navy bg-white" aria-hidden /> No patient data
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-navy" aria-hidden /> After 30 minutes
          </li>
        </ul>
      </div>

      <div className="mt-8 grid grid-cols-[56px_minmax(0,1fr)] gap-x-4 sm:grid-cols-[72px_minmax(0,1fr)_120px] sm:gap-x-6">
        <span />
        <div className="tnum relative h-4 border-b border-mist pb-5 text-xs text-slate">
          {FA_TICKS.map((t) => (
            <span
              key={t}
              className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
              style={{ left: x(t) }}
            >
              {t}
            </span>
          ))}
        </div>
        <span className="hidden sm:block" />
      </div>

      <div className="sr-only">
      <table>
        <caption>False alarms per hour for each patient with no patient data and after 30 minutes</caption>
        <thead>
          <tr>
            <th>Patient</th>
            <th>No patient data</th>
            <th>After 30 minutes</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.falseAlarmsPerHour.toFixed(1)}</td>
              <td>{p.falseAlarmsAt30.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>

      <ul className="mt-3 grid" aria-hidden>
        {rows.map((p, i) => {
          const lo = Math.min(p.falseAlarmsPerHour, p.falseAlarmsAt30);
          const hi = Math.max(p.falseAlarmsPerHour, p.falseAlarmsAt30);
          return (
            <li
              key={p.id}
              className={`grid grid-cols-[56px_minmax(0,1fr)] items-center gap-x-4 py-2.5 sm:grid-cols-[72px_minmax(0,1fr)_120px] sm:gap-x-6 ${
                i === 5 ? "mt-3 border-t border-dashed border-mist pt-5" : ""
              }`}
            >
              <span className="tnum text-sm text-slate">{p.id}</span>
              <span className="relative h-4">
                <span className="absolute inset-x-0 top-1/2 h-px bg-mist" />
                <span
                  className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-navy/50"
                  style={{ left: x(lo), width: `${((hi - lo) / FA_MAX) * 100}%` }}
                />
                <span
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-navy bg-white"
                  style={{ left: x(p.falseAlarmsPerHour) }}
                />
                <span
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-navy"
                  style={{ left: x(p.falseAlarmsAt30) }}
                />
              </span>
              <span className="tnum col-start-2 mt-1 text-xs text-slate sm:col-start-auto sm:mt-0 sm:text-right sm:text-sm">
                {p.falseAlarmsPerHour.toFixed(1)} to <span className="text-night">{p.falseAlarmsAt30.toFixed(1)}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-slate">
        Sorted by false alarms with no patient data. The dashed line separates the five patients with the most false
        alarms from the other five.
      </p>
    </figure>
  );
}

/** Average F1 against minutes of the new patient's own labeled recordings. */
export function F1Curve({
  points,
}: {
  points: { minutes: number; meanF1: number }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const h = w < 480 ? 240 : 280;
  const pad = { l: 40, r: 16, t: 20, b: 40 };
  const maxMin = 30;
  const sx = (m: number) => pad.l + (m / maxMin) * (w - pad.l - pad.r);
  const sy = (v: number) => pad.t + (1 - v / 0.5) * (h - pad.t - pad.b);
  const path = points.map((p, i) => `${i ? "L" : "M"}${sx(p.minutes)},${sy(p.meanF1)}`).join(" ");
  const yTicks = [0, 0.1, 0.2, 0.3, 0.4, 0.5];

  return (
    <figure className="rounded-[20px] border border-mist p-4 sm:p-8">
      <figcaption className="text-sm font-medium text-night">Average F1 by minutes of the patient’s own recordings</figcaption>
      <div ref={ref} className="mt-6 w-full min-w-0 overflow-hidden" style={{ minHeight: 240 }}>
        {w > 0 && (
        <svg
          width={w}
          height={h}
          role="img"
          aria-label={`Average F1 rises from ${points[0].meanF1.toFixed(3)} with no patient data to ${points[
            points.length - 1
          ].meanF1.toFixed(3)} after 30 minutes. ${points
            .map((p) => `${p.minutes} min: ${p.meanF1.toFixed(3)}`)
            .join(", ")}.`}
          className="tnum block overflow-visible"
        >
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={sy(t)} y2={sy(t)} stroke="#DCE4F2" />
              <text x={pad.l - 10} y={sy(t)} dy="0.35em" textAnchor="end" fontSize="13" fill="#55648A">
                {t.toFixed(1)}
              </text>
            </g>
          ))}
          <path d={path} fill="none" stroke="#14306B" strokeWidth={2.5} strokeLinejoin="round" />
          {points.map((p, i) => {
            // The 0 and 1 minute points sit close together, so the 1 minute label goes below its point.
            const below = p.minutes === 1;
            const narrow = w < 560;
            if (narrow && (p.minutes === 1 || p.minutes === 5)) {
              return (
                <g key={p.minutes}>
                  <circle cx={sx(p.minutes)} cy={sy(p.meanF1)} r={5} fill="#14306B" stroke="#fff" strokeWidth={2} />
                  <text x={sx(p.minutes)} y={h - pad.b + 22} textAnchor="middle" fontSize="13" fill="#55648A">
                    {p.minutes === 1 ? "" : p.minutes}
                  </text>
                </g>
              );
            }
            return (
              <g key={p.minutes}>
                <circle cx={sx(p.minutes)} cy={sy(p.meanF1)} r={5} fill="#14306B" stroke="#fff" strokeWidth={2} />
                <text
                  x={sx(p.minutes) + (below ? 4 : 0)}
                  y={sy(p.meanF1) + (below ? 24 : -14)}
                  textAnchor={i === points.length - 1 ? "end" : i === 0 ? "start" : below ? "start" : "middle"}
                  dx={i === 0 ? -4 : 0}
                  fontSize="13"
                  fontWeight={600}
                  fill="#050B1C"
                >
                  {p.meanF1.toFixed(3)}
                </text>
                <text x={sx(p.minutes)} y={h - pad.b + 22} textAnchor="middle" fontSize="13" fill="#55648A">
                  {p.minutes}
                </text>
              </g>
            );
          })}
          <text x={w - pad.r} y={h - 2} textAnchor="end" fontSize="13" fill="#55648A">
            minutes
          </text>
        </svg>
        )}
      </div>
      <dl className="tnum mt-4 grid grid-cols-5 gap-2 border-t border-mist pt-4 text-center">
        {points.map((p) => (
          <div key={p.minutes}>
            <dt className="text-xs text-slate">{p.minutes} min</dt>
            <dd className="text-sm font-medium text-night">{p.meanF1.toFixed(3)}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
