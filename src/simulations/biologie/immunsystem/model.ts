/**
 * Immunsystem und Impfung: Schritte der Abwehr, Antigenformen, Vermehrung der B-Zelle,
 * Antikörpermengen (Richtwerte) und ein einfaches Modell der Ansteckung in einer Gruppe.
 */
import { seededRandom } from '../../../sim-core';

const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));

/* ---------- Ablauf der Abwehr ---------- */

export type StepId = 'wunde' | 'fressen' | 'zeigen' | 'helfer' | 'teilen' | 'antikoerper' | 'killer' | 'gedaechtnis';
/** Schritte 0 … 7 in der richtigen Reihenfolge */
export const STEPS: readonly StepId[] = ['wunde', 'fressen', 'zeigen', 'helfer', 'teilen', 'antikoerper', 'killer', 'gedaechtnis'];

export type CellId = 'haut' | 'virus' | 'koerper' | 'fress' | 'helfer' | 'killer' | 'bzelle' | 'plasma' | 'antikoerper' | 'memory';
/** wer im Schritt die Hauptrolle hat */
export const ACTOR: readonly CellId[] = ['virus', 'fress', 'fress', 'helfer', 'bzelle', 'plasma', 'killer', 'memory'];
/** ab welchem Schritt etwas im Bild zu sehen ist */
export const SINCE: Record<CellId, number> = { haut: 0, virus: 0, koerper: 0, fress: 1, helfer: 3, bzelle: 4, killer: 4, plasma: 5, antikoerper: 5, memory: 7 };

export type Defence = 'barriere' | 'angeboren' | 'erworben';
/** Teil der Abwehr je Schritt */
export const DEFENCE: readonly Defence[] = ['barriere', 'angeboren', 'angeboren', 'erworben', 'erworben', 'erworben', 'erworben', 'erworben'];

/* ---------- Antigen und Antikörper ---------- */

export type Shape = 'dreieck' | 'kreis' | 'quadrat' | 'gabel' | 'stern' | 'zacke' | 'fuenfeck' | 'schlitz';
/** die vier Antigenformen der Erreger A bis D */
export const ANTIGENS: readonly Shape[] = ['kreis', 'dreieck', 'quadrat', 'gabel'];
export const NAMES = ['A', 'B', 'C', 'D'] as const;
export const antigen = (ag: number): Shape => ANTIGENS[clamp(Math.round(ag), 1, 4) - 1]!;
/** Passt der Antikörper `ak` (1 … 4) zum Antigen `ag`? */
export const binds = (ak: number, ag: number): boolean => ak >= 1 && ak <= 4 && antigen(ak) === antigen(ag);

/** B-Zellen mit verschiedenen Rezeptoren, schon vor dem Kontakt vorhanden */
export const B_CELLS: readonly Shape[] = ['stern', 'dreieck', 'zacke', 'schlitz', 'kreis', 'fuenfeck', 'zacke', 'quadrat', 'fuenfeck', 'gabel', 'schlitz', 'stern'];
export const matchingCell = (ag: number): number => B_CELLS.indexOf(antigen(ag));

/* ---------- Vermehrung der passenden B-Zelle ---------- */

/** Modell: eine Teilung in 12 Stunden, nach 5 Tagen Ende der Vermehrung */
export const DIVISIONS_PER_DAY = 2;
export const CLONE_DAYS = 5;
export const TAG_MAX = 7;
export const divisions = (tag: number): number => Math.floor(clamp(tag, 0, CLONE_DAYS) * DIVISIONS_PER_DAY + 1e-9);
export const cloneCells = (tag: number): number => 2 ** divisions(tag);

/* ---------- Antikörpermenge ---------- */

export interface Response {
  /** ab diesem Tag sind Antikörper messbar */
  onset: number;
  /** Tag mit der größten Menge */
  peak: number;
  /** größte Menge (Erstreaktion = 1) */
  top: number;
}
export const PRIMARY: Response = { onset: 7, peak: 14, top: 1 };
export const SECONDARY: Response = { onset: 2, peak: 7, top: 100 };
/** Grenze, ab der Antikörper messbar sind (Modell) */
export const MEASURABLE = 0.1;
/** Halbwertszeit der Antikörper im Modell, in Tagen */
export const HALF_LIFE = 21;

/** Antikörpermenge `t` Tage nach einem Kontakt */
export function response(t: number, r: Response): number {
  if (t < r.onset - 1e-9) return 0;
  if (t <= r.peak) return MEASURABLE * (r.top / MEASURABLE) ** ((t - r.onset) / (r.peak - r.onset));
  return r.top * 0.5 ** ((t - r.peak) / HALF_LIFE);
}

