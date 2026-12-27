/**
 * Rechenlogik zu „Vom Gen zum Protein“: Sequenzen, Zeitpläne der Filme,
 * Beurteilung von Mutationen und Spleißvarianten. Ohne Zeichnen.
 */
import { aminoAcidOf, CODE_ORDER, transcribe, translate, type AminoCode, type RnaBase, type Translation } from '../../../sim-core/bio';

/** Codogener Strang 3′→5′ aus dem Steckbrief: mRNA AUG UUU CCG UGA */
export const DEFAULT_TEMPLATE = 'TACAAAGGCACT';
export const MAX_BASES = 30;

/** Eingabe säubern: nur A, C, G, T; zu kurz → Beispielstrang */
export function cleanTemplate(s: string): string {
  const t = s.toUpperCase().replace(/[^ACGT]/g, '').slice(0, MAX_BASES);
  return t.length >= 3 ? t : DEFAULT_TEMPLATE;
}

/** Anfang der mRNA des β-Globins (Mensch): Start-Methionin und die Aminosäuren 1 bis 10 */
export const HBB_MRNA = 'AUGGUGCAUCUGACUCCUGAGGAGAAGUCUGCC';
/** Aminosäuren im fertigen β-Globin (ohne Start-Methionin) */
export const HBB_LENGTH = 146;
/** Codons mit Start-Methionin und Stopp */
export const HBB_CODONS = HBB_LENGTH + 2;
/** Platz (ab 0) der mittleren Base im 6. Codon nach dem Start: GAG → GUG */
export const SICKLE_POS = 6 * 3 + 1;

/** mRNA in Codons ab `start`; ein unvollständiger Rest entfällt */
export function codonsOf(mrna: string, start = 0): string[] {
  const out: string[] = [];
  for (let i = Math.max(0, start); i + 3 <= mrna.length; i += 3) out.push(mrna.slice(i, i + 3));
  return out;
}

/* ---------- Translation als Film ---------- */

export interface Gene {
  mrna: string;
  /** Platz des AUG, −1 ohne Startcodon */
  start: number;
  chain: AminoCode[];
  stopped: boolean;
}

export function geneOf(template: string): Gene {
  const mrna = transcribe(cleanTemplate(template));
  return { mrna, ...translate(mrna) };
}

export type RiboPhase = 'init' | 'arrive' | 'bond' | 'move' | 'term' | 'end';

export interface RiboState {
  phase: RiboPhase;
  /** Codon (ab Start gezählt), dessen tRNA gerade neu ist; in init 0, am Ende n */
  k: number;
  /** Fortschritt in der Phase, 0 bis 1 */
  p: number;
  /** Codon in der P-Stelle, beim Weiterrücken gleitend */
  pos: number;
  /** Aminosäuren in der Kette */
  length: number;
}

const INIT = 1.2;
const TERM = 1.4;
/** Anteile eines Verlängerungsschritts */
export const ARRIVE = 0.4;
export const BOND = 0.66;

function totalUnits(n: number, stopped: boolean): number {
  return INIT + Math.max(0, n - 1) + (stopped ? TERM : 0.3);
}

const smooth = (q: number): number => q * q * (3 - 2 * q);

/** Zustand des Ribosoms bei t (0 bis 100) für eine Kette aus n Aminosäuren */
export function riboState(t: number, n: number, stopped: boolean): RiboState {
  const u = (Math.max(0, Math.min(100, t)) / 100) * totalUnits(n, stopped);
  if (u < INIT) return { phase: 'init', k: 0, p: u / INIT, pos: 0, length: u / INIT > 0.55 ? 1 : 0 };
  const e = u - INIT;
  if (e < n - 1) {
    const k = Math.floor(e) + 1;
    const q = e - (k - 1);
    if (q < ARRIVE) return { phase: 'arrive', k, p: q / ARRIVE, pos: k - 1, length: k };
    if (q < BOND) {
      const p = (q - ARRIVE) / (BOND - ARRIVE);
      return { phase: 'bond', k, p, pos: k - 1, length: p >= 0.5 ? k + 1 : k };
    }
    const p = (q - BOND) / (1 - BOND);
    return { phase: 'move', k, p, pos: k - 1 + smooth(p), length: k + 1 };
  }
  const v = (e - (n - 1)) / (stopped ? TERM : 0.3);
  return { phase: stopped ? 'term' : 'end', k: n, p: Math.min(1, v), pos: n - 1, length: n };
}

