// Illustration only: shows which 2-second pieces go to practice and which go to the test.
// Filled = practice, outlined = test. A bracket marks pieces that fall inside a seizure.

type Piece = { test: boolean; seizure: boolean };
type Strip = { label: string; pieces: Piece[] };

const strip = (n: number, test: (i: number) => boolean, seizure: [number, number] | null): Piece[] =>
  Array.from({ length: n }, (_, i) => ({
    test: test(i),
    seizure: seizure !== null && i >= seizure[0] && i <= seizure[1],
  }));

// A fixed, hand-picked one-in-five pattern so the drawing is stable between builds.
const SHUFFLED_TEST = new Set([2, 7, 10, 13, 19]);

const ROWS: { title: string; caption: string; strips: Strip[] }[] = [
  {
    title: "Shuffled",
    caption: "Pieces seconds apart, even inside one seizure, land on both sides.",
    strips: [{ label: "One recording", pieces: strip(24, (i) => SHUFFLED_TEST.has(i), [8, 14]) }],
  },
  {
    title: "Later recordings",
    caption: "The earlier recording is practice and the later one is the test. Same patient on both sides.",
    strips: [
      { label: "Earlier recording", pieces: strip(12, () => false, [4, 7]) },
      { label: "Later recording", pieces: strip(12, () => true, [6, 9]) },
    ],
  },
  {
    title: "New patient",
    caption: "Whole patients are kept apart. The test patient is never seen in practice.",
    strips: [
      { label: "Patient A", pieces: strip(6, () => false, [2, 3]) },
      { label: "Patient B", pieces: strip(6, () => false, null) },
      { label: "Patient C", pieces: strip(6, () => false, [3, 4]) },
      { label: "Patient D", pieces: strip(6, () => true, [1, 3]) },
    ],
  },
];

export default function SplitDiagram() {
  return (
    <figure className="rounded-[20px] border border-mist p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <figcaption className="text-sm font-medium text-night">Illustration, not real data</figcaption>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate">
          <li className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-[3px] bg-navy" aria-hidden /> Practice piece
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-[3px] border-[1.5px] border-muted bg-white" aria-hidden /> Test piece
          </li>
          <li className="flex items-center gap-2">
            <span className="h-2 w-5 border-x-[1.5px] border-t-[1.5px] border-night" aria-hidden /> Seizure
          </li>
        </ul>
      </div>

      <div className="mt-8 grid gap-9">
        {ROWS.map((row) => (
          <div key={row.title}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-base font-semibold text-night">{row.title}</h3>
              <p className="text-xs text-slate">{row.caption}</p>
            </div>
            <div className="mt-4 flex gap-3 sm:gap-4">
              {row.strips.map((s) => (
                <div key={s.label} className="min-w-0" style={{ flex: s.pieces.length }}>
                  <StripView pieces={s.pieces} />
                  <p className="mt-2 truncate text-xs text-slate">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}

function StripView({ pieces }: { pieces: Piece[] }) {
  const first = pieces.findIndex((p) => p.seizure);
  const last = pieces.length - 1 - [...pieces].reverse().findIndex((p) => p.seizure);
  const n = pieces.length;
  return (
    <div className="relative pt-3" aria-hidden>
      {first >= 0 && (
        <span
          className="absolute top-0 h-2 border-x-[1.5px] border-t-[1.5px] border-night"
          style={{ left: `${(first / n) * 100}%`, width: `${((last - first + 1) / n) * 100}%` }}
        />
      )}
      <div className="flex gap-[3px]">
        {pieces.map((p, i) => (
          <span
            key={i}
            className={`h-7 flex-1 rounded-[3px] sm:h-8 ${
              p.test ? "border-[1.5px] border-muted bg-white" : "bg-navy"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