export const T_END = 100;
export const T2_MIN = 21;
export const T2_MAX = 70;

/** Mengen gegen Erreger A und B am Tag `t`, zweiter Kontakt am Tag `t2` (`neu`: anderer Erreger) */
export function levels(t: number, t2: number, neu: boolean): { a: number; b: number } {
  return {
    a: response(t, PRIMARY) + (neu ? 0 : response(t - t2, SECONDARY)),
    b: neu ? response(t - t2, PRIMARY) : 0,
  };
}

/* ---------- Impfung: aktiv und passiv ---------- */

export const IMPF_DAYS = 84;
/** aktiv: Antikörper in Prozent des eigenen Höchstwerts */
export const activePct = (day: number): number => (100 * response(day, PRIMARY)) / PRIMARY.top;
/** passiv: Rest der gegebenen Antikörper in Prozent */
export const passivePct = (day: number): number => (day < 0 ? 0 : 100 * 0.5 ** (day / HALF_LIFE));
/** Gedächtniszellen nach aktiver Impfung, etwa ab dem Höchstwert */
export const hasMemory = (day: number): boolean => day >= PRIMARY.peak;

/* ---------- Schutz in der Gruppe ---------- */

export const PEOPLE = 200;
export const FIRST_CASES = 3;
/** Anteil der Immunen, ab dem sich ein Erreger im Mittel nicht mehr ausbreitet */
export const threshold = (r0: number): number => (r0 > 1 ? 1 - 1 / r0 : 0);
/** Ansteckungen je erkrankter Person, wenn ein Anteil q (0 … 1) immun ist */
export const rEff = (r0: number, q: number): number => r0 * (1 - q);

export interface Outbreak {
  immune: boolean[];
  /** Runde der Ansteckung je Person, −1 = nie angesteckt */
  round: number[];
  /** neue Ansteckungen je Runde; Runde 0 sind die ersten Fälle */
  fresh: number[];
  /** wer wen angesteckt hat (−1: erste Fälle oder nie) */
  from: number[];
  total: number;
}

/**
 * `quote` in Prozent. Jede angesteckte Person trifft in der nächsten Runde `r0` zufällige
 * andere (Nachkommastellen per Zufall) und ist danach selbst immun. Wer geimpft ist, steckt
 * sich im Modell nie an. Feste Saat: dieselben Werte ergeben dasselbe Bild.
 */
export function outbreak(quote: number, r0: number, seed: number): Outbreak {
  const rand = seededRandom(seed * 7919 + 13);
  const order = Array.from({ length: PEOPLE }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const count = Math.round((clamp(quote, 0, 100) / 100) * PEOPLE);
  const immune = new Array<boolean>(PEOPLE).fill(false);
  for (let i = 0; i < count; i++) immune[order[i]!] = true;
  const round = new Array<number>(PEOPLE).fill(-1);
  const from = new Array<number>(PEOPLE).fill(-1);
  // die ersten Fälle kommen vom anderen Ende der Reihenfolge
  let now = order.slice(count).reverse().slice(0, FIRST_CASES);
  for (const i of now) round[i] = 0;
  const fresh = [now.length];
  for (let k = 1; now.length > 0; k++) {
    const next: number[] = [];
    for (const i of now) {
      const meets = Math.floor(r0) + (rand() < r0 - Math.floor(r0) ? 1 : 0);
      for (let m = 0; m < meets; m++) {
        let j = Math.floor(rand() * (PEOPLE - 1));
        if (j >= i) j++;
        if (immune[j] || round[j] !== -1) continue;
        round[j] = k;
        from[j] = i;
        next.push(j);
      }
    }
    if (next.length) fresh.push(next.length);
    now = next;
  }
  return { immune, round, fresh, from, total: fresh.reduce((a, b) => a + b, 0) };
}

/* ---------- Reihenfolge legen ---------- */

export type CardId = 'eindringen' | 'fressen' | 'zeigen' | 'erkennen' | 'teilen' | 'bilden' | 'bleiben';
export const CARDS: readonly CardId[] = ['eindringen', 'fressen', 'zeigen', 'erkennen', 'teilen', 'bilden', 'bleiben'];

/** gemischte Karten; nie schon in der richtigen Reihenfolge */
export function shuffled(seed: number): CardId[] {
  const rand = seededRandom(seed * 31 + 5);
  const a = [...CARDS];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  if (a.every((x, i) => x === CARDS[i])) a.reverse();
  return a;
}
