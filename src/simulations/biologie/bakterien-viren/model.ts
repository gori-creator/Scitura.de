/** Rechenmodelle „Bakterien und Viren“. Alle Werte sind Modellwerte, ohne Zeichnen. */
import { seededRandom } from '../../../sim-core';

/* ---------- Größen (µm, gerundete Lehrbuchwerte) ---------- */
export const SIZE = { zelle: 20, bakterium: 2, virus: 0.1 } as const;

/* ---------- Wachstum ---------- */
export const T_END = 24;
export const N0 = 100;
export const N_MAX = 1e9;
/** kürzeste Verdopplungszeit in Minuten (bei 37 °C) */
export const GEN_MIN = 20;
const LAG = 1;
const STILL_UNTIL = 16;
const HALF_DEATH = 2;
/** Ende der Vermehrungsphase in „Modellstunden“ (bei 37 °C gleich den Stunden) */
export const EXP_END = LAG + Math.log2(N_MAX / N0) * (GEN_MIN / 60);

/** Tempo im Verhältnis zu 37 °C: Kurve nach Ratkowsky unterhalb, fallend bis 46 °C darüber */
export function rate(temp: number): number {
  if (temp <= 7 || temp >= 46) return 0;
  return temp <= 37 ? ((temp - 7) / 30) ** 2 : 1 - ((temp - 37) / 9) ** 2;
}

/** Verdopplungszeit in Minuten; `null`: keine Vermehrung */
export function doubling(temp: number): number | null {
  const r = rate(temp);
  return r > 0 ? GEN_MIN / r : null;
}

export type Phase = 'anlauf' | 'teilung' | 'stillstand' | 'absterben' | 'ruhe';

export function phase(t: number, temp: number): Phase {
  const r = rate(temp);
  if (r <= 0) return 'ruhe';
  const u = t * r;
  return u < LAG ? 'anlauf' : u < EXP_END ? 'teilung' : u < STILL_UNTIL ? 'stillstand' : 'absterben';
}

/** lebende Bakterien nach `t` Stunden */
export function count(t: number, temp: number): number {
  const u = t * rate(temp);
  if (u <= LAG) return N0;
  if (u <= EXP_END) return N0 * 2 ** (((u - LAG) * 60) / GEN_MIN);
  if (u <= STILL_UNTIL) return N_MAX;
  return N_MAX * 0.5 ** ((u - STILL_UNTIL) / HALF_DEATH);
}

/** Teilungen ohne Grenze: 2 hoch (Minuten durch Verdopplungszeit) */
export const divide = (minutes: number, gen = GEN_MIN): number => 2 ** Math.floor(minutes / gen);

/* ---------- Virus ---------- */
export const STEPS = ['andocken', 'eindringen', 'umsteuern', 'bauteile', 'zusammenbau', 'freisetzen'] as const;
export type Step = (typeof STEPS)[number];

/* ---------- Antibiotikum ---------- */
export const DAYS = 10;
export const CAP = 200;
export const START_S = 190;
/** Vermehrung je Tag */
export const GROWTH = 2;
/** Anteil der empfindlichen Bakterien, den das Antibiotikum je Tag abtötet */
export const KILL = 0.9;
/** fester Anteil, den die Abwehr des Körpers je Tag entfernt */
export const DEFENCE = 0.3;

export interface Day {
  s: number;
  r: number;
}

/** wenige resistente Bakterien zu Beginn, abhängig vom Versuch */
export const startResistant = (seed: number): number => 2 + Math.floor(seededRandom(seed * 104729 + 7)() * 7);

/** Verlauf über `DAYS` Tage; Antibiotikum an den Tagen 1 bis `stop` (ganze Bakterien je Tag) */
export function course(seed: number, stop: number): Day[] {
  let s = START_S;
  let r = startResistant(seed);
  const out: Day[] = [{ s, r }];
  for (let d = 1; d <= DAYS; d++) {
    s *= GROWTH;
    r *= GROWTH;
    if (d <= stop) s *= 1 - KILL;
    s *= 1 - DEFENCE;
    r *= 1 - DEFENCE;
    const k = Math.min(1, CAP / (s + r));
    s *= k;
    r *= k;
    if (s < 0.5) s = 0;
    out.push({ s, r });
  }
  return out;
}

export const share = (d: Day): number => {
  const s = Math.round(d.s);
  const r = Math.round(d.r);
  return s + r ? r / (s + r) : 0;
};

/** Viren im Körper (Modell): das Antibiotikum ändert daran nichts */
export const virusLoad = (day: number): number => Math.round(10 + 190 * Math.exp(-(((day - 4) / 2.2) ** 2)));

/* ---------- Ausbreitung ---------- */
export const effective = (r0: number, immune: number): number => r0 * (1 - immune / 100);
/** Anteil Immuner, ab dem jede Runde kleiner wird: 1 − 1/R₀ */
export const threshold = (r0: number): number => (r0 > 1 ? 1 - 1 / r0 : 0);
/** erwartete Neuangesteckte in den Runden 0 bis n, beginnend mit einer Person */
export const rounds = (r0: number, immune: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => effective(r0, immune) ** i);

/* ---------- Nützlich oder nicht ---------- */
export const EXAMPLES = ['darm', 'joghurt', 'boden', 'knoellchen', 'klaer', 'haut', 'karies', 'salmonellen'] as const;
export type Example = (typeof EXAMPLES)[number];
export const HARMFUL: readonly Example[] = ['karies', 'salmonellen'];
