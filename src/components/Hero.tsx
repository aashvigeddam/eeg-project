import { LINKS } from "@/lib/links";
import HeroGlow from "./HeroGlow";

export default function Hero({ laterFa, newPatientFa }: { laterFa: string; newPatientFa: string }) {
  return (
    <header id="top" className="hero-sky on-dark relative overflow-hidden text-white">
      <HeroGlow />
      <div className="relative z-10 mx-auto flex min-h-[640px] max-w-column flex-col items-center px-5 pb-48 pt-40 text-center sm:min-h-[760px] sm:pb-64 sm:pt-48 lg:min-h-[min(100svh,880px)]">
        <h1 className="rise max-w-[16ch] text-4xl sm:text-5xl lg:text-6xl">
          Detecting seizures in EEG recordings
        </h1>
        <p
          className="rise mt-6 max-w-[34em] text-base text-white/75 sm:text-lg"
          style={{ animationDelay: "120ms" }}
        >
          I built a model that flags seizures in EEG, the brain’s electrical activity recorded from the
          scalp, and tested it three ways. It raised {laterFa} false alarms an hour on later
          recordings of patients it had already seen and an average of {newPatientFa} an hour on patients it had
          never seen.
        </p>
        <div className="rise mt-10 flex flex-wrap justify-center gap-3" style={{ animationDelay: "220ms" }}>
          <a
            href="#test"
            className="inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-medium text-night transition-colors hover:bg-mist"
          >
            See what happened
          </a>
          <a
            href={LINKS.paper}
            className="inline-flex h-12 items-center rounded-full border border-white/30 bg-night/45 px-6 text-sm font-medium text-white transition-colors hover:border-white/60 hover:bg-night/60"
          >
            Read the paper
          </a>
        </div>
      </div>
      <div id="horizon" className="horizon absolute inset-x-0 bottom-0 z-10 h-px bg-white" aria-hidden />
    </header>
  );
}
