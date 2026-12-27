"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { TestId, TestResult } from "@/lib/data";

const ORDER: TestId[] = ["shuffled", "later", "newPatient"];

const COPY: Record<TestId, { label: string; how: string }> = {
  shuffled: {
    label: "Shuffled",
    how: "I cut every recording into 2‑second pieces, shuffled all of them together, and held back one piece in five for the test. Pieces from the same seizure, seconds apart, land on both sides.",
  },
  later: {
    label: "Later recordings",
    how: "For each patient, the detector practiced on their earlier recordings and was tested on their later ones. It has still met every patient it is tested on.",
  },
  newPatient: {
    label: "New patient",
    how: "The detector practiced on nine patients and was tested on the tenth, and I repeated that until each of the ten had been the new patient once. It never sees the test patient while practicing.",
  },
};

// Fixed scales, so the jump between tests stays visible.
const FA_MAX = 50;

export default function TestPanel({
  tests,
  faRange,
}: {
  tests: Record<TestId, TestResult>;
  faRange: { min: string; max: string };
}) {
  const [active, setActive] = useState<TestId>("shuffled");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const t = tests[active];
  const idx = ORDER.indexOf(active);

  const onKey = (e: KeyboardEvent) => {
    let next = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % ORDER.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx + ORDER.length - 1) % ORDER.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = ORDER.length - 1;
    else return;
    e.preventDefault();
    setActive(ORDER[next]);
    refs.current[next]?.focus();
  };

  const caughtLabel = t.caught === null ? "All of them" : `${t.caught} of ${t.totalSeizures}`;
  const caughtNote =
    t.id === "shuffled"
      ? "Every seizure with a piece in this test had at least one piece flagged. The test pieces are a scattered one in five, so this is not measured the same way as the other two tests."
      : t.caught === null
        ? "A seizure counts as caught if at least one of its 2‑second pieces was flagged. Every seizure in this test was."
        : `A seizure counts as caught if at least one of its 2‑second pieces was flagged. Counted across all ten patients, ${t.totalSeizures! - t.caught} were missed.`;
  const faNote =
    t.id === "newPatient"
      ? `An average of the ten patients. Single patients ranged from ${faRange.min} to ${faRange.max} an hour.`
      : t.id === "shuffled"
        ? "A false alarm is the detector flagging a seizure when there was none. Here the test pieces are a scattered one in five, so alarms that fall close together can count as one, and this number is rougher than the other two."
        : "A false alarm is the detector flagging a seizure when there was none.";

  return (
    <div className="rounded-[28px] border border-mist bg-white p-5 shadow-[0_1px_0_rgba(20,48,107,0.04),0_30px_60px_-40px_rgba(10,26,63,0.35)] sm:p-8 lg:p-12">
      <div
        role="radiogroup"
        aria-label="Choose how the detector is tested"
        onKeyDown={onKey}
        className="relative grid grid-cols-3 rounded-full border border-mist bg-wash p-1"
      >
        <span
          aria-hidden
          className="switch-thumb absolute inset-y-1 left-1 rounded-full bg-deep transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
          style={{ width: "calc((100% - 8px) / 3)", transform: `translateX(${idx * 100}%)` }}
        />
        {ORDER.map((id, i) => {
          const on = id === active;
          return (
            <button
              key={id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(id)}
              className={`relative z-10 h-12 rounded-full px-2 text-sm font-medium leading-tight transition-colors duration-300 sm:px-4 ${
                on ? "text-white" : "text-slate hover:text-night"
              }`}
            >
              {COPY[id].label}
            </button>
          );
        })}
      </div>

      <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h3 className="text-sm font-medium text-slate">How this test works</h3>
          <p key={active} className="fade-swap mt-3 text-lg text-night sm:text-xl sm:leading-[1.35]">
            {COPY[active].how}
          </p>
        </div>

        <dl className="grid gap-9" aria-live="polite">
          <Metric
            label="False alarms per hour"
            value={t.falseAlarmsPerHour.toFixed(1)}
            note={faNote}
            share={Math.min(t.falseAlarmsPerHour / FA_MAX, 1)}
            ticks={["0", "25", "50"]}
          />
          <Metric
            label="Seizures caught"
            value={caughtLabel}
            note={caughtNote}
            share={t.catchShare}
            ticks={["None", "Half", "All"]}
            showRemainder
          />
          <Metric
            label="F1 score"
            value={t.f1.toFixed(3)}
            note="A 0 to 1 score that drops when the detector misses seizures or raises false alarms."
            share={t.f1}
            ticks={["0", "0.5", "1"]}
          />
        </dl>
      </div>

      <p className="mt-10 border-t border-mist pt-5 text-xs text-slate lg:mt-14">
        The shuffled and later-recordings F1 scores pool every patient’s test pieces together. The new-patient
        score is the average of the ten patients’ own scores.
      </p>
    </div>
  );
}

function Metric({
  label,
  value,
  note,
  share,
  ticks,
  showRemainder = false,
}: {
  label: string;
  value: string;
  note: string;
  share: number;
  ticks: [string, string, string] | string[];
  showRemainder?: boolean;
}) {
  return (
    <div>
      <dt className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-medium text-slate">{label}</span>
      </dt>
      <dd className="mt-1">
        <span className="tnum block text-3xl font-semibold tracking-[-0.03em] text-night sm:text-4xl">{value}</span>
        <div className="relative mt-4 h-3" aria-hidden>
          {/* Track; when showing a remainder (missed seizures), the unfilled part is an outlined segment. */}
          <div
            className={`absolute inset-0 rounded-full ${showRemainder ? "border border-muted bg-white" : "bg-wash"}`}
          />
          <div className="bar absolute inset-y-0 left-0 rounded-full bg-navy" style={{ width: `${share * 100}%` }} />
        </div>
        <div className="tnum mt-2 flex justify-between text-xs text-slate" aria-hidden>
          {ticks.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <p className="mt-2 max-w-[52ch] text-sm text-slate">{note}</p>
      </dd>
    </div>
  );
}
