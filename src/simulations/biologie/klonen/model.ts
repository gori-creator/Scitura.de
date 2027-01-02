/** Rechenmodell: Vermehrung in Runden, Anfälligkeit im Beet, Klonschaf, Erbgutvergleich, Zellteilung, Waage. */
import { seededRandom } from '../../../sim-core';

/* ---------- Pflanzen ---------- */
/** neue Pflanzen (Knollen, Gläser) je Mutterpflanze und Runde; Modellwerte */
export const FACTOR = [3, 8, 4] as const;
export const ROUNDS = 4;
export const count = (kind: number, rounds: number): number => (FACTOR[kind] ?? 3) ** rounds;
/** so viele zeigt das Beet höchstens */
export const SHOWN = 81;
/** Erbguttypen 0 bis 4; die Krankheit befällt Typ 0 (die Mutterpflanze) und Typ 3 */
export const TYPES = 5;
export const falls = (type: number): boolean => type === 0 || type === 3;
/** Erbguttypen im Beet: Ableger alle gleich, Sämlinge gemischt */
export function bed(kind: number, rounds: number, seeds: boolean): number[] {
  const n = Math.min(SHOWN, count(kind, rounds));
  const r = seededRandom(90 + kind);
  return Array.from({ length: n }, () => (seeds ? Math.floor(r() * TYPES) % TYPES : 0));
}

/* ---------- Klonschaf ---------- */
/** Rasse 0: weißer Kopf, 1: schwarzer Kopf. Das Aussehen folgt dem Kern, nicht Eizelle oder Leihmutter. */
export const lamb = (nucleus: number, _egg: number, _carrier: number): number => nucleus;
export const STEPS = 5;
/** Zahlen zu Dolly */
export const DOLLY = { transfers: 277, embryos: 29, lambs: 1 } as const;

/* ---------- Vergleich ---------- */
/** je Paar: Kern-DNA, Mitochondrien, Mutterleib und Geburt gleich? */
export const SAME = [
  [true, false, false],
  [true, true, true],
  [false, true, false],
] as const;
/** Farbe der sechs Chromosomen (drei Paare) beider Tiere: 0 und 1 vom Vater, 2 und 3 von der Mutter */
export const CHROMOSOMES: readonly (readonly [readonly number[], readonly number[]])[] = [
  [
    [0, 2, 1, 3, 0, 3],
    [0, 2, 1, 3, 0, 3],
  ],
  [
    [1, 2, 0, 2, 1, 3],
    [1, 2, 0, 2, 1, 3],
  ],
  [
    [0, 2, 1, 3, 0, 3],
    [1, 2, 1, 2, 0, 2],
  ],
];
export const shared = (pair: number): number => {
  const [a, b] = CHROMOSOMES[pair]!;
  return a.filter((c, i) => c === b[i]).length;
};
export function withTip(tips: string, i: number, key: string): string {
  const a = tips.padEnd(3, '-').slice(0, 3).split('');
  a[i] = key;
  return a.join('');
}
/** richtig, falsch oder noch offen (`null`) */
export function tipOk(tips: string, pair: number, i: number): boolean | null {
  const k = tips[i];
  return k === 'g' || k === 'v' ? (k === 'g') === SAME[pair]![i] : null;
}

/* ---------- Künstliche Befruchtung ---------- */
export const DAYS = 5;
/** Zellen des Embryos am Tag 1 bis 5 (gerundete Richtwerte) */
export const CELLS = [1, 4, 8, 32, 100] as const;
export const cellsAt = (day: number): number => CELLS[Math.min(DAYS, Math.max(1, Math.round(day))) - 1]!;
/** Zahl der Vorkerne in den drei Eizellen unter dem Mikroskop; befruchtet heißt: genau zwei */
export const PRONUCLEI = [1, 2, 0] as const;
export const fertilised = (i: number): boolean => PRONUCLEI[i] === 2;

/* ---------- Abwägen ---------- */
/** Gewichte 0 bis 3: Stelle 0 bis 2 dafür, 3 bis 5 dagegen */
export const weightAt = (k: string, i: number): number => Math.min(3, Math.max(0, Number(k[i]) || 0));
export function nextWeight(k: string, i: number): string {
  const a = Array.from({ length: 6 }, (_, j) => weightAt(k, j));
  a[i] = (a[i]! + 1) % 4;
  return a.join('');
}
export const side = (k: string, contra: boolean): number => [0, 1, 2].reduce((s, i) => s + weightAt(k, i + (contra ? 3 : 0)), 0);
/** Neigung des Balkens von −1 (dafür) bis 1 (dagegen) */
export const lean = (k: string): number => Math.max(-1, Math.min(1, (side(k, true) - side(k, false)) / 6));
