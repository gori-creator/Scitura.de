/**
 * Rechenmodelle „Epigenetik“ (ohne Zeichnen): Zelltypen und Gene, Öffnungsgrad des
 * Chromatins, Ablesen mit Transkriptionsfaktoren, Methylierung über Zellteilungen,
 * X-Inaktivierung, Bienenlarven und die Einordnung von Aussagen.
 * Alle Zahlen sind Modellwerte, keine Messwerte.
 */
import { seededRandom } from '../../../sim-core';

export const CELLS = ['haut', 'nerv', 'leber', 'muskel'] as const;
export type CellType = (typeof CELLS)[number];
export const GENES = ['keratin', 'neurofilament', 'albumin', 'myosin'] as const;
export type Gene = (typeof GENES)[number];

/** Welches der vier Gene eine Zelle im Modell stark abliest */
export const READS: Record<CellType, Gene> = { haut: 'keratin', nerv: 'neurofilament', leber: 'albumin', muskel: 'myosin' };
export const isRead = (cell: CellType, gene: Gene): boolean => READS[cell] === gene;

/* ---------- Chromatin ---------- */

export const MARKS = 8;
/** Steilheit der logistischen Kurve (Modellwert) */
export const STEEP = 0.8;

/** Öffnungsgrad 0…1 aus Zahl der Acetyl- und Methylgruppen */
export const openness = (me: number, ac: number): number => 1 / (1 + Math.exp(-STEEP * (ac - me)));

export type ChromatinState = 'zu' | 'teils' | 'offen';
export const chromatinState = (o: number): ChromatinState => (o < 0.25 ? 'zu' : o > 0.75 ? 'offen' : 'teils');

/* ---------- Transkriptionsfaktoren ---------- */

/** Grundablesen ohne Aktivator (Modellwert) */
export const BASAL = 0.05;
/** Ein Repressor lässt so viel übrig (Modellwert) */
export const REPRESS = 0.2;

/** Aktivator wirkt nur, wenn es den Enhancer gibt: Dann bildet die DNA eine Schleife. */
export const loops = (akt: boolean, enh: boolean): boolean => akt && enh;

/** mRNA-Menge 0…1: Öffnungsgrad mal Wirkung der Faktoren */
export function expression(akt: boolean, rep: boolean, enh: boolean, open = 1): number {
  const f = loops(akt, enh) ? 1 : BASAL;
  return open * f * (rep ? REPRESS : 1);
}

/* ---------- Weitergabe bei der Teilung ---------- */

export const N_MAX = 8;
/** Anteil, der mit dem Erhaltungsenzym je Teilung bestehen bleibt (Modellwert) */
export const FIDELITY = 0.98;

/** Anteil der Methylierung nach n Teilungen (Anfang = 1) */
export const kept = (n: number, enzyme: boolean): number => (enzyme ? FIDELITY : 0.5) ** n;

/** DNA-Moleküle nach n Teilungen aus einem */
export const molecules = (n: number): number => 2 ** n;
/** Ohne Enzym behalten nur die zwei alten Stränge ihre Methylgruppen */
export const markedMolecules = (n: number, enzyme: boolean): number => (enzyme || n === 0 ? molecules(n) : 2);

/* ---------- X-Inaktivierung ---------- */

export type Active = 'orange' | 'schwarz';
export const STAGES = 5;
/** Zellen des frühen Embryos, die im Modell wählen (stark vereinfacht) */
export const FOUNDERS = 24;

/** Aktives X je Gründerzelle, zufällig, aber durch `seed` festgelegt */
export function founders(seed: number): Active[] {
  const r = seededRandom(seed * 104729 + 17);
  return Array.from({ length: FOUNDERS }, () => (r() < 0.5 ? 'orange' : 'schwarz'));
}

export const orangeShare = (list: readonly Active[]): number => list.filter((a) => a === 'orange').length / list.length;

/** Zahl der gezeichneten Zellen je Stufe */
export const CELL_COUNT = [1, 8, FOUNDERS, FOUNDERS * 2, FOUNDERS * 4, FOUNDERS * 4] as const;
/** Ab dieser Stufe ist in jeder Zelle ein X stillgelegt */
export const CHOICE_STAGE = 2;

/* ---------- Bienen ---------- */

export type Fate = 'koenigin' | 'arbeiterin' | 'viele';

/**
 * Was aus einer Larve wird. `jelly`: dauerhaft Gelée royale; `dnmt`: Enzym Dnmt3 aktiv.
 * „viele“: viele Larven werden Königinnen, ein Teil Arbeiterinnen (Versuch von 2008).
 */
export function fate(jelly: boolean, dnmt: boolean): Fate {
  if (jelly) return 'koenigin';
  return dnmt ? 'arbeiterin' : 'viele';
}

/** Körperlängen in mm (gerundete Richtwerte) */
export const BEE_MM = { koenigin: 18, arbeiterin: 13 } as const;

/* ---------- Gesichert? ---------- */

export type Evidence = 'belegt' | 'tier' | 'offen';
export const EVIDENCE: readonly Evidence[] = ['belegt', 'tier', 'offen'];
/** richtige Einordnung der Aussagen 1…8 */
export const CLAIMS: readonly Evidence[] = ['belegt', 'belegt', 'tier', 'offen', 'belegt', 'tier', 'offen', 'belegt'];
