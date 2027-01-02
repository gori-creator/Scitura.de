/** Rechnungen „Gentechnik: Anwendungen“: Plasmid für Insulin, Genschere, Resistenz, Goldener Reis, Karten zum Abwägen. */
import { aminoAcidOf, type AminoCode } from '../../../sim-core/bio';

/* ---------- Insulin ---------- */
export const PROMOTERS = ['ohne', 'mensch', 'bakterium'] as const;
export type Promoter = (typeof PROMOTERS)[number];
export const GENES = ['ohne', 'introns', 'cdna'] as const;
export type Gene = (typeof GENES)[number];
export const STEPS = ['1', '2', '3', '4'] as const;
export type Step = (typeof STEPS)[number];
export type Outcome = 'ok' | 'auslese' | 'mrna' | 'gen' | 'introns';
/** erster Grund, an dem das Verfahren scheitert */
export const outcome = (p: Promoter, gene: Gene, res: boolean): Outcome => (!res ? 'auslese' : gene === 'ohne' ? 'gen' : p !== 'bakterium' ? 'mrna' : gene === 'introns' ? 'introns' : 'ok');
/** Schritt, in dem der Fehler sichtbar wird; 5: nie */
export const failsAt = (o: Outcome): number => (o === 'ok' ? 5 : o === 'auslese' ? 2 : 3);

/* ---------- Genschere ---------- */
/** ausgedachter Genausschnitt, 5′ → 3′, Leseraster ab der ersten Base */
export const SEQ = 'ATGGCTAAAGTCCTGACGGGATTACAGCTTGACCTAAGCTGGCACGTGAATGCCTATGAAGGT';
export const GUIDE = 'GATTACAGCTTGACCTAAGC';
export const TARGET = SEQ.indexOf(GUIDE);
export const POS_MAX = SEQ.length - GUIDE.length - 3;
export const matches = (pos: number): number => [...GUIDE].filter((b, i) => SEQ[pos + i] === b).length;
export const pamAt = (pos: number): string => SEQ.slice(pos + GUIDE.length, pos + GUIDE.length + 3);
export const isPam = (s: string): boolean => /^[ACGT]GG$/.test(s);
export const binds = (pos: number): boolean => matches(pos) === GUIDE.length && isPam(pamAt(pos));
/** Schnitt: drei Basen vor dem PAM; Zahl der Basen links davon */
export const CUT = TARGET + GUIDE.length - 3;
/** Verlust (> 0) oder zusätzliche Base (−1) bei der Reparatur ohne Vorlage */
const LOSSES = [1, 2, -1, 3, 4, 6] as const;
export const lossOf = (seed: number): number => LOSSES[(((seed - 1) % LOSSES.length) + LOSSES.length) % LOSSES.length]!;
/** Vorlage: AGC (Serin) hinter dem Schnitt wird zu GGC (Glycin) */
export const TEMPLATE_CODON = 'GGC';
export type Repair = 'fehler' | 'vorlage';
export function repaired(rep: Repair, seed: number): string {
  if (rep === 'vorlage') return SEQ.slice(0, CUT) + TEMPLATE_CODON + SEQ.slice(CUT + 3);
  const n = lossOf(seed);
  return n < 0 ? `${SEQ.slice(0, CUT)}T${SEQ.slice(CUT)}` : SEQ.slice(0, CUT) + SEQ.slice(CUT + n);
}
/** Aminosäuren im Raster ab der ersten Base; null ist ein Stoppcodon, danach endet die Kette */
export function aminos(dna: string): (AminoCode | null)[] {
  const out: (AminoCode | null)[] = [];
  for (let i = 0; i + 3 <= dna.length; i += 3) {
    const a = aminoAcidOf(dna.slice(i, i + 3).replace(/T/g, 'U'));
    out.push(a);
    if (a === null) break;
  }
  return out;
}

/* ---------- Bt-Mais ---------- */
export const Q0 = 0.01;
/** Überleben mischerbiger Raupen auf Bt-Mais */
export const HET = 0.02;
export const GEN_MAX = 60;
/** Häufigkeit des Resistenz-Allels nach g Generationen; z: Anteil der Ausweichfläche (0 … 1) */
export function resistance(z: number, g: number): number {
  let q = Q0;
  for (let i = 0; i < g; i++) {
    const p = 1 - q;
    const het = z + (1 - z) * HET;
    q = (q * q + p * q * het) / (q * q + 2 * p * q * het + p * p * z);
  }
  return q;
}
/** Anteil der Raupen, die Bt-Mais überleben */
export const eaters = (q: number): number => q * q + 2 * q * (1 - q) * HET;
export function halfAt(z: number): number {
  let g = 0;
  while (resistance(z, g) < 0.5 && g < 500) g++;
  return g;
}

/* ---------- Goldener Reis ---------- */
export const MOLECULES = ['vorstufe', 'phytoen', 'lycopin', 'carotin'] as const;
export type Molecule = (typeof MOLECULES)[number];
/** letzter Stoff der Kette, der entsteht */
export const reached = (e1: boolean, e2: boolean): number => (!e1 ? 0 : e2 ? 3 : 1);

/* ---------- Abwägen ---------- */
export const CASES = ['soja', 'mais', 'reis', 'therapie'] as const;
export type Case = (typeof CASES)[number];
export const SIDES = ['f', 'd', 'o'] as const;
export const CARDS_N = 6;
