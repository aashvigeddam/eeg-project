// Every number the site shows is computed here from the research CSVs in src/data.
// Pure functions over CSV text, so the same code runs in the page build and in scripts/verify.ts.

type Row = Record<string, string>;

export function parseCsv(text: string): Row[] {
  const lines = text.trim().split(/\r?\n/);
  const head = lines[0].split(",");
  return lines.slice(1).map((line) => {
    const cells = line.split(",");
    const row: Row = {};
    head.forEach((h, i) => (row[h || "patient"] = cells[i] ?? ""));
    return row;
  });
}

const num = (s: string) => Number(s);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export type TestId = "shuffled" | "later" | "newPatient";

export type TestResult = {
  id: TestId;
  f1: number;
  falseAlarmsPerHour: number;
  /** Share of seizure events caught, 0 to 1. */
  catchShare: number;
  /** Counts are only known for the new-patient test (per-patient CSVs). */
  caught: number | null;
  totalSeizures: number | null;
  /** How F1 was combined across patients. */
  f1Kind: "pooled" | "average";
};

export type Patient = {
  id: string;
  seizures: number;
  caught: number;
  missed: number;
  minDurationS: number;
  medianDurationS: number;
  maxDurationS: number;
  seizureWindowPct: number;
  f1: number;
  falseAlarmsPerHour: number;
  f1At30: number;
  falseAlarmsAt30: number;
};

export type SiteData = {
  tests: Record<TestId, TestResult>;
  patients: Patient[];
  falseAlarmRange: { min: number; max: number };
  personalization: { minutes: number; meanF1: number; meanFalseAlarms: number }[];
  totals: { windows: number; seizureWindows: number; seizures: number; patients: number };
};

export function buildSiteData(csv: {
  protocols: string;
  lopo: string;
  characteristics: string;
  personalization: string;
  /** PhysioNet's own seizure annotations, one row per seizure. */
  seizures: string;
}): SiteData {
  const protocols = parseCsv(csv.protocols);
  const lopo = parseCsv(csv.lopo);
  const chars = parseCsv(csv.characteristics);
  const pers = parseCsv(csv.personalization);
  const annotated = parseCsv(csv.seizures);

  // Seizure lengths come from PhysioNet's start and end times. The research CSV counts
  // 2-second pieces instead, which can add up to 4 seconds per seizure.
  const lengthsBy = new Map<string, number[]>();
  for (const s of annotated) {
    const list = lengthsBy.get(s.patient) ?? [];
    list.push(num(s.duration_s));
    lengthsBy.set(s.patient, list);
  }
  const median = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };

  const charBy = new Map(chars.map((r) => [r.patient, r]));
  const persAt = (id: string, m: number) => {
    const r = pers.find((p) => p.held_out === id && num(p.minutes) === m);
    if (!r) throw new Error(`missing personalization row ${id} ${m}`);
    return r;
  };

  const patients: Patient[] = lopo.map((r) => {
    const c = charBy.get(r.held_out);
    if (!c) throw new Error(`missing characteristics for ${r.held_out}`);
    const seizures = num(c.n_events);
    const lengths = lengthsBy.get(r.held_out) ?? [];
    if (lengths.length !== seizures)
      throw new Error(`${r.held_out}: ${lengths.length} annotated seizures but ${seizures} in the experiment`);
    const caughtExact = num(r.event_sensitivity) * seizures;
    const caught = Math.round(caughtExact);
    if (Math.abs(caughtExact - caught) > 1e-6) throw new Error(`non-integer catch count for ${r.held_out}`);
    const p30 = persAt(r.held_out, 30);
    return {
      id: r.held_out,
      seizures,
      caught,
      missed: seizures - caught,
      minDurationS: Math.min(...lengths),
      medianDurationS: median(lengths),
      maxDurationS: Math.max(...lengths),
      seizureWindowPct: num(c.seizure_window_pct),
      f1: num(r.f1),
      falseAlarmsPerHour: num(r.false_alarms_per_hour),
      f1At30: num(p30.f1),
      falseAlarmsAt30: num(p30.false_alarms_per_hour),
    };
  });

  const proto = (name: string) => {
    const r = protocols.find((p) => p.protocol === name);
    if (!r) throw new Error(`missing protocol ${name}`);
    return r;
  };
  const shuffled = proto("random_shuffle");
  const later = proto("chronological");
  const lopoRow = proto("leave_one_patient_out");

  const caught = patients.reduce((a, p) => a + p.caught, 0);
  const total = patients.reduce((a, p) => a + p.seizures, 0);

  const tests: Record<TestId, TestResult> = {
    shuffled: {
      id: "shuffled",
      f1: num(shuffled.f1),
      falseAlarmsPerHour: num(shuffled.false_alarms_per_hour),
      catchShare: num(shuffled.event_sensitivity),
      caught: null,
      totalSeizures: null,
      f1Kind: "pooled",
    },
    later: {
      id: "later",
      f1: num(later.f1),
      falseAlarmsPerHour: num(later.false_alarms_per_hour),
      catchShare: num(later.event_sensitivity),
      caught: null,
      totalSeizures: null,
      f1Kind: "pooled",
    },
    newPatient: {
      id: "newPatient",
      f1: num(lopoRow.f1),
      falseAlarmsPerHour: num(lopoRow.false_alarms_per_hour),
      // The bar shows the total count share (51 of 62), never the per-patient average (86%).
      catchShare: caught / total,
      caught,
      totalSeizures: total,
      f1Kind: "average",
    },
  };

  const minutes = Array.from(new Set(pers.map((p) => num(p.minutes)))).sort((a, b) => a - b);
  const personalization = minutes.map((m) => {
    const rows = pers.filter((p) => num(p.minutes) === m);
    return {
      minutes: m,
      meanF1: mean(rows.map((r) => num(r.f1))),
      meanFalseAlarms: mean(rows.map((r) => num(r.false_alarms_per_hour))),
    };
  });

  const fas = patients.map((p) => p.falseAlarmsPerHour);
  const at30 = personalization.find((p) => p.minutes === 30);
  if (!at30) throw new Error("missing 30-minute personalization");
  return {
    tests,
    patients,
    falseAlarmRange: { min: Math.min(...fas), max: Math.max(...fas) },
    personalization,
    totals: {
      windows: chars.reduce((a, r) => a + num(r.n_windows), 0),
      seizureWindows: chars.reduce((a, r) => a + num(r.n_seizure_windows), 0),
      seizures: total,
      patients: patients.length,
    },
  };
}

/** Fixed decimals, no misleading rounding. */
export const fmt = (x: number, d: number) => x.toFixed(d);