/** Haltepunkte (t) für „Schritt weiter“: Ende jeder Teilphase */
export function riboSteps(n: number, stopped: boolean): number[] {
  const total = totalUnits(n, stopped);
  const units = [0, INIT * 0.98];
  for (let k = 1; k < n; k++) {
    const base = INIT + k - 1;
    units.push(base + ARRIVE * 0.97, base + BOND * 0.985, base + 0.999);
  }
  const base = INIT + Math.max(0, n - 1);
  if (stopped) units.push(base + TERM * 0.3, base + TERM * 0.6, total);
  else units.push(total);
  return [...new Set(units.map((u) => Math.round((u / total) * 200) / 2))];
}

/* ---------- Transkription als Film ---------- */

export interface TransState {
  /** fertige Basen der mRNA (gleitend, 0 bis n) */
  made: number;
  /** Öffnen (0 bis 1) und Lösen am Ende (0 bis 1) */
  open: number;
  release: number;
}

export function transState(t: number, n: number): TransState {
  const x = Math.max(0, Math.min(100, t));
  const open = Math.min(1, x / 10);
  const made = Math.max(0, Math.min(n, ((x - 10) / 78) * n));
  const release = Math.max(0, Math.min(1, (x - 88) / 12));
  return { made: made > n - 1e-6 ? n : made, open, release };
}

/* ---------- Mutationen ---------- */

export type MutKind = 'tausch' | 'ein' | 'weg' | 'ein3' | 'weg3';
export const MUT_KINDS: readonly MutKind[] = ['tausch', 'ein', 'weg', 'ein3', 'weg3'];

export interface Mutation {
  mutated: string;
  /** Platz (ab 0) in der ursprünglichen mRNA, nach Begrenzung */
  pos: number;
  /** eingefügte oder entfernte Basen (beim Tausch 0) */
  delta: number;
}

/** Mutation anwenden; `pos` ab 0. Einfügen geschieht vor der Base `pos`. */
export function mutate(mrna: string, kind: MutKind, pos: number, base: RnaBase): Mutation {
  const k = kind === 'ein3' || kind === 'weg3' ? 3 : 1;
  const max = kind === 'ein' || kind === 'ein3' ? mrna.length : kind === 'weg3' ? mrna.length - 3 : mrna.length - 1;
  const at = Math.max(0, Math.min(max, Math.round(pos)));
  if (kind === 'tausch') return { mutated: mrna.slice(0, at) + base + mrna.slice(at + 1), pos: at, delta: 0 };
  if (kind === 'ein' || kind === 'ein3') return { mutated: mrna.slice(0, at) + base.repeat(k) + mrna.slice(at), pos: at, delta: k };
  return { mutated: mrna.slice(0, at) + mrna.slice(at + k), pos: at, delta: -k };
}

export type Verdict =
  | 'keinStart'
  | 'gleich'
  | 'ohneFolge'
  | 'stumm'
  | 'tausch'
  | 'stopp'
  | 'stoppVerlust'
  | 'raster'
  | 'mehr'
  | 'weniger'
  | 'startVerlust'
  | 'neuStart';

export interface Assessment {
  verdict: Verdict;
  before: Translation;
  after: Translation;
  /** erste geänderte Aminosäure (ab 0 = Start-Methionin), −1 ohne Änderung */
  first: number;
}

/** Platz einer ursprünglichen Base nach der Mutation, −1 wenn entfernt */
export function mapIndex(i: number, m: Mutation): number {
  if (m.delta === 0 || i < m.pos) return i;
  if (m.delta > 0) return i + m.delta;
  return i < m.pos - m.delta ? -1 : i + m.delta;
}

