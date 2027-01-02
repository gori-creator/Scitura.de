/**
 * Rechnungen „Lebewesen im Klimawandel“: Futter zur rechten Zeit, Apfelblüte und Frost,
 * Lebensraum am Berg, Korallenbleiche, Borkenkäfer, Arten mit schrumpfendem Gebiet.
 */
import { seededRandom } from '../../../sim-core';

/** Mitteltemperatur eines Tages (1 … 365) in einem milden Tiefland in Mitteleuropa, um 1975; `plus`: Erwärmung in °C */
export const dayTemp = (d: number, plus: number): number => 8.2 + plus - 9.2 * Math.cos((2 * Math.PI * (d - 20)) / 365);

/* ---------- Futter zur rechten Zeit ---------- */
/** Tage ab 1. Mai; um 1985 fallen beide Gipfel auf den 2. Juni */
export const PEAK = 32;
export const SHIFT_MAX = 25;
export const WIDTH = 7;
export const CHICKS = 6;
export const bell = (x: number, mid: number): number => Math.exp(-((x - mid) ** 2) / (2 * WIDTH * WIDTH));
/** Anteil des Bedarfs, der gedeckt ist: Überlappung zweier gleicher Glockenkurven */
export const match = (food: number, birds: number): number => Math.exp(-((food - birds) ** 2) / (4 * WIDTH * WIDTH));
export const fed = (food: number, birds: number): number => Math.round(CHICKS * match(food, birds));

/* ---------- Apfelblüte ---------- */
export const BLOOM_BASE = 5;
/** Wärmesumme bis zur Blüte, geeicht auf den 8. Mai (Mittel 1961–1990) */
export const HEAT = Array.from({ length: 128 }, (_, i) => Math.max(0, dayTemp(i + 1, 0) - BLOOM_BASE)).reduce((a, b) => a + b, 0);
export function bloomDay(plus: number, noise: (d: number) => number = () => 0): number {
  let s = 0;
  for (let d = 1; d <= 200; d++) {
    s += Math.max(0, dayTemp(d, plus) + noise(d) - BLOOM_BASE);
    if (s >= HEAT - 1e-9) return d;
  }
  return 200;
}
export const BLOOM_DAYS = 10;
/** unter dieser Nachttemperatur erfrieren offene Blüten (Richtwert) */
export const FROST = -2;
export interface Year {
  bloom: number;
  /** tiefste Temperatur der Nacht, Index = Tag */
  night: number[];
  hit: boolean;
}
/** Wetter eines ausgedachten Jahres: Schwankung um die Mitteltemperatur, warme und kalte Abschnitte halten an */
export function year(no: number, plus: number): Year {
  const r = seededRandom(no * 6151 + 17);
  const dev = [0];
  for (let d = 1; d <= 200; d++) dev.push(0.78 * dev[d - 1]! + (r() + r() + r() - 1.5) * 3.9);
  const night = Array.from({ length: 201 }, (_, d) => dayTemp(d, plus) + dev[d]! - 5.5);
  const bloom = bloomDay(plus, (d) => dev[d]!);
  let hit = false;
  for (let d = bloom; d < bloom + BLOOM_DAYS; d++) if (night[d]! < FROST) hit = true;
  return { bloom, night, hit };
}
export const YEARS = 100;
export const frostYears = (plus: number): number => {
  let n = 0;
  for (let k = 1; k <= YEARS; k++) if (year(k, plus).hit) n++;
  return n;
};

/* ---------- Am Berg ---------- */
/** obere Grenze der mittleren Julitemperatur für das Alpenschneehuhn */
export const JULY_LIMIT = 11;
export const LAPSE = 0.6;
/** Höhe (m), ab der es im Juli kühl genug ist */
export const lowerEdge = (plus: number): number => 2000 + (plus / LAPSE) * 100;
export const PEAKS = [2500, 3000, 3500] as const;
/** Anteil der heutigen Fläche über der Grenze; Berg als Kegel: Fläche wächst mit dem Quadrat des Abstands vom Gipfel */
export const areaLeft = (top: number, plus: number): number => (Math.max(0, top - lowerEdge(plus)) / (top - lowerEdge(0))) ** 2;

