/** Beispiele im Menü; jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('pythagoras', 'Kreis um M(1 | −1), r = 4', 'Circle about M(1 | −1), r = 4', { mode: 'kreis', a: 1, b: -1, r: 4, px: 5, py: 2, ph: 0, fz: 'keiner', hk: false }),
  preset('punktauf', 'P(3 | 4) liegt auf dem Kreis um O', 'P(3 | 4) lies on the circle about O', { mode: 'kreis', a: 0, b: 0, r: 5, px: 3, py: 4, ph: 0, fz: 'keiner', hk: false }),
  preset('vorzeichen', 'Fehler: Vorzeichen des Mittelpunkts', 'Mistake: sign of the centre', { mode: 'kreis', a: 3, b: -2, r: 3, px: 6, py: -2, ph: 0, fz: 'vorz', hk: false }),
  preset('quadrat', 'Fehler: r statt r²', 'Mistake: r instead of r²', { mode: 'kreis', a: 0, b: 0, r: 4, px: 4, py: 0, ph: 0, fz: 'radius', hk: false }),
  preset('halbkreise', 'Zwei Halbkreise sind Funktionen', 'Two semicircles are functions', { mode: 'kreis', a: 0, b: 0, r: 5, px: 3, py: 0, ph: 0, fz: 'keiner', hk: true }),
  preset('ergaenzen', 'x² + y² − 4x + 6y − 3 = 0', 'x² + y² − 4x + 6y − 3 = 0', { mode: 'form', gd: -4, ge: 6, gf: -3, fs: 3 }),
  preset('leer', 'Keine Punkte: leere Menge', 'No points: empty set', { mode: 'form', gd: 2, ge: 4, gf: 10, fs: 3 }),
  preset('punktmenge', 'Ein einziger Punkt', 'A single point', { mode: 'form', gd: -6, ge: 2, gf: 10, fs: 3 }),
  preset('sekante', 'Sekante y = x + 1', 'Secant y = x + 1', { mode: 'gerade', a: 0, b: 0, r: 5, gt: 'steigung', gm: 1, gn: 1 }),
  preset('beruehrt', 'Tangente y = 5', 'Tangent y = 5', { mode: 'gerade', a: 0, b: 0, r: 5, gt: 'steigung', gm: 0, gn: 5 }),
  preset('senkrecht', 'Senkrechte Tangente x = 6', 'Vertical tangent x = 6', { mode: 'gerade', a: 1, b: 0, r: 5, gt: 'senkrecht', gk: 6 }),
  preset('tpunkt', 'Tangente in T(3 | 4)', 'Tangent at T(3 | 4)', { mode: 'tangente', tm: 'punkt', a: 0, b: 0, r: 5, ti: 2 }),
  preset('tseite', 'Senkrechte Tangente in T(5 | 0)', 'Vertical tangent at T(5 | 0)', { mode: 'tangente', tm: 'punkt', a: 0, b: 0, r: 5, ti: 0 }),
  preset('taussen', 'Tangenten von P(7 | 2)', 'Tangents from P(7 | 2)', { mode: 'tangente', tm: 'aussen', a: 0, b: 0, r: 3, px: 7, py: 2 }),
  preset('potenz', 'Zwei Kreise: Potenzgerade', 'Two circles: radical line', { mode: 'zwei', a: 0, b: 0, r: 4, c: 5, e: 1, s: 3 }),
  preset('innen', 'Berührung von innen', 'Touching from inside', { mode: 'zwei', a: 0, b: 0, r: 5, c: 2, e: 0, s: 3 }),
  preset('mast', 'Zwei Handymasten', 'Two mobile masts', { mode: 'anwendung', ac: 'mast', mr: 4, mz: true, px: 0, py: 1 }),
  preset('ortung', 'Ortung mit drei Stationen', 'Locating with three stations', { mode: 'anwendung', ac: 'ortung', px: 2, py: 1, fe: 0, os: 3 }),
  preset('messfehler', 'Ortung mit Messfehler', 'Locating with a measuring error', { mode: 'anwendung', ac: 'ortung', px: 2, py: 1, fe: 1, os: 3 }),
  preset('bogen', 'Brückenbogen: 12 m weit, 4 m hoch', 'Bridge arch: 12 m span, 4 m rise', { mode: 'anwendung', ac: 'bruecke', bs: 12, bh: 4, bx: 0, bw: 4, bv: 3 }),
  preset('zuhoch', 'Laster passt nicht durch den Bogen', 'A lorry does not fit through the arch', { mode: 'anwendung', ac: 'bruecke', bs: 10, bh: 4, bx: 1.5, bw: 3, bv: 4 }),
];
