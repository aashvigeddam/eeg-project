// Fails the build if any computed number differs from the figures the site states.
import { loadSiteData } from "../src/lib/load";

const d = loadSiteData();
const problems: string[] = [];
const check = (label: string, got: string, want: string) => {
  if (got !== want) problems.push(`${label}: got ${got}, expected ${want}`);
  else console.log(`ok  ${label} = ${got}`);
};

const t = d.tests;
check("shuffled F1", t.shuffled.f1.toFixed(3), "0.849");
check("shuffled false alarms/hr", t.shuffled.falseAlarmsPerHour.toFixed(1), "3.0");
check("shuffled catch share", t.shuffled.catchShare.toFixed(2), "1.00");
check("later F1", t.later.f1.toFixed(3), "0.702");
check("later false alarms/hr", t.later.falseAlarmsPerHour.toFixed(1), "7.6");
check("later catch share", t.later.catchShare.toFixed(2), "1.00");
check("new-patient average F1", t.newPatient.f1.toFixed(3), "0.244");
check("new-patient average false alarms/hr", t.newPatient.falseAlarmsPerHour.toFixed(1), "47.0");
check("new-patient seizures caught", `${t.newPatient.caught} of ${t.newPatient.totalSeizures}`, "51 of 62");
check("false alarm range", `${d.falseAlarmRange.min.toFixed(1)} to ${d.falseAlarmRange.max.toFixed(0)}`, "0.4 to 181");

const p30 = d.personalization.find((p) => p.minutes === 30)!;
check("average false alarms/hr after 30 min", p30.meanFalseAlarms.toFixed(1), "18.0");
check(
  "average F1 at 0/1/5/15/30 min",
  d.personalization.map((p) => p.meanF1.toFixed(3)).join(", "),
  "0.244, 0.263, 0.286, 0.337, 0.366",
);
check("two-second pieces", d.totals.windows.toLocaleString("en-US"), "193,574");
check("seizure share of pieces", `${((d.totals.seizureWindows / d.totals.windows) * 100).toFixed(2)}%`, "1.05%");
check("patients", String(d.totals.patients), "10");

const chb14 = d.patients.find((p) => p.id === "chb14")!;
const missed = d.patients.reduce((a, p) => a + p.missed, 0);
check("misses from chb14", `${chb14.missed} of ${missed}`, "8 of 11");
check("chb14 seizure lengths", `${chb14.minDurationS} to ${chb14.maxDurationS} s`, "14 to 41 s");
check("chb14 median seizure", `${chb14.medianDurationS} s`, "20 s");
check("hero: later-recordings false alarms/hr", t.later.falseAlarmsPerHour.toFixed(1), "7.6");

const byBaseline = [...d.patients].sort((a, b) => b.falseAlarmsPerHour - a.falseAlarmsPerHour);
const top5Improved = byBaseline.slice(0, 5).every((p) => p.falseAlarmsAt30 < p.falseAlarmsPerHour);
check("five highest-alarm patients all improved", String(top5Improved), "true");
const restMaxChange = Math.max(...byBaseline.slice(5).map((p) => Math.abs(p.falseAlarmsAt30 - p.falseAlarmsPerHour)));
check("other five changed by under 0.5/hr", String(restMaxChange < 0.5), "true");

const others = d.patients.filter((p) => p.id !== "chb14");
check("every other patient missed at most one", String(others.every((p) => p.missed <= 1)), "true");
check("other five started at 10 or fewer an hour", String(byBaseline.slice(5).every((p) => p.falseAlarmsPerHour <= 10)), "true");
check("seconds between false alarms (new patient)", String(Math.round(3600 / t.newPatient.falseAlarmsPerHour)), "77");

if (problems.length) {
  console.error("\nNUMBER CHECK FAILED\n" + problems.join("\n"));
  process.exit(1);
}
console.log(`\nAll ${d.patients.length} patients loaded, every stated number matches the CSVs.`);
