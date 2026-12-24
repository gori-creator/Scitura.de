/** Beispiele im Menü; jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('hoelzer', 'Streichholzquadrate: immer 3 dazu', 'Matchstick squares: always 3 more', { mode: 'entdecken', mu: 'hoelzer', n: 5 }),
  preset('dreieck', 'Dreieckszahlen als Kegel', 'Triangular numbers as pins', { mode: 'entdecken', mu: 'dreieck', n: 4 }),
  preset('kreis', 'Kreisgebiete: 1, 2, 4, 8, 16 … 31', 'Regions in a circle: 1, 2, 4, 8, 16 … 31', { mode: 'entdecken', mu: 'kreis', n: 6 }),
  preset('fibonacci', 'Fibonacci als Quadrate', 'Fibonacci as squares', { mode: 'entdecken', mu: 'fibonacci', n: 8 }),
  preset('ueberholt', 'Verdoppeln überholt „immer 5 mehr“', 'Doubling overtakes “always 5 more”', { mode: 'vergleich', a: 1, d: 5, vq: '2', m: 10 }),
  preset('fallend', 'Fallend: minus 1 gegen mal 1/2', 'Falling: minus 1 versus times 1/2', { mode: 'vergleich', a: 5, d: -1, vq: '0.5', m: 8 }),
  preset('einsdurchn', '1/n mit ε = 0,05: N = 21', '1/n with ε = 0.05: N = 21', { mode: 'grenz', sq: 'inv', eps: '0.05', gm: 'wahr' }),
  preset('zweiHaeufung', 'Zwei Häufungspunkte: kein Grenzwert', 'Two accumulation points: no limit', { mode: 'grenz', sq: 'zwei', eps: '0.2', gm: 'eigen', gv: 1 }),
  preset('konstant', 'Die Folge erreicht ihren Grenzwert', 'The sequence reaches its limit', { mode: 'grenz', sq: 'konst', eps: '0.1', gm: 'wahr' }),
  preset('eulerzahl', '(1 + 1/n)ⁿ und die Zahl e', '(1 + 1/n)ⁿ and the number e', { mode: 'grenz', sq: 'euler', eps: '0.1', gm: 'wahr' }),
  preset('gauss', 'Gauß: 1 + 2 + … + 10', 'Gauss: 1 + 2 + … + 10', { mode: 'summen', sk: 'arith', sa: 1, sd: 1, s: 10 }),
  preset('quadratsumme', '1 + 3 + 5 + … = n²', '1 + 3 + 5 + … = n²', { mode: 'summen', sk: 'ungerade', s: 6 }),
  preset('abzug', 'Abziehtrick: q = 3', 'Subtraction trick: q = 3', { mode: 'summen', sk: 'geom', sa: 1, q: '3', s: 5 }),
  preset('halb', '1 + 1/2 + 1/4 + … = 2', '1 + 1/2 + 1/4 + … = 2', { mode: 'unendlich', rk: 'geom', a: 1, q: '0.5', k: 10 }),
  preset('drittel', '3 + 1 + 1/3 + … = 4,5', '3 + 1 + 1/3 + … = 4.5', { mode: 'unendlich', rk: 'geom', a: 3, q: '1/3', k: 8 }),
  preset('harmonisch', 'Harmonisch: Blöcke von mindestens ½', 'Harmonic: blocks of at least ½', { mode: 'unendlich', rk: 'harm', hm: 8 }),
  preset('sparen', 'Sparplan: 1200 € im Jahr, 3 %', 'Savings plan: €1200 a year, 3 %', { mode: 'anwendung', ac: 'spar', sr: 1200, zp: 3, t: 10, vb: false }),
  preset('schuld', 'Kredit, dessen Rate nur die Zinsen deckt', 'Loan whose instalment only covers interest', { mode: 'anwendung', ac: 'kredit', ks: 20000, zp: 5, kr: 1000, kt: 10 }),
  preset('ball', 'Ball aus 2 m: 6 m Weg', 'Ball from 2 m: 6 m path', { mode: 'anwendung', ac: 'ball', bh: 2, bq: 0.5, bn: 5 }),
  preset('neun', '0,999… = 1', '0.999… = 1', { mode: 'anwendung', ac: 'dezimal', dz: '9', dn: 4 }),
  preset('flocke', 'Koch-Flocke: Umfang gegen ∞', 'Koch snowflake: perimeter to ∞', { mode: 'anwendung', ac: 'koch', kn: 4 }),
];
