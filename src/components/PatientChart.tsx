"use client";

import { useState } from "react";
import type { Patient } from "@/lib/data";

// Linear scale for false alarms per hour; 200 clears the largest value (180.5).
const FA_MAX = 200;
const FA_TICKS = [0, 50, 100, 150, 200];

const pct = (x: number) => `${(x * 100).toFixed(2)}%`;

export default function PatientChart({ patients }: { patients: Patient[] }) {
  const [selected, setSelected] = useState<string>("chb14");
  const sel = patients.find((p) => p.id === selected) ?? patients[0];
  const maxSeizures = Math.max(...patients.map((p) => p.seizures));

  return (
    <div className="rounded-[20px] border border-mist p-4 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-sm font-medium text-night">Each patient tested as the new patient</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate">
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-navy" aria-hidden /> Seizure caught
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border-[1.5px] border-navy bg-white" aria-hidden /> Seizure missed
          </li>
          <li className="flex items-center gap-2">
            <span className="h-2 w-5 rounded-full bg-muted" aria-hidden /> False alarms per hour
          </li>
        </ul>
      </div>

      {/* Column headings, desktop only */}
      <div className="mt-8 hidden grid-cols-[72px_minmax(0,0.9fr)_minmax(0,1.4fr)] gap-6 border-b border-mist pb-2 text-xs text-slate sm:grid">
        <span>Patient</span>
        <span>Seizures</span>
        <div className="tnum relative mr-[60px] h-4">
          {FA_TICKS.map((t) => (
            <span
              key={t}
              className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
              style={{ left: `${(t / FA_MAX) * 100}%` }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <ul className="mt-4 grid gap-1 sm:mt-1">
        {patients.map((p) => {
          const on = p.id === sel.id;
          return (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={on}
                aria-controls="patient-detail"
                aria-label={`${p.id}: caught ${p.caught} of ${p.seizures} seizures, ${p.falseAlarmsPerHour.toFixed(1)} false alarms per hour`}
                onClick={() => setSelected(p.id)}
                className={`grid w-full grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 rounded-xl px-3 py-3 text-left transition-colors sm:grid-cols-[72px_minmax(0,0.9fr)_minmax(0,1.4fr)] sm:gap-6 ${
                  on ? "bg-wash ring-1 ring-mist" : "hover:bg-wash/70"
                }`}
                style={{ borderRadius: 12 }}
              >
                <span className={`tnum text-sm ${on ? "font-semibold text-night" : "font-medium text-slate"}`}>
                  {p.id}
                </span>
                <span className="flex flex-wrap gap-1.5" aria-hidden>
                  {Array.from({ length: maxSeizures }, (_, i) =>
                    i < p.seizures ? (
                      <span
                        key={i}
                        className={`h-3 w-3 rounded-full ${
                          i < p.caught ? "bg-navy" : "border-[1.5px] border-navy bg-white"
                        }`}
                      />
                    ) : null,
                  )}
                </span>
                <span className="col-span-2 flex items-center gap-3 sm:col-span-1" aria-hidden>
                  <span className="relative h-2.5 flex-1 rounded-full bg-wash">
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-muted"
                      style={{ width: `max(3px, ${(p.falseAlarmsPerHour / FA_MAX) * 100}%)` }}
                    />
                  </span>
                  <span className="tnum w-12 shrink-0 text-right text-sm text-night">
                    {p.falseAlarmsPerHour.toFixed(1)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div
        id="patient-detail"
        aria-live="polite"
        className="mt-6 grid gap-4 rounded-2xl bg-deep p-5 text-white sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:p-7"
      >
        <div>
          <p className="text-sm text-white/70">Selected patient</p>
          <p className="tnum mt-1 text-2xl font-semibold tracking-[-0.02em]">{sel.id}</p>
        </div>
        <dl key={sel.id} className="fade-swap tnum grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
          <Fact label="Seizures caught" value={`${sel.caught} of ${sel.seizures}`} />
          <Fact label="False alarms per hour" value={sel.falseAlarmsPerHour.toFixed(1)} />
          <Fact label="F1 score" value={sel.f1.toFixed(3)} />
          <Fact
            label="Seizure length"
            value={
              sel.minDurationS === sel.maxDurationS
                ? `${sel.minDurationS} s`
                : `${sel.minDurationS} to ${sel.maxDurationS} s`
            }
          />
          <Fact label="Median seizure" value={`${sel.medianDurationS} s`} />
          <Fact label="Pieces that are seizure" value={pct(sel.seizureWindowPct / 100)} />
        </dl>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-white/70">{label}</dt>
      <dd className="mt-0.5 text-lg font-medium">{value}</dd>
    </div>
  );
}
