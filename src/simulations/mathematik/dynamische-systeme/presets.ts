/** Beispiele im Menü; jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('hasen', 'Hasen und Füchse schwingen', 'Hares and foxes oscillate', { mode: 'raeuber', a: 1, c: 1.5, x0: 30, y0: 5, tm: 4, mw: false }),
  preset('mittel', 'Mittelwerte = Gleichgewicht', 'Means = equilibrium', { mode: 'raeuber', a: 1, c: 1.5, x0: 40, y0: 10, tm: 8, mw: true }),
  preset('ruhe', 'Start im Gleichgewicht', 'Start at equilibrium', { mode: 'raeuber', a: 1, c: 1.5, x0: 20, y0: 10, tm: 10 }),
  preset('neutral', 'Geschlossene Bahnen (neutral stabil)', 'Closed orbits (neutrally stable)', { mode: 'feld', a: 1, c: 1.5, x0: 35, y0: 10, gr: false, nk: true }),
  preset('daempfung', 'Begrenztes Beutewachstum: Spirale', 'Limited prey growth: spiral', { mode: 'feld', a: 1, c: 1.5, x0: 40, y0: 4, gr: true, gk: 60, nk: true }),
  preset('aussterben', 'K zu klein: Räuber sterben aus', 'K too small: predators die out', { mode: 'feld', a: 1, c: 1.5, x0: 15, y0: 8, gr: true, gk: 20 }),
  preset('p1', 'r = 2,8: fester Wert', 'r = 2.8: fixed value', { mode: 'logistisch', r: 2.8, xs: 0.2, ln: 30 }),
  preset('p2', 'r = 3,2: Periode 2', 'r = 3.2: period 2', { mode: 'logistisch', r: 3.2, xs: 0.2, ln: 30 }),
  preset('p3', 'r = 3,83: Periode 3 mitten im Chaos', 'r = 3.83: period 3 inside chaos', { mode: 'logistisch', r: 3.83, xs: 0.2, ln: 40 }),
  preset('chaos', 'r = 3,9: Chaos', 'r = 3.9: chaos', { mode: 'logistisch', r: 3.9, xs: 0.2, ln: 40 }),
  preset('baum', 'Das ganze Feigenbaum-Diagramm', 'The whole Feigenbaum diagram', { mode: 'feigenbaum', fw: 'ganz', ru: 3.2 }),
  preset('kaskade', 'Verdopplungen 2, 4, 8', 'Doublings 2, 4, 8', { mode: 'feigenbaum', fw: 'kaskade', ru: 3.55 }),
  preset('fenster', 'Fenster mit Periode 3', 'Period-3 window', { mode: 'feigenbaum', fw: 'drei', ru: 3.835 }),
  preset('kopie', 'Eine kleine Kopie im Fenster', 'A small copy inside the window', { mode: 'feigenbaum', fw: 'kopie', ru: 3.845 }),
  preset('empfindlich', 'Winziger Unterschied, ganz andere Folge', 'Tiny difference, entirely different sequence', { mode: 'empfindlich', er: 3.9, ex: 0.2, ed: '6', en: 50 }),
  preset('zahm', 'Ohne Chaos bleibt der Unterschied klein', 'Without chaos the difference stays small', { mode: 'empfindlich', er: 3.2, ex: 0.2, ed: '2', en: 40 }),
  preset('flocke', 'Koch-Schneeflocke Stufe 4', 'Koch snowflake stage 4', { mode: 'fraktal', fk: 'koch', fn: 4, hk: true }),
  preset('dreieck', 'Sierpinski: drei Kopien', 'Sierpinski: three copies', { mode: 'fraktal', fk: 'sierpinski', fn: 5, hk: true }),
  preset('cantor', 'Cantor-Menge', 'Cantor set', { mode: 'fraktal', fk: 'cantor', fn: 5, hk: false }),
  preset('spiel', 'Chaos-Spiel mit 30 000 Punkten', 'Chaos game with 30,000 points', { mode: 'fraktal', fk: 'spiel', np: '30000', hk: false }),
  preset('glatt', 'Glatter Bogen: Länge wird π/2', 'Smooth arc: length tends to π/2', { mode: 'kueste', ck: 'bogen', lk: 5 }),
  preset('kueste', 'Zerklüftete Küste', 'Ragged coast', { mode: 'kueste', ck: 'kueste', lk: 4 }),
  preset('kochkueste', 'Koch-Kurve: Länge ohne Grenze', 'Koch curve: length without bound', { mode: 'kueste', ck: 'koch', lk: 4 }),
  preset('periode2', 'Mandelbrot: c = −1 pendelt', 'Mandelbrot: c = −1 oscillates', { mode: 'mandel', mz: 'ganz', cr: -1, ci: 0, mn: 12 }),
  preset('logist', 'c = −1,7548 pendelt mit Periode 3', 'c = −1.7548 cycles with period 3', { mode: 'mandel', mz: 'antenne', cr: -1.7548, ci: 0, mn: 24 }),
];
