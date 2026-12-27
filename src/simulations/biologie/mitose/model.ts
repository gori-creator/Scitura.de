/**
 * Mitose und Zellzyklus: Zeitleiste, Zählwerte, DNA-Gehalt, Lage der
 * Chromosomen, Wurzelspitze und Wachstum. Ohne Zeichnen (testbar).
 *
 * Modellzelle: 2n = 4 (ein langes und ein kurzes Chromosomenpaar).
 */
import { seededRandom } from '../../../sim-core';

export type PhaseId = 'g1' | 's' | 'g2' | 'pro' | 'meta' | 'ana' | 'telo' | 'done';

export interface Segment {
  id: PhaseId;
  /** Abschnitt auf der Zeitleiste `t` (0 bis 100) */
  from: number;
  to: number;
  /** Abschnitt im Zellzyklus in Stunden */
  h0: number;
  h1: number;
  /** Dauer beim Abspielen (s) */
  play: number;
}

/** Richtwert für menschliche Zellen in Kultur (Stunden) */
export const CYCLE_HOURS = { g1: 11, s: 8, g2: 4, m: 1 } as const;
export const CYCLE_TOTAL = CYCLE_HOURS.g1 + CYCLE_HOURS.s + CYCLE_HOURS.g2 + CYCLE_HOURS.m;

export const SEGMENTS: readonly Segment[] = [
  { id: 'g1', from: 0, to: 12, h0: 0, h1: 11, play: 4 },
  { id: 's', from: 12, to: 24, h0: 11, h1: 19, play: 4 },
  { id: 'g2', from: 24, to: 32, h0: 19, h1: 23, play: 3 },
  { id: 'pro', from: 32, to: 48, h0: 23, h1: 23.45, play: 6 },
  { id: 'meta', from: 48, to: 60, h0: 23.45, h1: 23.6, play: 4 },
  { id: 'ana', from: 60, to: 74, h0: 23.6, h1: 23.7, play: 5 },
  { id: 'telo', from: 74, to: 90, h0: 23.7, h1: 24, play: 6 },
  // die beiden Tochterzellen beginnen ihre eigene G1-Phase
  { id: 'done', from: 90, to: 100, h0: 0, h1: 1.5, play: 2 },
];