/* ---------- Korallen ---------- */
export const WEEKS = 12;
/** Gradwochen nach NOAA: zählt erst ab 1 °C über dem wärmsten Monatsmittel */
export const heatWeeks = (over: number, weeks: number): number => (over >= 1 - 1e-9 ? over * weeks : 0);
export type Reef = 'gesund' | 'stress' | 'bleiche' | 'tod';
export const reef = (dhw: number): Reef => (dhw >= 8 ? 'tod' : dhw >= 4 ? 'bleiche' : dhw > 0 ? 'stress' : 'gesund');
/** nach dem Abkühlen: ohne Absterben nehmen die Polypen wieder Algen auf */
export const recovers = (dhw: number): boolean => dhw < 8;
/** Modell: Anteil der Algen, die noch in den Polypen leben */
export const algae = (dhw: number): number => Math.max(0.05, 1 - dhw / 6);

/* ---------- Borkenkäfer ---------- */
/** Wärmesumme einer Generation und Schwelle (Modell PHENIPS) */
export const BROOD = 557;
export const BROOD_BASE = 8.3;
/** letzte Anlage einer Brut: Tageslänge unter 14,5 h, etwa 12. August */
export const LAST_BROOD = 224;
export const SEASON_END = 304;
/** Schwärmbeginn: 140 Gradtage der Tageshöchstwerte ab 1. April und mindestens 16,5 °C */
export function swarm(plus: number): number {
  let s = 0;
  for (let d = 91; d < SEASON_END; d++) {
    const top = dayTemp(d, plus) + 5;
    s += Math.max(0, top - BROOD_BASE);
    if (s >= 140 && top >= 16.5) return d;
  }
  return SEASON_END;
}
/** Beginn jeder Brut und Ende, falls sie fertig wird */
export function broods(plus: number): { from: number; to: number | null }[] {
  const out: { from: number; to: number | null }[] = [];
  let d = swarm(plus);
  while (d <= LAST_BROOD) {
    let s = 0;
    let e = d;
    while (s < BROOD && e <= SEASON_END) s += Math.max(0, dayTemp(e++, plus) + 1 - BROOD_BASE);
    out.push({ from: d, to: s >= BROOD ? e : null });
    d = e;
  }
  return out;
}
export const generations = (plus: number): number => broods(plus).filter((b) => b.to !== null).length;
/** Modell: Vermehrung je Generation; feuchte Fichten wehren mit Harz ab */
export const factor = (dry: boolean): number => (dry ? 8 : 2);
export const START_BEETLES = 1000;
export const beetles = (plus: number, dry: boolean): number => START_BEETLES * factor(dry) ** generations(plus);
export const TREES = 60;
/** Modell: 11 000 neue Käfer bringen einen Baum zum Absterben */
export const deadTrees = (plus: number, dry: boolean, mixedForest = false): number => {
  const all = Math.min(TREES, Math.floor((beetles(plus, dry) - START_BEETLES) / 11000));
  // im Mischwald ist nur jeder dritte Baum eine Fichte, die Käfer finden entsprechend weniger
  return mixedForest ? Math.floor(all / 3) : all;
};
export const spruces = (mixedForest: boolean): number => (mixedForest ? TREES / 3 : TREES);

/* ---------- Arten ---------- */
export const LEVELS = ['1.5', '2', '3.2'] as const;
export type LevelKey = (typeof LEVELS)[number];
export const KINDS_OF_LIFE = ['insekten', 'pflanzen', 'wirbeltiere'] as const;
export type Life = (typeof KINDS_OF_LIFE)[number];
/** Anteil der Arten (%), die mehr als die Hälfte ihres klimatisch möglichen Gebiets verlieren (Warren u. a. 2018, IPCC 2018) */
export const LOSS: Record<LevelKey, Record<Life, number>> = {
  '1.5': { insekten: 6, pflanzen: 8, wirbeltiere: 4 },
  '2': { insekten: 18, pflanzen: 16, wirbeltiere: 8 },
  '3.2': { insekten: 49, pflanzen: 44, wirbeltiere: 26 },
};
