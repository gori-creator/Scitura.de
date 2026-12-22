/**
 * KV-Diagramm: Auswahl von Feldern zu Blöcken, Prüfen der eigenen Blöcke und
 * Vergleich mit der kleinsten Überdeckung aus dem Kern.
 */
import { dnf, kvLayout, minimize, primeTerms, termRows, termSize, termsTable, type Term } from '../../../sim-core/info';
import { AND, C, NOT, OR, V, VAR_NAMES, type Bit, type Node } from './model';

export const KV_SIZES = [2, 3, 4] as const;
export const MAX_BLOCKS = 8;

export const clampVars = (n: number): number => Math.min(4, Math.max(2, Math.round(n) || 2));

/** Ergebnisspalte aus dem Link; unpassende Eingaben ergeben lauter Nullen. */
export function decodeTableBits(s: string, n: number): Bit[] {
  const size = 1 << n;
  return s.length === size && /^[01]+$/.test(s) ? [...s].map((c) => Number(c) as Bit) : Array.from({ length: size }, () => 0 as Bit);
}

export const decodeSelection = (s: string, n: number): boolean[] => Array.from({ length: 1 << n }, (_, i) => s[i] === '1');
export const encodeSelection = (sel: readonly boolean[]): string => (sel.some(Boolean) ? sel.map((b) => (b ? '1' : '0')).join('') : '');

/** Der Block, dessen Felder genau die ausgewählten sind, sonst `null`. */
export function termOfRows(rows: readonly number[], n: number): Term | null {
  if (!rows.length) return null;
  const term: Term = Array.from({ length: n }, (_, i) => {
    const bits = new Set(rows.map((r) => ((r >> (n - 1 - i)) & 1) as Bit));
    return bits.size === 1 ? [...bits][0]! : null;
  });
  return termRows(term).length === new Set(rows).size ? term : null;
}

export type SelectionVerdict = 'empty' | 'shape' | 'zero' | 'ok';

export function judgeSelection(rows: readonly number[], table: readonly Bit[], n: number): { verdict: SelectionVerdict; term: Term | null } {
  if (!rows.length) return { verdict: 'empty', term: null };
  const term = termOfRows(rows, n);
  if (!term) return { verdict: 'shape', term: null };
  return { verdict: rows.some((r) => !table[r]) ? 'zero' : 'ok', term };
}

const termKey = (t: Term): string => t.map((v) => (v === null ? '-' : v)).join('');

export const encodeBlocks = (blocks: readonly Term[]): string => blocks.map(termKey).join(',');

export function decodeBlocks(s: string, n: number): Term[] {
  const seen = new Set<string>();
  return s
    .split(',')
    .filter((p) => p.length === n && /^[01-]+$/.test(p) && !seen.has(p) && !!seen.add(p))
    .slice(0, MAX_BLOCKS)
    .map((p) => [...p].map((c) => (c === '-' ? null : (Number(c) as Bit))));
}

export interface BlockCheck {
  /** Einsen, die in keinem Block liegen. */
  missing: number[];
  /** Nullen, die in einem Block liegen. */
  zeros: number[];
  /** Blöcke, die man verdoppeln könnte. */
  small: number[];
  correct: boolean;
  /** Richtig und so kurz wie die kleinste Lösung (Terme und Buchstaben). */
  minimal: boolean;
}

export const cost = (terms: readonly Term[]): { terms: number; letters: number } => ({ terms: terms.length, letters: terms.reduce((s, t) => s + termSize(t), 0) });

export function checkBlocks(blocks: readonly Term[], table: readonly Bit[]): BlockCheck {
  const covered = termsTable(blocks, Math.round(Math.log2(table.length)));
  const missing = table.flatMap((v, i) => (v && !covered[i] ? [i] : []));
  const zeros = table.flatMap((v, i) => (!v && covered[i] ? [i] : []));
  const primes = new Set(primeTerms(table).map(termKey));
  const small = blocks.flatMap((t, i) => (termRows(t).every((r) => table[r]) && !primes.has(termKey(t)) ? [i] : []));
  const correct = !missing.length && !zeros.length;
  const best = cost(minimize(table));
  const mine = cost(blocks);
  return { missing, zeros, small, correct, minimal: correct && mine.terms === best.terms && mine.letters === best.letters };
}

/** Terme als Ausdruck (leer = 0, ein Term ohne Buchstaben = 1). */
export function nodeOfTerms(terms: readonly Term[]): Node {
  if (!terms.length) return C(0);
  const list = terms.map((t) => {
    const lits = t.flatMap((v, i) => (v === null ? [] : [v ? V(VAR_NAMES[i]!) : NOT(V(VAR_NAMES[i]!))]));
    return lits.length ? AND(...lits) : C(1);
  });
  return OR(...list);
}

export { dnf, kvLayout, minimize };
export type { Term };
