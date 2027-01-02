/** Rechenlogik „Mutationen und ihre Folgen“: Gen, Chromosom, Genom, UV-Modell, Sichelzellen. Ohne Zeichnen. */
import { aminoAcidOf, complementDna, type AminoCode, type DnaBase } from '../../../sim-core/bio';

/* ---------- Genmutation ---------- */

/** Anfang des Gens für die Beta-Kette des Hämoglobins (Sinnstrang, 5′→3′) */
export const GENE = 'ATGGTGCACCTGACTCCTGAGGAGAAG';
export const BASES = ['A', 'C', 'G', 'T'] as const;
export const KINDS = ['tausch', 'einschub', 'verlust'] as const;
export type Kind = (typeof KINDS)[number];
export type Effect = 'keine' | 'stumm' | 'missense' | 'nonsense' | 'raster' | 'start';

/** DNA nach der Mutation; `pos` zählt ab 1 */
export function mutate(gene: string, art: Kind, pos: number, b: DnaBase): string {
  const i = Math.min(gene.length - 1, Math.max(0, Math.round(pos) - 1));
  if (art === 'tausch') return gene.slice(0, i) + b + gene.slice(i + 1);
  if (art === 'einschub') return gene.slice(0, i) + b + gene.slice(i);
  return gene.slice(0, i) + gene.slice(i + 1);
}

/** Codons von vorn in Dreiergruppen; ein Rest ohne drei Basen bleibt weg */
export function codons(dna: string): string[] {
  const out: string[] = [];
  for (let i = 0; i + 3 <= dna.length; i += 3) out.push(dna.slice(i, i + 3));
  return out;
}

/** Aminosäure eines DNA-Codons des Sinnstrangs; `null` = Stopp */
export const aaOfDna = (codon: string): AminoCode | null => aminoAcidOf(codon.replace(/T/g, 'U'));

export interface Chain {
  aa: AminoCode[];
  /** Ein Stoppcodon beendet die Kette */
  stopped: boolean;
  /** Ohne Startcodon ATG wird nichts gebaut (Modell) */
  start: boolean;
}

export function chainOf(dna: string): Chain {
  const list = codons(dna);
  if (list[0] !== 'ATG') return { aa: [], stopped: false, start: false };
  const aa: AminoCode[] = [];
  for (const c of list) {
    const a = aaOfDna(c);
    if (a === null) return { aa, stopped: true, start: true };
    aa.push(a);
  }
  return { aa, stopped: false, start: true };
}

export interface GeneResult {
  before: Chain;
  after: Chain;
  dna: string;
  effect: Effect;
}

export function geneResult(art: Kind, pos: number, b: DnaBase): GeneResult {
  const before = chainOf(GENE);
  const dna = mutate(GENE, art, pos, b);
  const after = chainOf(dna);
  let effect: Effect;
  if (dna === GENE) effect = 'keine';
  else if (art !== 'tausch') effect = 'raster';
  else if (!after.start) effect = 'start';
  else if (after.stopped) effect = 'nonsense';
  else effect = after.aa.join('') === before.aa.join('') ? 'stumm' : 'missense';
  return { before, after, dna, effect };
}

/** Gegenstrang zur Anzeige */
export const partner = (dna: string): string => complementDna(dna);

/* ---------- Chromosomenmutation ---------- */

export const CHROM_TYPES = ['verlust', 'verdopplung', 'umkehr', 'verlagerung'] as const;
export type ChromType = (typeof CHROM_TYPES)[number];
export const SEGMENTS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
export const OTHER = ['M', 'N', 'O', 'P', 'Q'];

/** Chromosomen nach der Mutation: das eigene und (bei der Verlagerung) das zweite */
export function chromosomeAfter(typ: ChromType): [string[], string[]] {
  const s = [...SEGMENTS];
  const o = [...OTHER];
  if (typ === 'verlust') return [s.filter((x) => x !== 'C' && x !== 'D'), o];
  if (typ === 'verdopplung') return [[...s.slice(0, 4), 'C', 'D', ...s.slice(4)], o];
  if (typ === 'umkehr') return [[...s.slice(0, 2), ...s.slice(2, 5).reverse(), ...s.slice(5)], o];
  return [s.slice(0, 6), [...o, 'G', 'H']];
}

