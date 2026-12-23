/** Paritätsbit und Kreuzparität. Bits sind 0 oder 1, Stellen zählen ab 0 von links bzw. oben links. */
export type Parity = 'gerade' | 'ungerade';
export type Bits = readonly number[];

export const ones = (bits: Bits): number => bits.reduce((s, b) => s + b, 0);
export const flip = (bits: Bits, at: readonly number[]): number[] => bits.map((b, i) => (at.includes(i) ? 1 - b : b));

/** Bits aus einem Link; Fehlendes wird 0. */
export function readBits(raw: string, n: number): number[] {
  const d = [...raw].filter((c) => c === '0' || c === '1').map(Number);
  return Array.from({ length: n }, (_, i) => d[i] ?? 0);
}
/** Gekippte Stellen stehen im Link als Buchstaben: a = Stelle 0. */
export function readSpots(raw: string, n: number): number[] {
  const list = [...raw].map((c) => LETTERS.indexOf(c)).filter((i) => i >= 0 && i < n);
  return [...new Set(list)].sort((a, b) => a - b);
}
const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVW';
export const writeSpots = (list: readonly number[]): string =>
  [...list]
    .sort((a, b) => a - b)
    .map((i) => LETTERS[i])
    .join('');
export const toggle = (list: readonly number[], i: number): number[] => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i].sort((a, b) => a - b));

/* ---------------- Ein Paritätsbit ---------------- */
export const parityBit = (data: Bits, kind: Parity): number => (ones(data) % 2) ^ (kind === 'gerade' ? 0 : 1);
export const withParity = (data: Bits, kind: Parity): number[] => [...data, parityBit(data, kind)];
export const parityOk = (all: Bits, kind: Parity): boolean => ones(all) % 2 === (kind === 'gerade' ? 0 : 1);

/** Anzahl der Möglichkeiten, k aus n Stellen zu kippen. */
export function choose(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/* ---------------- Kreuzparität ---------------- */
/** Quadrat mit n × n Datenbits, ergänzt um eine Prüfspalte rechts und eine Prüfzeile unten (gerade Parität). */
export function withCross(data: Bits, n: number): number[] {
  const w = n + 1;
  const out = Array<number>(w * w).fill(0);
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const b = data[r * n + c]!;
      out[r * w + c] = b;
      out[r * w + n]! ^= b;
      out[n * w + c]! ^= b;
      out[w * w - 1]! ^= b;
    }
  return out;
}
/** Zeilen und Spalten, in denen die Zahl der Einsen ungerade ist. */
export function oddLines(all: Bits, w: number): { rows: number[]; cols: number[] } {
  const idx = Array.from({ length: w }, (_, i) => i);
  return {
    rows: idx.filter((r) => idx.reduce((s, c) => s + all[r * w + c]!, 0) % 2),
    cols: idx.filter((c) => idx.reduce((s, r) => s + all[r * w + c]!, 0) % 2),
  };
}
/**
 * Was der Empfänger weiß: `ok` (alles gerade), `spot` (genau eine Zeile und
 * eine Spalte ungerade, also eine Stelle zum Zurückkippen), sonst `lost`.
 */
export type CrossVerdict = { kind: 'ok' } | { kind: 'spot'; at: number } | { kind: 'lost' };
export function judgeCross(all: Bits, w: number): CrossVerdict {
  const { rows, cols } = oddLines(all, w);
  if (!rows.length && !cols.length) return { kind: 'ok' };
  if (rows.length === 1 && cols.length === 1) return { kind: 'spot', at: rows[0]! * w + cols[0]! };
  return { kind: 'lost' };
}
