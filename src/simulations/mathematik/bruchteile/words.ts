/** Wörter und Zahltexte: Nennernamen, Dezimaldarstellung. */
import { decimalExpansion } from './model';
import type { View } from './ui';

const DE = ['Ganze', 'Halbe', 'Drittel', 'Viertel', 'Fünftel', 'Sechstel', 'Siebtel', 'Achtel', 'Neuntel', 'Zehntel', 'Elftel', 'Zwölftel'];
const EN = ['wholes', 'halves', 'thirds', 'quarters', 'fifths', 'sixths', 'sevenths', 'eighths', 'ninths', 'tenths', 'elevenths', 'twelfths'];
const DE1 = ['Ganzes', 'Halbes', 'Drittel', 'Viertel', 'Fünftel', 'Sechstel', 'Siebtel', 'Achtel', 'Neuntel', 'Zehntel', 'Elftel', 'Zwölftel'];
const EN1 = ['whole', 'half', 'third', 'quarter', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];

/** „3 Viertel“, „1 Halbes“, „5 sixths“. */
export function parts(count: number, n: number, lang: 'de' | 'en'): string {
  const list = lang === 'de' ? (count === 1 ? DE1 : DE) : count === 1 ? EN1 : EN;
  return `${count} ${list[n - 1] ?? `/${n}`}`;
}

/** „= 0,75 = 75 %“ bzw. mit Periode und „≈“. */
export function decimalLine(v: View, z: number, n: number): string {
  const d = decimalExpansion(z, n);
  const sep = v.lang === 'de' ? ',' : '.';
  const dec = !d.pre && !d.period ? String(d.integer) : `${d.integer}${sep}${d.pre}${d.period ? `${d.period}…` : ''}`;
  const period = d.period ? ` (${v.say('Periode', 'recurring')} ${d.period})` : '';
  return `= ${dec}${period} ${d.period ? '≈' : '='} ${v.fmt.num((z / n) * 100, 1)} %`;
}