/* ---------- Genommutation ---------- */

export const PLANTS = ['erdbeere', 'banane'] as const;
export type Plant = (typeof PLANTS)[number];
export interface Genome {
  /** Chromosomen in einem Satz */
  x: number;
  wild: number;
  kultur: number;
  /** Länge der Frucht in cm (Richtwert für den Maßstab) */
  cm: readonly [number, number];
}
/** Lehrbuchwerte: Wildbanane 2n = 22, Kulturbanane 3n = 33, Walderdbeere 2n = 14, Gartenerdbeere 8n = 56 */
export const GENOMES: Record<Plant, Genome> = {
  erdbeere: { x: 7, wild: 2, kultur: 8, cm: [2, 5] },
  banane: { x: 11, wild: 2, kultur: 3, cm: [10, 18] },
};
export const chromosomes = (p: Plant, kultur: boolean): number => GENOMES[p].x * (kultur ? GENOMES[p].kultur : GENOMES[p].wild);
/** Teilt sich jeder Satz gleich auf zwei Keimzellen auf? */
export const splitsEvenly = (sets: number): boolean => sets % 2 === 0;
/**
 * Anteil der Keimzellen eines dreifachen Satzes, die von jedem Chromosom dieselbe Zahl (1 oder 2) bekommen,
 * wenn jede Gruppe zufällig 1 : 2 geteilt wird (einfaches Modell ohne Paarungsfehler).
 */
export const balancedShare = (x: number): number => 2 * 0.5 ** x;

/* ---------- UV-Schäden und Reparatur ---------- */

export const LSF = [1, 10, 30, 50] as const;
/** Modell: so lange scheint die UV-Strahlung (h), danach Schatten */
export const SUN_H = 1;
export const T_END = 12;
/** Modell: Anteil der offenen Schäden, den die Reparatur je Stunde abbaut (als Rate 1/h) */
export const REPAIR = 0.35;
/** Modell: Schäden je Stunde bei Stärke 1 ohne Schutz */
export const PER_UV = 10;

/** offene Schäden zur Zeit `t` (h) */
export function damage(t: number, dosis: number, lsf: number, rep: boolean): number {
  const a = (PER_UV * dosis) / Math.max(1, lsf);
  const r = rep ? REPAIR : 0;
  if (t <= 0) return 0;
  const grow = (x: number) => (r ? (a / r) * (1 - Math.exp(-r * x)) : a * x);
  if (t <= SUN_H) return grow(t);
  return grow(SUN_H) * Math.exp(-r * (t - SUN_H));
}
/** Anteil der wirksamen Strahlung hinter dem Schutz */
export const passes = (lsf: number): number => 1 / Math.max(1, lsf);

/* ---------- Sichelzellen und Malaria ---------- */

export const FITNESS = { mit: { aa: 0.85, as: 1, ss: 0.1 }, ohne: { aa: 1, as: 1, ss: 0.1 } } as const;
export type Place = keyof typeof FITNESS;
export const START: Record<Place, number> = { mit: 0.05, ohne: 0.143 };
export const GENS = 100;

/** Häufigkeit q des Sichelzell-Allels in der nächsten Generation */
export function nextQ(q: number, place: Place): number {
  const f = FITNESS[place];
  const p = 1 - q;
  const mean = p * p * f.aa + 2 * p * q * f.as + q * q * f.ss;
  return (p * q * f.as + q * q * f.ss) / mean;
}
export function series(place: Place, n = GENS): number[] {
  const out = [START[place]];
  for (let i = 0; i < n; i++) out.push(nextQ(out[i]!, place));
  return out;
}
/** Anteile AA, AS, SS (Hardy-Weinberg, vor der Auslese) */
export const genotypes = (q: number): [number, number, number] => [(1 - q) ** 2, 2 * q * (1 - q), q * q];
/** Gleichgewicht mit Malaria: q = s / (s + t) */
export const balance = (): number => {
  const s = 1 - FITNESS.mit.aa;
  const t = 1 - FITNESS.mit.ss;
  return s / (s + t);
};