/** Zeitpunkt, ab dem sich die Schwesterchromatiden trennen */
export const T_SPLIT = 60;
/** Zeitpunkt, ab dem es zwei getrennte Zellen sind */
export const T_DIVIDE = 90;

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
/** 0 bis 1 zwischen `a` und `b`, mit weichem Anfang und Ende */
export function smooth(t: number, a: number, b: number): number {
  const u = clamp01((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export function segmentAt(t: number): Segment {
  return SEGMENTS.find((s) => t < s.to) ?? SEGMENTS[SEGMENTS.length - 1]!;
}

export const phaseAt = (t: number): PhaseId => segmentAt(t).id;

/** Stunde im Zellzyklus (0 bis 24) zum Zeitpunkt `t` */
export function hoursAt(t: number): number {
  const s = segmentAt(t);
  return lerp(s.h0, s.h1, clamp01((t - s.from) / (s.to - s.from)));
}

/** Zeit beim Abspielen: `t` um `dt` Sekunden weiterschieben */
export function advance(t: number, dt: number): number {
  const s = segmentAt(t);
  return Math.min(100, t + (dt * (s.to - s.from)) / s.play);
}

export interface Counts {
  /** Chromosomen und Chromatiden je Zelle */
  chromosomes: number;
  chromatids: number;
  cells: number;
}

/**
 * Zählwerte je Zelle. `diploid` ist 2n (Modellzelle 4, Mensch 46).
 * Ab der Trennung zählt jedes Chromatid als eigenes Chromosom.
 */
export function counts(t: number, diploid = 4): Counts {
  if (t >= T_DIVIDE) return { chromosomes: diploid, chromatids: diploid, cells: 2 };
  if (t >= T_SPLIT) return { chromosomes: 2 * diploid, chromatids: 2 * diploid, cells: 1 };
  const copied = Math.floor(diploid * clamp01((t - 12) / 12) + 1e-9);
  return { chromosomes: diploid, chromatids: diploid + copied, cells: 1 };
}

/** DNA-Gehalt je Zelle in Einheiten von C (einfacher Chromosomensatz, ein Chromatid) */
export function dnaContent(t: number): number {
  if (t >= T_DIVIDE) return 2;
  return 2 + 2 * clamp01((t - 12) / 12);
}

/* ------------------------------------------------------------------ */
/* Chromosomen: Lage in Einheiten der halben Zellhöhe                   */
/* ------------------------------------------------------------------ */

export type Origin = 'p' | 'm';
export interface Chromosome {
  id: string;
  pair: 'lang' | 'kurz';
  origin: Origin;
  length: number;
}

/** Reihenfolge von oben nach unten in der Metaphaseplatte (homologe Chromosomen paaren sich nicht) */
export const CHROMOSOMES: readonly Chromosome[] = [
  { id: 'lang-v', pair: 'lang', origin: 'p', length: 0.42 },
  { id: 'kurz-m', pair: 'kurz', origin: 'm', length: 0.27 },
  { id: 'lang-m', pair: 'lang', origin: 'm', length: 0.42 },
  { id: 'kurz-v', pair: 'kurz', origin: 'p', length: 0.27 },
];

export interface Pose {
  chrom: Chromosome;
  /** 0: beide Chromatiden zusammen; −1 / 1: ein Chromatid, das nach links bzw. rechts wandert */
  side: -1 | 0 | 1;
  /** Lage des Centromers, Ursprung in der Zellmitte */
  x: number;
  y: number;
  angle: number;
  /** Faktoren für Länge und Dicke (entschraubt: lang und dünn) */
  len: number;
  thick: number;
  /** Biegung für `drawChromosome` */
  pull: number;
  alpha: number;
}

/** Lage im Kern zu Beginn der Prophase */
const START: readonly { x: number; y: number; a: number }[] = [
  { x: -0.27, y: -0.2, a: -0.75 },
  { x: 0.24, y: -0.3, a: 0.6 },
  { x: 0.24, y: 0.22, a: -0.35 },
  { x: -0.2, y: 0.32, a: 1.2 },
];
export const PLATE_Y: readonly number[] = [-0.69, -0.21, 0.27, 0.75];
/** x-Lage der Chromatidengruppen und später der Tochterkerne */
export const DAUGHTER_X = 0.95;

/** Sichtbarkeit der verdichteten Chromosomen (0 in der Interphase) */
export const condensed = (t: number): number => Math.min(smooth(t, 32, 39), 1 - smooth(t, 79, 88));

/**
 * Alle sichtbaren Chromosomen (bzw. Chromatiden) zum Zeitpunkt `t`.
 * Vor der Trennung 4 Zwei-Chromatiden-Chromosomen, danach 8 einzelne Chromatiden.
 */
export function chromosomePoses(t: number): Pose[] {
  const alpha = condensed(t);
  const out: Pose[] = [];
  CHROMOSOMES.forEach((chrom, i) => {
    const s = START[i]!;
    const dx = chrom.length * 0.08;
    if (t < T_SPLIT) {
      const u = smooth(t, 44, 53);
      const c = smooth(t, 32, 44);
      out.push({
        chrom,
        side: 0,
        x: lerp(s.x, 0, u),
        y: lerp(s.y, PLATE_Y[i]! - dx, u),
        angle: s.a * (1 - u),
        len: lerp(1.3, 1, c),
        thick: lerp(0.3, 1, c),
        pull: 0,
        alpha,
      });
      return;
    }
    const e = smooth(t, T_SPLIT, 74);
    const late = smooth(t, 76, 88);
    for (const side of [-1, 1] as const) {
      out.push({
        chrom,
        side,
        x: side * (lerp(0, DAUGHTER_X, e) + (i % 2 ? 0.07 : -0.05) * e * (1 - late)),
        y: (PLATE_Y[i]! - dx) * lerp(1, 0.82, e) * lerp(1, 0.55, late),
        angle: 0,
        len: lerp(1, 0.75, late),
        thick: lerp(1, 0.45, late),
        // das Centromer läuft voraus, die Arme hinken nach
        pull: -side * smooth(t, T_SPLIT, 64) * (1 - smooth(t, 72, 82)),
        alpha,
      });
    }
  });
  return out;
}

/** Chromosomen je Tochterzelle (links, rechts) */
export function daughterSets(): [string[], string[]] {
  const poses = chromosomePoses(76);
  return [
    poses.filter((p) => p.x < 0).map((p) => p.chrom.id),
    poses.filter((p) => p.x > 0).map((p) => p.chrom.id),
  ];
}

/* ------------------------------------------------------------------ */
/* Zellumriss                                                          */
/* ------------------------------------------------------------------ */

export interface CellShape {
  /** Abstand der Mitten der beiden Hälften von der Zellmitte */
  d: number;
  /** halbe Gesamtlänge */
  a: number;
  b: number;
  /** Höhe der Taille im Verhältnis zu b (1: keine Einschnürung) */
  neck: number;
  /** zusätzlicher Abstand der fertigen Tierzellen */
  gap: number;
}

export function cellShape(t: number, plant: boolean): CellShape {
  const stretch = smooth(t, 60, 78);
  if (plant) return { d: 0, a: lerp(1.5, 1.85, stretch), b: 1.02, neck: 1, gap: 0 };
  const furrow = smooth(t, 75, T_DIVIDE);
  const a = lerp(1.35, 1.85, stretch);
  return {
    d: (a / 2) * furrow,
    a,
    b: lerp(lerp(1.08, 0.98, stretch), 0.92, furrow),
    neck: 1 - furrow,
    gap: 0.1 * smooth(t, T_DIVIDE, 96),
  };
}

/** Halbe Höhe des Umrisses an der Stelle `x` (0 bis a) */
export function halfHeight(x: number, s: CellShape): number {
  const ax = Math.min(Math.abs(x), s.a);
  const rx = s.a - s.d;
  if (ax >= s.d) return s.b * Math.sqrt(Math.max(0, 1 - ((ax - s.d) / rx) ** 2));
  const u = ax / s.d;
  return s.b * (s.neck + (1 - s.neck) * Math.sqrt(Math.max(0, 1 - (1 - u) ** 2)));
}

/* ------------------------------------------------------------------ */
/* Wurzelspitze                                                        */
/* ------------------------------------------------------------------ */

export type RootPhase = 'inter' | 'pro' | 'meta' | 'ana' | 'telo';
export const ROOT_PHASES: readonly RootPhase[] = ['inter', 'pro', 'meta', 'ana', 'telo'];
/** Zellen im gezeigten Bildausschnitt */
export const FIELD = { cols: 8, rows: 6 } as const;
/** Anteil der Zellen in Mitose im Modellpräparat */
export const MITOSIS_SHARE = 0.08;
/** Dauer eines Zellzyklus in der Zwiebelwurzel (Richtwert, h) */
export const ROOT_CYCLE_HOURS = 20;

/** Phasen der 48 gezeigten Zellen (fest, gut verteilt): 4 in Mitose, je eine pro Phase */
export function rootField(): RootPhase[] {
  const out: RootPhase[] = new Array(FIELD.cols * FIELD.rows).fill('inter');
  const rand = seededRandom(20);
  const spots: [RootPhase, number, number][] = [
    ['pro', 1, 1],
    ['meta', 5, 2],
    ['ana', 2, 4],
    ['telo', 6, 4],
  ];
  for (const [phase, col, row] of spots) out[row * FIELD.cols + col + (rand() < 0.5 ? 0 : 1)] = phase;
  return out;
}

export const mitosisCells = (n: number): number => Math.round(n * MITOSIS_SHARE);
export const mitosisShare = (m: number, n: number): number => (n > 0 ? m / n : 0);
/** Dauer der Mitose (h) aus dem Anteil der Zellen in Mitose */
export const mitosisDuration = (m: number, n: number, cycle: number): number => mitosisShare(m, n) * cycle;

/* ------------------------------------------------------------------ */
/* Wachstum                                                            */
/* ------------------------------------------------------------------ */

export const cellsAfter = (rounds: number): number => 2 ** Math.max(0, Math.round(rounds));
