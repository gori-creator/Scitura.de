/** Gemeinsame Typen und Beispielprozesse. Alle Werte sind erfunden. */
export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export const NAMES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export const MIN_PROCS = 2;
export const MAX_PROCS = NAMES.length;

/** [Ankunft, Rechenzeit, Priorität] */
export type Row = readonly [number, number, number];

/** Startwerte der Regler; die ersten vier sind das Lehrbuchbeispiel. */
export const DEFAULT_ROWS: readonly Row[] = [
  [0, 5, 3],
  [1, 3, 1],
  [2, 8, 4],
  [3, 2, 2],
  [4, 4, 3],
  [5, 3, 5],
];

/** Werte für die Regler aus einer Prozessliste (für Beispiele und Links). */
export function rowValues(rows: readonly Row[]): Record<string, number> {
  const out: Record<string, number> = { n: rows.length };
  rows.forEach(([a, b, p], i) => {
    out[`a${i + 1}`] = a;
    out[`b${i + 1}`] = b;
    out[`p${i + 1}`] = p;
  });
  return out;
}

export const ALG_NAMES: Record<string, string> = {
  fcfs: 'First Come First Served',
  sjf: 'Shortest Job First',
  srtf: 'Shortest Remaining Time First',
  rr: 'Round Robin',
  prio: 'Priority Scheduling',
};
export const ALG_SHORT: Record<string, string> = { fcfs: 'FCFS', sjf: 'SJF', srtf: 'SRTF', rr: 'RR', prio: 'Priority' };
