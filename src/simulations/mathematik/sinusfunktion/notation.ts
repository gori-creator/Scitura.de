/** Schreibweisen mit π. */
import { formatPiFraction, type Formatter } from '../../../sim-core';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** Vielfaches k · π/12 als „3π/4“; 0 als „0“. */
export const piUnits = (k: number): string => formatPiFraction((k * Math.PI) / 12) ?? '0';

/** 2π/n für ganzzahliges n als Bruch: n = 120 → „π/60“. */
export function twoPiOver(n: number): string {
  const t = gcd(2, n);
  const num = 2 / t;
  const den = n / t;
  return `${num === 1 ? '' : num}π${den === 1 ? '' : `/${den}`}`;
}

/** „t − 30“, „t + 30“ oder „t“. */
export const shifted = (x: string, c: number, fmt: Formatter, text?: string): string =>
  Math.abs(c) < 1e-9 ? x : `${x} ${c > 0 ? '−' : '+'} ${text ?? fmt.num(Math.abs(c))}`;

/**
 * Formeln in Fließtext nicht mitten in der Zeile trennen („p = π“, „2 · sin(3x)“).
 * Ist eine Formel dafür zu lang, darf sie vor + und − (außerhalb von Klammern) und nach = umbrechen.
 */
export function holdFormulas(s: string, max = 24): string {
  const NB = '\u00a0';
  let depth = 0;
  let bound = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    // Nur Klammern direkt an einem Namen oder Term zählen: „sin(2x − 1)“, nicht „(nach rechts positiv)“
    if (ch === '(' && (depth > 0 || (i > 0 && !/\s/.test(s[i - 1]!)))) depth++;
    else if (ch === ')' && depth > 0) depth--;
    const nearOp = ch === ' ' && (/[=≈·×÷:+−]/.test(s[i + 1] ?? '') && s[i + 2] === ' ' ? true : /[=≈·×÷:+−]/.test(s[i - 1] ?? '') && s[i - 2] === ' ');
    bound += ch === ' ' && (depth > 0 || nearOp) ? NB : ch;
  }
  return bound
    .split(' ')
    .map((word) => {
      if (word.length <= max) return word;
      let d = 0;
      let out = '';
      for (let i = 0; i < word.length; i++) {
        const ch = word[i]!;
        if (ch === '(') d++;
        else if (ch === ')') d--;
        const breakable = d === 0 && ch === NB && (/[+−]/.test(word[i + 1] ?? '') || word[i - 1] === '=');
        out += breakable ? ' ' : ch;
      }
      return out;
    })
    .join(' ');
}
