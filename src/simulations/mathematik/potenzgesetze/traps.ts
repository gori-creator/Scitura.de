/**
 * „Typische Fehler“ zu den Gesetzen. Für manche Zahlen wäre eine solche
 * Ungleichung zufällig doch richtig (z. B. 2² · 2² = 2^(2·2)); dann wird die
 * Zeile weggelassen.
 */
export type TrapLaw = 'mul' | 'div' | 'powpow' | 'prodpow';

export interface TrapInput {
  law: TrapLaw;
  /** Basis-Zahlen; bei `sym` werden nur die Buchstaben gezeigt. */
  a: number;
  b: number;
  m: number;
  n: number;
  sym: boolean;
  /** Basis und Hochzahlen als Text. */
  A: string;
  B: string;
  S: (v: number) => string;
}

const same = (x: number, y: number) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));

export function traps({ law, a, b, m, n, sym, A, B, S }: TrapInput): string[] {
  const out: string[] = [];
  const add = (isEqual: boolean, text: string) => {
    if (!isEqual) out.push(text);
  };
  // Mit Buchstaben gilt die Aussage „im Allgemeinen“: nur gleiche Terme ausschließen
  const x = sym ? 7.3 : a;
  const y = sym ? 4.7 : b;
  if (law === 'mul') {
    add(m + n === m * n, `${A}${S(m)} · ${A}${S(n)} ≠ ${A}${S(m * n)}`);
    add(same(x ** m + x ** n, x ** (m + n)), `${A}${S(m)} + ${A}${S(n)} ≠ ${A}${S(m + n)}`);
  } else if (law === 'div') {
    add(n === 0 || same(m - n, m / n), `${A}${S(m)} : ${A}${S(n)} ≠ ${A}^(${m} : ${n})`);
    add(false, `${A}⁰ ≠ 0`);
  } else if (law === 'powpow') {
    add(m * n === m + n, `(${A}${S(m)})${S(n)} ≠ ${A}${S(m + n)}`);
    add(m ** n === m * n, `${A}^((${m}${S(n)})) ≠ (${A}${S(m)})${S(n)}`);
  } else {
    add(same((x + y) ** n, x ** n + y ** n), `(${A} + ${B})${S(n)} ≠ ${A}${S(n)} + ${B}${S(n)}`);
  }
  return out;
}
