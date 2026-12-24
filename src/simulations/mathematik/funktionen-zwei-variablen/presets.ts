/** Beispiele im Menü; jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('sattel', 'Sattel: der Bergpass', 'Saddle: the mountain pass', { mode: 'flaeche', fn: 'sattel', x0: 0, y0: 0 }),
  preset('huegel', 'Hügel in Glockenform', 'Bell-shaped hill', { mode: 'flaeche', fn: 'huegel', x0: 0.5, y0: 0.5 }),
  preset('linien', 'Höhenlinien der Schüssel', 'Contour lines of the bowl', { mode: 'hoehen', fn: 'paraboloid', x0: 1, y0: 0.5, st: '0.5', lk: 26 }),
  preset('dicht', 'Dichte Linien = steiler Hang', 'Close lines = steep slope', { mode: 'hoehen', fn: 'huegel', x0: 1, y0: 0, st: '0.25', lk: 60 }),
  preset('schnitte', 'Zwei Schnitte im Sattel', 'Two sections of the saddle', { mode: 'schnitt', fn: 'sattel', x0: 1, y0: 0.5, cut: 'beide', tan: true }),
  preset('welle', 'Welle: Schnitt mit y fest', 'Wave: section with y fixed', { mode: 'schnitt', fn: 'welle', x0: 0.5, y0: 1, cut: 'x', tan: true }),
  preset('steil', 'Gradient: steilster Anstieg', 'Gradient: steepest ascent', { mode: 'gradient', fn: 'huegel', x0: 1, y0: 1, wi: 225 }),
  preset('entlang', 'An der Höhenlinie entlang', 'Along the contour line', { mode: 'gradient', fn: 'paraboloid', x0: 1, y0: 1, wi: 135 }),
  preset('ebene', 'Tangentialebene an den Hügel', 'Tangent plane to the hill', { mode: 'tangential', fn: 'huegel', x0: 0.5, y0: 0.5, dx: 0.8, dy: 0.4 }),
  preset('vier', 'Gipfel, Mulde und zwei Pässe', 'Peak, hollow and two passes', { mode: 'extrema', fn: 'berge', ek: 2, rd: false }),
  preset('falle', 'Tiefpunkt in x und y, trotzdem Sattel', 'Minimum in x and y, yet a saddle', { mode: 'extrema', fn: 'schraeg', ek: 1, rd: false }),
  preset('dnull', 'D = 0 und doch ein Tiefpunkt', 'D = 0 and still a minimum', { mode: 'extrema', fn: 'quart', ek: 1, rd: false }),
  preset('affe', 'Affensattel: D = 0, kein Extremum', 'Monkey saddle: D = 0, no extremum', { mode: 'extrema', fn: 'affe', ek: 1, rd: false }),
  preset('rand', 'Größter Wert liegt am Rand', 'Largest value on the boundary', { mode: 'extrema', fn: 'sattel', ek: 1, rd: true }),
  preset('produkt', 'Größtes Produkt bei x + y = 2', 'Largest product with x + y = 2', { mode: 'neben', nf: 'produkt', nc: 2, nt: 0.5 }),
  preset('abstand', 'Kürzester Weg zur Geraden', 'Shortest way to a line', { mode: 'neben', nf: 'abstand', nc: 2, nt: 0.2 }),
  preset('kreis', 'Ebene über dem Kreis', 'Plane above a circle', { mode: 'neben', nf: 'kreis', nc: 1.5, nt: 0.125 }),
  preset('wandern', 'Wanderkarte mit Höhenprofil', 'Hiking map with height profile', { mode: 'anwendung', ap: 'karte', wk: 60 }),
  preset('dose', 'Volumen einer Dose', 'Volume of a can', { mode: 'anwendung', ap: 'zylinder', zr: 3, zh: 8 }),
  preset('quadrat', 'Größte Fläche bei festem Umfang', 'Largest area for a fixed perimeter', { mode: 'anwendung', ap: 'rechteck', ru: 20, ra: 5 }),
  preset('gerade', 'Beste Ausgleichsgerade', 'Best line of fit', { mode: 'anwendung', ap: 'ausgleich', am: 0.85, ab: 0.55 }),
  preset('ueben', 'Üben: erhöhtes Niveau', 'Practice: advanced level', { mode: 'ueben', qn: 7 }),
];
