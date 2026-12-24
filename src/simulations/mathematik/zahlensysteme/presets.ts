/** Beispiele: Jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('zehner', '47 in Zehnerpäckchen', '47 grouped in tens', { mode: 'buendeln', bg: '10', bn: 47, bs: 3 }),
  preset('zweier', '13 in Zweierpäckchen', '13 grouped in twos', { mode: 'buendeln', bg: '2', bn: 13, bs: 3 }),
  preset('dutzend', 'Dutzend und Gros: 200 Dinge', 'Dozen and gross: 200 objects', { mode: 'buendeln', bg: '12', bn: 200, bs: 3 }),
  preset('elf', '11 zur Basis 2', '11 in base 2', { mode: 'stellen', sb: 2, sn: 11 }),
  preset('hex', '255 zur Basis 16', '255 in base 16', { mode: 'stellen', sb: 16, sn: 255 }),
  preset('null', 'Die Null in 205', 'The zero in 205', { mode: 'stellen', sb: 10, sn: 205 }),
  preset('teilen', '13 durch Teilen umrechnen', 'Convert 13 by dividing', { mode: 'umrechnen', uw: 'div', ub: 2, un: 13, us: 13 }),
  preset('potenz', '100 mit der größten Potenz', '100 with the largest power', { mode: 'umrechnen', uw: 'pot', ub: 8, un: 100, us: 13 }),
  preset('zurueck', 'Zurück ins Zehnersystem', 'Back into base ten', { mode: 'umrechnen', uw: 'zurueck', ub: 5, un: 194, us: 13 }),
  preset('rom', 'Römisch: 1994 aufbauen', 'Roman: building 1994', { mode: 'roemisch', ra: 'bauen', rn: 1994, rs: 15 }),
  preset('lesen', 'Römisch: CDXLIV lesen', 'Roman: reading CDXLIV', { mode: 'roemisch', ra: 'lesen', rn: 444, rs: 15 }),
  preset('jahr', 'Jahreszahl 1894 am Haus', 'The year 1894 on a house', { mode: 'roemisch', ra: 'jahr', rn: 1894 }),
  preset('uhr', 'Uhr mit IIII', 'Clock with IIII', { mode: 'roemisch', ra: 'uhr', rh: 4, rv: true }),
  preset('aegypten', 'Ägyptisch: 1 326', 'Egyptian: 1326', { mode: 'alt', av: 'aeg', an: 1326, es: false }),
  preset('gemischt', 'Ägyptisch durcheinander', 'Egyptian in jumbled order', { mode: 'alt', av: 'aeg', an: 1326, es: true }),
  preset('babylon', 'Babylonisch: 75', 'Babylonian: 75', { mode: 'alt', av: 'bab', bz: 75, bl: false }),
  preset('luecke', 'Babylon: 3605 ohne Lückenzeichen', 'Babylon: 3605 without a gap sign', { mode: 'alt', av: 'bab', bz: 3605, bl: false }),
  preset('zeit', '2 h 30 min 15 s', '2 h 30 min 15 s', { mode: 'alt', av: 'zeit', th: 2, tm: 30, ts: 15 }),
  preset('maya', 'Maya: 2026', 'Maya: 2026', { mode: 'alt', av: 'maya', mn: 2026 }),
  preset('vergleich', '2026 in sechs Schreibweisen', '2026 in six ways', { mode: 'vergleich', vn: 2026, vb: 2 }),
  preset('nullv', 'Die Null im Vergleich', 'Zero compared', { mode: 'vergleich', vn: 0, vb: 2 }),
  preset('aufgabe', 'Aufgabe 1 üben', 'Practise task 1', { mode: 'ueben', qn: 1, qa: '' }),
];
