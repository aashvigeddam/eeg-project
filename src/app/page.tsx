import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import TestPanel from "@/components/TestPanel";
import SplitDiagram from "@/components/SplitDiagram";
import PatientChart from "@/components/PatientChart";
import { BeforeAfter, F1Curve } from "@/components/FixCharts";
import { loadSiteData } from "@/lib/load";
import { LINKS } from "@/lib/links";

const NAV = [
  { href: "#test", label: "Tests", mobile: true },
  { href: "#why", label: "Why" },
  { href: "#patients", label: "Patients", mobile: true },
  { href: "#fix", label: "Fix", mobile: true },
  { href: "#method", label: "Method" },
];

export default function Page() {
  const d = loadSiteData();
  const t = d.tests;
  const chb14 = d.patients.find((p) => p.id === "chb14")!;
  const missed = d.patients.reduce((a, p) => a + p.missed, 0);
  const at30 = d.personalization.find((p) => p.minutes === 30)!;
  const lowest = d.patients.reduce((a, p) => (p.falseAlarmsPerHour < a.falseAlarmsPerHour ? p : a));
  const highest = d.patients.reduce((a, p) => (p.falseAlarmsPerHour > a.falseAlarmsPerHour ? p : a));
  const secondsPerAlarm = Math.round(3600 / t.newPatient.falseAlarmsPerHour);

  return (
    <>
      <Nav links={NAV} />
      <Hero
        laterFa={t.later.falseAlarmsPerHour.toFixed(1)}
        newPatientFa={t.newPatient.falseAlarmsPerHour.toFixed(0)}
      />

      <main className="mx-auto max-w-column border-x border-mist">
        {/* 2. Main panel */}
        <section id="test" className="px-5 pb-24 pt-20 sm:px-10 sm:pb-32 sm:pt-28 lg:px-14">
          <div className="max-w-[40rem]">
            <h2 className="text-2xl font-semibold text-night sm:text-3xl">Try the three tests</h2>
            <p className="mt-5 text-base text-slate sm:text-lg">
              All three tests use the same recordings, measurements and detector. I changed only which pieces of
              recording the detector practiced on and which it was tested on.
            </p>
          </div>
          <div className="mt-12 sm:mt-16">
            <TestPanel
              tests={t}
              faRange={{ min: d.falseAlarmRange.min.toFixed(1), max: d.falseAlarmRange.max.toFixed(0) }}
            />
          </div>
        </section>

        {/* 3. Why the tests disagree */}
        <section id="why" className="border-t border-mist px-5 py-20 sm:px-10 sm:py-24 lg:px-14">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div className="max-w-[36rem]">
              <h2 className="text-2xl font-semibold text-night sm:text-3xl">Why the tests disagree</h2>
              <div className="mt-6 space-y-5 text-base text-slate">
                <p>
                  If the detector is a student and the test is an exam, shuffling is like studying from an answer key
                  whose questions are nearly the same as the ones on the exam.
                </p>
                <p>
                  I cut each recording into 2&#8209;second pieces. Two pieces cut seconds apart from the same seizure look
                  almost identical, so when one lands in practice and its neighbor lands in the test, the detector has
                  already seen something very close to the answer.
                </p>
                <p>
                  Testing on later recordings is fairer, but the detector still knows each patient. Testing on a new
                  patient is closest to how a detector would be used in a hospital, and it is the test where the score
                  dropped the most.
                </p>
              </div>
            </div>
            <SplitDiagram />
          </div>
        </section>

        {/* 4. Each patient */}
        <section id="patients" className="border-t border-mist px-5 py-20 sm:px-10 sm:py-24 lg:px-14">
          <div className="max-w-[44rem]">
            <h2 className="tnum text-2xl font-semibold text-night sm:text-3xl">
              It caught {t.newPatient.caught} of {t.newPatient.totalSeizures} seizures in patients it had never seen.
            </h2>
            <p className="mt-5 text-base text-slate">
              Each of the ten patients took a turn as the new patient. False alarms ranged from{" "}
              {d.falseAlarmRange.min.toFixed(1)} an hour for {lowest.id} to {d.falseAlarmRange.max.toFixed(0)} an hour
              for {highest.id}, and the {t.newPatient.falseAlarmsPerHour.toFixed(0)} in the panel above is the average
              of these ten. Select a patient to see their details.
            </p>
          </div>
          <div className="mt-12">
            <PatientChart patients={d.patients} />
          </div>
          <p className="mt-8 max-w-[44rem] text-base text-night">
            {chb14.missed} of the {missed} missed seizures came from one patient, {chb14.id}, whose seizures were all
            short: {chb14.minDurationS} to {chb14.maxDurationS} seconds. Every other patient had at most one miss.
          </p>
        </section>

        {/* 5. Can it be fixed? */}
        <section id="fix" className="border-t border-mist px-5 py-20 sm:px-10 sm:py-24 lg:px-14">
          <div className="max-w-[44rem]">
            <h2 className="text-2xl font-semibold text-night sm:text-3xl">Can it be fixed?</h2>
            <p className="mt-5 text-base text-slate">
              One fix I tested was to give the detector some of the new patient’s own recordings, already labeled with
              where the seizures are, before testing it on the rest. Adding 30 minutes cut false alarms from{" "}
              {t.newPatient.falseAlarmsPerHour.toFixed(0)} to {at30.meanFalseAlarms.toFixed(0)} an hour on average.
            </p>
            <p className="mt-4 text-base text-slate">
              The five patients with the most false alarms all improved. The other five, who already had 10 or fewer
              an hour, each changed by less than 0.5 an hour.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-6">
            <BeforeAfter patients={d.patients} />
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
              <F1Curve points={d.personalization} />
              <div className="max-w-[36rem] space-y-4 text-base text-slate lg:pt-8">
                <p>
                  Average F1 rose from {t.newPatient.f1.toFixed(3)} with none of the patient’s own data to{" "}
                  {at30.meanF1.toFixed(3)} after 30 minutes.
                </p>
                <p>
                  The curve was still rising at 30 minutes, the most I tested, so I don’t know where it levels off.
                  These F1 scores are averages of the ten patients.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. What it means */}
        <section id="meaning" className="border-t border-mist px-5 py-24 sm:px-10 sm:py-36 lg:px-14">
          <h2 className="max-w-[22ch] text-3xl font-semibold text-night sm:text-4xl">
            When someone says a medical AI works, ask who it was tested on.
          </h2>
          <div className="mt-8 max-w-[40rem] space-y-4 text-lg text-slate">
            <p>
              The detector and its settings were the same in every test. On later recordings of patients it had already seen, it
              raised {t.later.falseAlarmsPerHour.toFixed(1)} false alarms an hour. On patients it had never seen, it averaged{" "}
              {t.newPatient.falseAlarmsPerHour.toFixed(0)} an hour, about one every {secondsPerAlarm} seconds.
            </p>
          </div>
        </section>

        {/* 7. How I did it */}
        <section id="method" className="border-t border-mist px-5 py-20 sm:px-10 sm:py-24 lg:px-14">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <h2 className="text-2xl font-semibold text-night sm:text-3xl">How I did it</h2>
            <div>
              <ol className="tnum grid list-decimal gap-4 pl-5 text-base text-slate marker:text-muted">
                <li>
                  I used scalp EEG from {d.totals.patients} children with epilepsy in CHB-MIT, a public dataset: 64
                  recordings in all.
                </li>
                <li>
                  I cut every recording into 2&#8209;second pieces, {d.totals.windows.toLocaleString("en-US")} in total.
                  About 1% of them ({d.totals.seizureWindows.toLocaleString("en-US")}) contain part of a seizure.
                </li>
                <li>
                  For each piece I computed 180 measurements, such as how much the signal swings and how much energy
                  sits in each frequency band.
                </li>
                <li>
                  I trained one detector, a LightGBM model (a common machine learning method that combines many small
                  decision trees), and kept its settings the same for every test.
                </li>
                <li>
                  The only thing I changed was the split: which pieces the detector practiced on and which it was tested
                  on.
                </li>
              </ol>
              <div className="mt-10 rounded-[20px] bg-wash p-6 sm:p-8">
                <h3 className="text-base font-semibold text-night">The download problem</h3>
                <p className="mt-3 text-base text-slate">
                  My first download silently cut 23 of the 64 files short. I caught it when two patients came out with
                  about 30 minutes of recording each instead of many hours. I checked every file’s size against the size
                  PhysioNet reported, downloaded the short ones again, and recomputed everything. Every number on this page
                  comes from the corrected run.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Where it falls short */}
        <section id="limits" className="border-t border-mist px-5 py-20 sm:px-10 sm:py-24 lg:px-14">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <h2 className="text-2xl font-semibold text-night sm:text-3xl">Where it falls short</h2>
            <div className="max-w-[40rem] space-y-4 text-base text-slate">
              <p>
                This is ten patients, one dataset and one type of model. Another kind of model would likely give different
                numbers. The leak comes from how a shuffled split divides the data, not from the model, so I expect it
                to affect other models too, but I haven’t tested that.
              </p>
              <p>
                The patterns between patients, such as short seizures being harder to catch, come from only ten people.
                Treat them as hypotheses to test on more patients.
              </p>
              <p className="text-night">
                This is a research project. It is not a medical device, and nothing here is medical advice.
              </p>
            </div>
          </div>
        </section>

        {/* 9. Data and code */}
        <section id="data" className="border-t border-mist px-5 py-16 sm:px-10 sm:py-20 lg:px-14">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <h2 className="text-2xl font-semibold text-night sm:text-3xl">Data and code</h2>
            <div>
              <ul className="flex flex-wrap gap-3">
                {[
                  { href: LINKS.repo, label: "Code on GitHub" },
                  { href: LINKS.paper, label: "Read the paper" },
                  { href: LINKS.dataset, label: "CHB-MIT on PhysioNet" },
                ].map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      className="inline-flex h-11 items-center rounded-full border border-mist px-5 text-sm font-medium text-night transition-colors hover:border-navy"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-sm text-slate">
                Dataset: Guttag, J. (2010). CHB-MIT Scalp EEG Database. PhysioNet.{" "}
                <a href={LINKS.datasetDoi} className="text-night underline decoration-mist underline-offset-4 hover:decoration-navy">
                  https://doi.org/10.13026/C2K01R
                </a>
                . Used under the Open Data Commons Attribution License v1.0. The site redistributes none of the
                recordings, only results computed from them.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-mist">
        <div className="mx-auto flex max-w-column items-center justify-between gap-4 border-x border-mist px-5 py-5 text-sm text-slate sm:px-10 lg:px-14">
          <a href={LINKS.author} className="inline-block py-3 font-medium text-night hover:text-navy">
            Aashvi Geddam
          </a>
          <a href={LINKS.repo} className="inline-block py-3 hover:text-night">
            Code on GitHub
          </a>
        </div>
      </footer>
    </>
  );
}