/** Beurteilung allein aus den beiden Übersetzungen und der Lage der Mutation */
export function assess(mrna: string, m: Mutation): Assessment {
  const before = translate(mrna);
  const after = translate(m.mutated);
  let first = -1;
  for (let i = 0; i < Math.max(before.chain.length, after.chain.length); i++) {
    if (before.chain[i] !== after.chain[i]) {
      first = i;
      break;
    }
  }
  const done = (verdict: Verdict): Assessment => ({ verdict, before, after, first });
  if (m.mutated === mrna) return done('gleich');
  if (before.start < 0) return done(after.start < 0 ? 'keinStart' : 'neuStart');
  if (after.start < 0) return done('startVerlust');
  /** Ende des übersetzten Bereichs (ohne Stopp) */
  const codingEnd = before.start + before.chain.length * 3;
  const end = codingEnd + (before.stopped ? 3 : 0);
  if (first < 0 && before.stopped === after.stopped) return done(m.delta === 0 && m.pos >= before.start && m.pos < end ? 'stumm' : 'ohneFolge');
  const s = [0, 1, 2].map((i) => mapIndex(before.start + i, m));
  const intact = s[0]! >= 0 && s[1] === s[0]! + 1 && s[2] === s[0]! + 2 && m.mutated.slice(s[0]!, s[0]! + 3) === 'AUG';
  if (!intact) return done('startVerlust');
  if (after.start !== s[0]) return done('neuStart');
  if (m.delta % 3 !== 0 && m.pos < codingEnd) return done('raster');
  if (before.stopped && (!after.stopped || after.chain.length > before.chain.length + Math.max(0, m.delta / 3))) return done('stoppVerlust');
  if (after.stopped && after.chain.length < before.chain.length + Math.min(0, m.delta / 3)) return done('stopp');
  if (after.chain.length > before.chain.length) return done('mehr');
  if (after.chain.length < before.chain.length) return done('weniger');
  return done('tausch');
}

/* ---------- Code-Sonne ---------- */

/** alle 64 Codons in der Reihenfolge der Sonne (im Uhrzeigersinn ab oben) */
export const SUN_CODONS: readonly string[] = CODE_ORDER.flatMap((a) => CODE_ORDER.flatMap((b) => CODE_ORDER.map((c) => a + b + c)));

export interface AminoArc {
  /** null = Stopp */
  aa: AminoCode | null;
  /** erstes Codon und Anzahl (Plätze in SUN_CODONS) */
  from: number;
  count: number;
}

/** zusammenhängende Aminosäure-Felder; ein Feld bleibt in seiner Vierergruppe */
export function aminoArcs(): AminoArc[] {
  const out: AminoArc[] = [];
  SUN_CODONS.forEach((c, i) => {
    const aa = aminoAcidOf(c);
    const last = out[out.length - 1];
    if (last && last.aa === aa && i % 4 !== 0) last.count++;
    else out.push({ aa, from: i, count: 1 });
  });
  return out;
}

export const cleanCodon = (s: string): string => s.toUpperCase().replace(/T/g, 'U').replace(/[^ACGU]/g, '').slice(0, 3);

/* ---------- Spleißen ---------- */

export const EXONS: readonly number[] = [90, 60, 75, 120];
export const INTRONS: readonly number[] = [300, 450, 210];
export type SpliceVariant = 'alle' | 'ohne2' | 'ohne3';

export const exonsOf = (v: SpliceVariant): number[] => (v === 'ohne2' ? [0, 2, 3] : v === 'ohne3' ? [0, 1, 3] : [0, 1, 2, 3]);
export const preLength = (): number => [...EXONS, ...INTRONS].reduce((a, b) => a + b, 0);
export const matureLength = (v: SpliceVariant): number => exonsOf(v).reduce((a, i) => a + EXONS[i]!, 0);
