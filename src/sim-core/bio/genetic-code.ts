/**
 * DNA, RNA und genetischer Code als reine Rechenlogik.
 *
 * Schreibweise: Zeichenketten aus A, C, G, T (DNA) bzw. A, C, G, U (RNA). Einzelstränge
 * stehen von 5′ nach 3′, außer es ist ausdrücklich anders gesagt.
 */
export type DnaBase = 'A' | 'C' | 'G' | 'T';
export type RnaBase = 'A' | 'C' | 'G' | 'U';
export type Base = DnaBase | RnaBase;

const DNA_PAIR: Readonly<Record<DnaBase, DnaBase>> = { A: 'T', T: 'A', C: 'G', G: 'C' };

export function isDna(s: string): boolean {
  return /^[ACGT]*$/.test(s);
}

export function isRna(s: string): boolean {
  return /^[ACGU]*$/.test(s);
}

function check(s: string, ok: (s: string) => boolean, kind: string): void {
  if (!ok(s)) throw new Error(`Keine ${kind}-Sequenz: ${s}`);
}

/** Wasserstoffbrücken eines Basenpaars: A–T und A–U zwei, G–C drei, sonst 0. */
export function hydrogenBonds(a: Base, b: Base): 0 | 2 | 3 {
  const pair = [a, b].sort().join('');
  if (pair === 'CG') return 3;
  return pair === 'AT' || pair === 'AU' ? 2 : 0;
}

/** Partnerbasen Platz für Platz. Ein Strang 5′→3′ ergibt so den Gegenstrang in Richtung 3′→5′. */
export function complementDna(s: string): string {
  check(s, isDna, 'DNA');
  return [...s].map((b) => DNA_PAIR[b as DnaBase]).join('');
}

/** Gegenstrang, von 5′ nach 3′ geschrieben. */
export function reverseComplement(s: string): string {
  return [...complementDna(s)].reverse().join('');
}

/** mRNA (5′→3′) aus dem codogenen Strang, der in Leserichtung 3′→5′ angegeben ist. */
export function transcribe(template3to5: string): string {
  return complementDna(template3to5).replace(/T/g, 'U');
}

/** Codogener Strang (3′→5′) zu einer mRNA (5′→3′). */
export function templateOf(mrna: string): string {
  check(mrna, isRna, 'RNA');
  return complementDna(mrna.replace(/U/g, 'T'));
}

/** Anticodon der tRNA (3′→5′) zu einem Codon (5′→3′). */
export function anticodon(codon: string): string {
  return templateOf(codon).replace(/T/g, 'U');
}

/** Reihenfolge der Basen in der üblichen Tabelle des genetischen Codes. */
export const CODE_ORDER: readonly RnaBase[] = ['U', 'C', 'A', 'G'];

/** Standardcode in der Reihenfolge UUU, UUC, UUA, UUG, UCU …; `*` = Stopp. */
const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';

export type AminoCode = 'A' | 'R' | 'N' | 'D' | 'C' | 'Q' | 'E' | 'G' | 'H' | 'I' | 'L' | 'K' | 'M' | 'F' | 'P' | 'S' | 'T' | 'W' | 'Y' | 'V';

export interface AminoAcid {
  /** Drei-Buchstaben-Kürzel */
  short: string;
  de: string;
  en: string;
}

export const AMINO_ACIDS: Readonly<Record<AminoCode, AminoAcid>> = {
  A: { short: 'Ala', de: 'Alanin', en: 'alanine' },
  R: { short: 'Arg', de: 'Arginin', en: 'arginine' },
  N: { short: 'Asn', de: 'Asparagin', en: 'asparagine' },
  D: { short: 'Asp', de: 'Asparaginsäure', en: 'aspartic acid' },
  C: { short: 'Cys', de: 'Cystein', en: 'cysteine' },
  Q: { short: 'Gln', de: 'Glutamin', en: 'glutamine' },
  E: { short: 'Glu', de: 'Glutaminsäure', en: 'glutamic acid' },
  G: { short: 'Gly', de: 'Glycin', en: 'glycine' },
  H: { short: 'His', de: 'Histidin', en: 'histidine' },
  I: { short: 'Ile', de: 'Isoleucin', en: 'isoleucine' },
  L: { short: 'Leu', de: 'Leucin', en: 'leucine' },
  K: { short: 'Lys', de: 'Lysin', en: 'lysine' },
  M: { short: 'Met', de: 'Methionin', en: 'methionine' },
  F: { short: 'Phe', de: 'Phenylalanin', en: 'phenylalanine' },
  P: { short: 'Pro', de: 'Prolin', en: 'proline' },
  S: { short: 'Ser', de: 'Serin', en: 'serine' },
  T: { short: 'Thr', de: 'Threonin', en: 'threonine' },
  W: { short: 'Trp', de: 'Tryptophan', en: 'tryptophan' },
  Y: { short: 'Tyr', de: 'Tyrosin', en: 'tyrosine' },
  V: { short: 'Val', de: 'Valin', en: 'valine' },
};

/** Aminosäure zu einem Codon (5′→3′); `null` bei einem Stoppcodon. */
export function aminoAcidOf(codon: string): AminoCode | null {
  check(codon, isRna, 'RNA');
  if (codon.length !== 3) throw new Error(`Ein Codon hat drei Basen: ${codon}`);
  const [a, b, c] = [...codon].map((x) => CODE_ORDER.indexOf(x as RnaBase)) as [number, number, number];
  const aa = CODE[a * 16 + b * 4 + c]!;
  return aa === '*' ? null : (aa as AminoCode);
}

/** Alle Codons einer Aminosäure (oder die Stoppcodons bei `null`). */
export function codonsFor(aa: AminoCode | null): string[] {
  const out: string[] = [];
  for (const a of CODE_ORDER) for (const b of CODE_ORDER) for (const c of CODE_ORDER) if (aminoAcidOf(a + b + c) === aa) out.push(a + b + c);
  return out;
}

export interface Translation {
  /** Platz des Startcodons AUG in der mRNA; −1, wenn keines da ist */
  start: number;
  chain: AminoCode[];
  /** Wurde ein Stoppcodon erreicht? */
  stopped: boolean;
}

/** Übersetzt ab dem ersten AUG bis zum Stoppcodon oder Ende der mRNA. */
export function translate(mrna: string): Translation {
  check(mrna, isRna, 'RNA');
  const start = mrna.indexOf('AUG');
  const chain: AminoCode[] = [];
  if (start < 0) return { start, chain, stopped: false };
  for (let i = start; i + 3 <= mrna.length; i += 3) {
    const aa = aminoAcidOf(mrna.slice(i, i + 3));
    if (aa === null) return { start, chain, stopped: true };
    chain.push(aa);
  }
  return { start, chain, stopped: false };
}
