/** Beispiele: Jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('gold', 'Goldene Teilung (10 cm)', 'Golden division (10 cm)', { mode: 'teilen', sl: 10, t: 0.618 }),
  preset('halb', 'Halbieren: nicht golden', 'Halving: not golden', { mode: 'teilen', sl: 10, t: 0.5 }),
  preset('dreiviertel', 'Teilpunkt bei 75 %', 'Point at 75 %', { mode: 'teilen', sl: 20, t: 0.75 }),
  preset('phi', 'Herleitung von φ', 'Deriving φ', { mode: 'zahl', hs: 6, zb: 'quadrat' }),
  preset('kehrwert', '1 : φ = φ − 1 im Bild', '1 : φ = φ − 1 in a picture', { mode: 'zahl', hs: 6, zb: 'rest' }),
  preset('innen', 'Innere Teilung Schritt für Schritt', 'Inner division step by step', { mode: 'bau', kv: 'innen', st: 1, ab: 10 }),
  preset('aussen', 'Äußere Teilung (fertig)', 'Outer division (finished)', { mode: 'bau', kv: 'aussen', st: 5, ab: 8 }),
  preset('spirale', 'Goldene Spirale', 'Golden spiral', { mode: 'rechteck', rv: 'gold', de: 8, sp: 'beide' }),
  preset('a4', 'DIN A4 ist nicht golden', 'A4 is not golden', { mode: 'rechteck', rv: 'a4', de: 6, sp: 'keine' }),
  preset('breit', '16 : 9 und Quadrate', '16 : 9 and squares', { mode: 'rechteck', rv: 'v169', de: 6, sp: 'keine' }),
  preset('fuenf', 'Fünfeck: Diagonale und Seite', 'Pentagon: diagonal and side', { mode: 'fuenfeck', fm: 'diagonale', se: 5 }),
  preset('dreieck', 'Goldenes Dreieck', 'Golden triangle', { mode: 'fuenfeck', fm: 'dreieck', se: 5, lv: 4 }),
  preset('stern', 'Stern im Stern', 'Star inside a star', { mode: 'fuenfeck', fm: 'stern', se: 8, lv: 4 }),
  preset('fib', 'Fibonacci-Quotienten', 'Fibonacci ratios', { mode: 'fibo', fa: 'quotient', nn: 12, a1: 1, a2: 1 }),
  preset('lucas', 'Andere Startzahlen (1, 3)', 'Other start (1, 3)', { mode: 'fibo', fa: 'quotient', nn: 12, a1: 1, a2: 3 }),
  preset('kette', 'Kettenbruch aus Einsen', 'Continued fraction of ones', { mode: 'fibo', fa: 'kette', nn: 5 }),
  preset('goldwinkel', 'Goldener Winkel 137,5°', 'Golden angle 137.5°', { mode: 'blatt', w: 137.5, cnt: 200, bl: 'kerne', ar: true }),
  preset('neunzig', 'Winkel 90°: nur vier Strahlen', 'Angle 90°: only four rays', { mode: 'blatt', w: 90, cnt: 120, bl: 'kerne', ar: false }),
  preset('pflanze', 'Blätter einer Rosette', 'Leaves of a rosette', { mode: 'blatt', w: 137.5, cnt: 40, bl: 'blaetter', ar: false }),
  preset('karte', 'Bankkarte nachmessen', 'Measure a bank card', { mode: 'messen', ob: 'karte', err: 1 }),
  preset('tempel', 'Parthenon: wo misst man?', 'Parthenon: where to measure?', { mode: 'messen', ob: 'giebel', err: 3 }),
  preset('nautilus', 'Nautilus und goldene Spirale', 'Nautilus and golden spiral', { mode: 'messen', ob: 'nautilus' }),
  preset('wahl', 'Welches Rechteck gefällt dir?', 'Which rectangle do you like?', { mode: 'messen', ob: 'wahl', rw: 0 }),
  preset('aufgabe', 'Aufgabe 1 üben', 'Practise task 1', { mode: 'ueben', qn: 1, qa: '' }),
];
