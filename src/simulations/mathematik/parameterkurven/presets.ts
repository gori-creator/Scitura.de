/** Beispiele im Menü; jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('parabelbahn', 'Parabelbahn: x(t), y(t)', 'Parabolic path: x(t), y(t)', { mode: 'punkt', pa: 'parabel', ru: 'normal', sp: 65, vg: false, hk: false }),
  preset('rueckwaerts', 'Kreis rückwärts durchlaufen', 'Circle traced backwards', { mode: 'punkt', pa: 'kreis', ru: 'rueck', ma: 3, sp: 35, vg: true, hk: false }),
  preset('beschleunigt', 'Gerade, immer schneller', 'Line, faster and faster', { mode: 'punkt', pa: 'gerade', ru: 'beschl', sp: 70, vg: true, hk: false }),
  preset('ellipsenwinkel', 'Ellipse: t ist nicht der Polarwinkel', 'Ellipse: t is not the polar angle', { mode: 'punkt', pa: 'ellipse', ru: 'normal', ma: 4, mb: 2, sp: 13, vg: false, hk: true }),
  preset('lissajous', 'Lissajous-Figur 3 : 2', 'Lissajous figure 3 : 2', { mode: 'punkt', pa: 'lissajous', ru: 'normal', fm: 3, fn: 2, fp: 90, sp: 100, vg: false, hk: false }),
  preset('wurf', 'Ballwurf: Bahn aus der Zeit', 'Throwing a ball: path from time', { mode: 'elim', el: 'wurf', st: 3, v0: 12, al: 40, h: 1.5, sp: 40, cw: false }),
  preset('winkelvergleich', '30°, 45°, 60° aus 3 m Höhe', '30°, 45°, 60° from 3 m height', { mode: 'elim', el: 'wurf', st: 3, v0: 10, al: 45, h: 3, sp: 100, cw: true }),
  preset('halbgerade', 'x = t²: nur eine Halbgerade', 'x = t²: only a ray', { mode: 'elim', el: 'strahl', st: 3, sp: 80 }),
  preset('halbkreis', 'Nur der obere Halbkreis', 'Only the upper semicircle', { mode: 'elim', el: 'halb', st: 3, sp: 60 }),
  preset('zykloide', 'Zykloide: Rad auf der Straße', 'Cycloid: wheel on a road', { mode: 'roll', rk: 'zyk', rr: 1, rd: 1, sp: 30 }),
  preset('schleifen', 'Punkt außerhalb des Rads: Schleifen', 'Point outside the wheel: loops', { mode: 'roll', rk: 'zyk', rr: 1, rd: 1.75, sp: 100 }),
  preset('astroide', 'Astroide: Rad 1 : 4 innen', 'Astroid: wheel 1 : 4 inside', { mode: 'roll', rk: 'hypo', rr: 1, rn: 4, rd: 1, sp: 100 }),
  preset('herzrolle', 'Kardioide aus zwei gleichen Kreisen', 'Cardioid from two equal circles', { mode: 'roll', rk: 'epi', rr: 1.5, rn: 1, rd: 1, sp: 65 }),
  preset('quadrant3', 'Punkt im 3. Quadranten', 'Point in the 3rd quadrant', { mode: 'polar', pm: 'k2p', px: -3, py: -2, nv: false }),
  preset('arctanfalle', 'Falle: nur arctan(y/x)', 'Trap: arctan(y/x) only', { mode: 'polar', pm: 'k2p', px: -3, py: 2, nv: true }),
  preset('negatives-r', 'Negatives r: Gegenrichtung', 'Negative r: opposite direction', { mode: 'polar', pm: 'p2k', pr: -3, pw: 60 }),
  preset('sektor', 'Ringsektor 2 ≤ r ≤ 4', 'Annular sector 2 ≤ r ≤ 4', { mode: 'polar', pm: 'bereich', r1: 2, r2: 4, p1: 30, p2: 150 }),
  preset('rose3', 'Rosette k = 3: drei Blätter', 'Rose k = 3: three petals', { mode: 'kurven', pk: 'rose', ka: 3, kk: 3, sp: 100, wd: false }),
  preset('rose4', 'Rosette k = 2: vier Blätter', 'Rose k = 2: four petals', { mode: 'kurven', pk: 'rose', ka: 3, kk: 2, sp: 100, wd: false }),
  preset('archimedes', 'Archimedische Spirale: gleiche Abstände', 'Archimedean spiral: equal spacing', { mode: 'kurven', pk: 'spirale', ka: 1.5, sp: 100, wd: true }),
  preset('logspirale', 'Logarithmische Spirale: Faktor 2', 'Logarithmic spiral: factor 2', { mode: 'kurven', pk: 'log', ka: 4, sp: 100, wd: true }),
  preset('kardioide', 'Kardioide', 'Cardioid', { mode: 'kurven', pk: 'kardioide', ka: 4, sp: 60, wd: false }),
  preset('lemniskate', 'Lemniskate mit Lücke', 'Lemniscate with a gap', { mode: 'kurven', pk: 'lemniskate', ka: 4, sp: 22, wd: false }),
  preset('spitze', 'Zykloide: Spitze ohne Tempo', 'Cycloid: cusp with zero speed', { mode: 'tangente', tk: 'zykloide', ta: 1, sp: 50, sk: false }),
  preset('sekante', 'Sekante wird zur Tangente', 'Secant turns into tangent', { mode: 'tangente', tk: 'parabel', sp: 75, sk: true, dt: 1 }),
  preset('ellipsentempo', 'Tempo auf der Ellipse', 'Speed on an ellipse', { mode: 'tangente', tk: 'ellipse', ta: 3, tb: 2, sp: 15, sk: false }),
];
