/** Prüfziffern von EAN-13 (auch ISBN-13), EAN-8 und ISBN-10. Ohne Anzeige. */
export type Kind = 'ean' | 'isbn';
/** So viele Ziffern stehen vor der Prüfziffer. */
export const BODY: Record<Kind, number> = { ean: 12, isbn: 9 };
export const MODULUS: Record<Kind, number> = { ean: 10, isbn: 11 };

/** Gewicht der Stelle `i` (ab 0); die letzte Stelle ist die Prüfziffer. */
export const weight = (kind: Kind, i: number): number => (kind === 'ean' ? (i % 2 ? 3 : 1) : 10 - i);
/** Ziffern aus einer Eingabe: nur 0–9, fehlende hinten mit 0 ergänzt. */
export function readBody(kind: Kind, raw: string): number[] {
  const d = [...raw.replace(/\D/g, '')].slice(0, BODY[kind]).map(Number);
  return [...d, ...Array<number>(BODY[kind] - d.length).fill(0)];
}
export const sumOf = (kind: Kind, digits: readonly number[]): number => digits.reduce((s, d, i) => s + d * weight(kind, i), 0);
/** Prüfziffer: ergänzt die Summe zum nächsten Vielfachen; 10 steht bei der ISBN-10 für X. */
export function checkDigit(kind: Kind, body: readonly number[]): number {
  const m = MODULUS[kind];
  return (m - (sumOf(kind, body) % m)) % m;
}
export const complete = (kind: Kind, body: readonly number[]): number[] => [...body, checkDigit(kind, body)];
export const isValid = (kind: Kind, digits: readonly number[]): boolean => sumOf(kind, digits) % MODULUS[kind] === 0;
/** Ziffer als Zeichen; 10 ist X. */
export const digitText = (d: number): string => (d === 10 ? 'X' : String(d));
export const numberText = (digits: readonly number[]): string => digits.map(digitText).join('');
/** So viele Werte darf die Stelle `i` annehmen: X gibt es nur ganz hinten. */
export const valuesAt = (kind: Kind, i: number): number => (kind === 'isbn' && i === BODY.isbn ? 11 : 10);

export const change = (kind: Kind, digits: readonly number[], i: number): number[] => digits.map((d, k) => (k === i ? (d + 1) % valuesAt(kind, i) : d));
/** Vertauscht die Stellen `i` und `i + 1`; bei der ISBN-10 darf X nicht nach vorn. */
export function swap(kind: Kind, digits: readonly number[], i: number): number[] | null {
  const [a, b] = [digits[i], digits[i + 1]];
  if (a === undefined || b === undefined || b >= valuesAt(kind, i)) return null;
  return digits.map((d, k) => (k === i ? b : k === i + 1 ? a : d));
}
export interface Tally {
  found: number;
  all: number;
}
/** Alle Möglichkeiten, genau eine Ziffer falsch zu tippen. */
export function singleErrors(kind: Kind, digits: readonly number[]): Tally {
  const t = { found: 0, all: 0 };
  digits.forEach((d, i) => {
    for (let x = 0; x < valuesAt(kind, i); x++) {
      if (x === d) continue;
      t.all++;
      if (
        !isValid(
          kind,
          digits.map((y, k) => (k === i ? x : y)),
        )
      )
        t.found++;
    }
  });
  return t;
}
/** Alle Möglichkeiten, zwei verschiedene Nachbarn zu vertauschen. */
export function swapErrors(kind: Kind, digits: readonly number[]): Tally {
  const t = { found: 0, all: 0 };
  for (let i = 0; i + 1 < digits.length; i++) {
    const s = swap(kind, digits, i);
    if (!s || digits[i] === digits[i + 1]) continue;
    t.all++;
    if (!isValid(kind, s)) t.found++;
  }
  return t;
}

/** EAN-8: Gewichte 3, 1, 3 … von links, die Prüfziffer hat Gewicht 1. */
export const weight8 = (i: number): number => (i % 2 ? 1 : 3);
export const sum8 = (digits: readonly number[]): number => digits.reduce((s, d, i) => s + d * weight8(i), 0);
export const check8 = (body: readonly number[]): number => (10 - (sum8(body) % 10)) % 10;
