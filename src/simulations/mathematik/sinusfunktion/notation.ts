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
