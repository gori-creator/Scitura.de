/** Schreibweisen für Zahlen mit Vorzeichen, Punkte und Winkel. */
import { nf, type View } from './common';

type V = Pick<View, 'fmt'>;

/** Summand mit Vorzeichen: „+ 3“ oder „− 3“; leer bei 0. */
export function plus(v: V, x: number, d = 2, tail = ''): string {
  const r = Math.round(x * 10 ** d) / 10 ** d;
  if (r === 0) return '';
  return ` ${r < 0 ? '−' : '+'} ${nf(v, Math.abs(r), d)}${tail}`;
}
/** Negative Zahlen in Klammern. */
export const paren = (v: V, x: number, d = 2): string => (Math.round(x * 10 ** d) < 0 ? `(${nf(v, x, d)})` : nf(v, x, d));
/** Winkel in Grad. */
export const deg = (v: V, x: number, d = 1): string => `${nf(v, x, d)}°`;
/** Punkt „(3 | −4)“. */
export const point = (v: V, p: readonly [number, number], d = 2): string => `(${nf(v, p[0], d)} | ${nf(v, p[1], d)})`;
/** Winkel als Vielfaches von π, wenn er ein Vielfaches von 15° ist, sonst gerundet. */
export function radText(v: V, degrees: number): string {
  const k = Math.round(degrees / 15);
  if (Math.abs(degrees - 15 * k) > 1e-9) return `≈ ${nf(v, (degrees * Math.PI) / 180, 3)}`;
  if (k === 0) return '= 0';
  const g = gcd(Math.abs(k), 12);
  const num = k / g;
  const den = 12 / g;
  const top = `${num === 1 ? '' : num === -1 ? '−' : num < 0 ? `−${-num}` : num}π`;
  return den === 1 ? `= ${top}` : `= \\f{${top}}{${den}}`;
}
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
