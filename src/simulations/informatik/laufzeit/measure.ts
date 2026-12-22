/**
 * Zeit messen: dieselbe Rechnung für wachsendes n auf dem eigenen Gerät.
 * Läuft nur auf Knopfdruck; die Werte stehen nie im Link und in keinem Test
 * (dort wird eine künstliche Uhr eingesetzt).
 */
export const MEASURES = ['schleife', 'nhalb', 'paare'] as const;
export type MeasureId = (typeof MEASURES)[number];

/** Die Rechnungen geben ihr Ergebnis zurück, damit der Browser sie nicht wegkürzt. */
export const JOBS: Record<MeasureId, (n: number) => number> = {
  schleife: (n) => {
    let s = 0;
    for (let i = 1; i <= n; i++) s = (s + i) % 1000003;
    return s;
  },
  nhalb: (n) => {
    let s = 0;
    for (let i = 0; i < n; i++) for (let k = n; k > 1; k = k >> 1) s = (s + k) % 1000003;
    return s;
  },
  paare: (n) => {
    let s = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) s = (s + 1) % 1000003;
    return s;
  },
};
/** Größen: jede doppelt so groß wie die davor. */
export const SIZES: Record<MeasureId, readonly number[]> = {
  schleife: [50000, 100000, 200000, 400000],
  nhalb: [4000, 8000, 16000, 32000],
  paare: [500, 1000, 2000, 4000],
};
/** Kürzeste Dauer je Messung in Millisekunden; kurze Rechnungen laufen mehrfach. */
const LEAST = 4;
const WARM_UP = 6;
const MOST_ROUNDS = 60;

/** Zeit je Lauf in Millisekunden für jede Größe. */
export function measure(id: MeasureId, now: () => number): number[] {
  let sink = 0;
  // Aufwärmen: Beim ersten Lauf übersetzt der Browser das Programm noch
  const warm = now();
  for (let i = 0; i < 40 && now() - warm < WARM_UP; i++) sink += JOBS[id](SIZES[id][0]!);
  const times = SIZES[id].map((n) => {
    const start = now();
    let rounds = 0;
    let took: number;
    do {
      sink += JOBS[id](n);
      rounds++;
      took = now() - start;
    } while (took < LEAST && rounds < MOST_ROUNDS);
    return took / rounds;
  });
  return Number.isFinite(sink) ? times : [];
}
