/**
 * Gleichungen und Terme als Formelsatz-Texte (zwischen Dollarzeichen zu
 * setzen). Vorzeichen werden so geschrieben, wie man sie von Hand schreibt:
 * aus y − (−1) wird y + 1.
 */
import { nf, type View } from './common';
import { surdOf, surdText, surdValue, type Circle } from './model';

type V = Pick<View, 'fmt'>;

/** „x^2“, „(x − 3)^2“ oder „(y + 1)^2“. */
export function square(v: V, name: string, centre: number): string {
  if (centre === 0) return `${name}^2`;
  return `(${name} ${centre > 0 ? '−' : '+'} ${nf(v, Math.abs(centre), 4)})^2`;
}

/** Kreisgleichung in Mittelpunktsform; rechte Seite r². */
export const circleEq = (v: V, c: Circle): string => `${square(v, 'x', c.a)} + ${square(v, 'y', c.b)} = ${nf(v, c.r * c.r, 4)}`;
/** Gleiche Form mit beliebiger rechter Seite. */
export const squaresEq = (v: V, a: number, b: number, q: number): string => `${square(v, 'x', a)} + ${square(v, 'y', b)} = ${nf(v, q, 4)}`;

/** Summand mit Vorzeichen: „+ 3x“, „− y“; leer bei 0. */
export function term(v: V, k: number, name: string, first = false): string {
  if (Math.abs(k) < 1e-9) return '';
  const abs = Math.abs(k);
  const body = name && Math.abs(abs - 1) < 1e-9 ? name : `${nf(v, abs, 4)}${name}`;
  if (first) return k < 0 ? `−${body}` : body;
  return ` ${k < 0 ? '−' : '+'} ${body}`;
}

/** Allgemeine Form x² + y² + Dx + Ey + F = 0. */
export const generalEq = (v: V, D: number, E: number, F: number): string => `x^2 + y^2${term(v, D, 'x')}${term(v, E, 'y')}${term(v, F, '')} = 0`;

/** Gerade y = m·x + n. */
export function lineEq(v: V, m: number, n: number): string {
  if (Math.abs(m) < 1e-9) return `y = ${nf(v, n, 4)}`;
  return `y = ${term(v, m, 'x', true)}${term(v, n, '')}`;
}

/** Gerade u·x + w·y = k; eine verschwindende Zahl fällt weg. */
export function implicitEq(v: V, u: number, w: number, k: number): string {
  const left = `${term(v, u, 'x', true)}${term(v, w, 'y', Math.abs(u) < 1e-9)}`;
  return `${left || '0'} = ${nf(v, k, 4)}`;
}

/** Wurzel einer Zahl: exakt, wo es einfach geht, dazu gerundet. */
export function rootText(v: V, value: number, d = 2): string {
  const approx = Math.sqrt(value);
  const s = surdOf(value);
  const rounded = nf(v, approx, d);
  const exact = Math.abs(approx - Math.round(approx * 10 ** d) / 10 ** d) < 1e-9;
  if (!s) return `${exact ? '=' : '≈'} ${rounded}`;
  if (s.m === 1 && s.d <= 4) return `= ${nf(v, surdValue(s), 4)}`;
  if (s.k <= 40 && s.m < 400 && s.d <= 16) return `= $${surdText(s)}$ ≈ ${rounded}`;
  return `≈ ${rounded}`;
}
