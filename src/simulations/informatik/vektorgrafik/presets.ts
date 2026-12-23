import { txt as L } from '../../../sim-core/info';
import { TEMPLATES } from './drawing';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

/** Sonne hinter einem großen Rechteck: gespeichert, aber nicht zu sehen. */
export const COVERED = 'k185301r141995d1i6a94';
export const PRESETS = [
  { id: 'house', label: L('Haus: Objekte antippen und ändern', 'House: tap and change objects'), values: val({ mode: 'objekte', ov: 'haus', ob: TEMPLATES.haus, os: 3 }) },
  { id: 'snow', label: L('Schneemann: neun Objekte', 'Snowman: nine objects'), values: val({ mode: 'objekte', ov: 'mann', ob: TEMPLATES.mann, os: 0 }) },
  { id: 'covered', label: L('Ein Kreis ist ganz verdeckt', 'A circle is completely covered'), values: val({ mode: 'objekte', ov: 'haus', ob: COVERED, os: 1 }) },
  { id: 'empty', label: L('Leeres Blatt: selbst zeichnen', 'Empty page: draw it yourself'), values: val({ mode: 'objekte', ov: 'haus', ob: '', os: 0 }) },
  { id: 'both', label: L('Boot: Vektor und Raster nebeneinander', 'Boat: vector and raster side by side'), values: val({ mode: 'zoom', ov: 'boot', ob: TEMPLATES.boot, zr: '32', zf: '1', zc: 'gc' }) },
  { id: 'zoom', label: L('Boot 8-fach vergrößert', 'Boat magnified 8 times'), values: val({ mode: 'zoom', ov: 'boot', ob: TEMPLATES.boot, zr: '64', zf: '8', zc: 'q4' }) },
  { id: 'coarse', label: L('Ampel mit nur 16 × 12 Pixeln', 'Traffic light with only 16 × 12 pixels'), values: val({ mode: 'zoom', ov: 'ampel', ob: TEMPLATES.ampel, zr: '16', zf: '1', zc: 'gc' }) },
  { id: 'circle', label: L('Kreis im Raster 8 × 8', 'Circle in an 8 × 8 grid'), values: val({ mode: 'raster', rf: 'kreis', rn: 8, ra: false, rx: 2, ry: 2 }) },
  { id: 'stairs', label: L('Schräger Balken: Treppenstufen', 'Slanted bar: stair steps'), values: val({ mode: 'raster', rf: 'balken', rn: 16, ra: false, rx: 8, ry: 10 }) },
  { id: 'smooth', label: L('Derselbe Balken mit Kantenglättung', 'The same bar with anti-aliasing'), values: val({ mode: 'raster', rf: 'balken', rn: 16, ra: true, rx: 8, ry: 10 }) },
  { id: 'sign', label: L('Schild: Vektorgrafik ist viel kleiner', 'Sign: the vector graphic is much smaller'), values: val({ mode: 'groesse', gm: 'schild', gw: 1000 }) },
  { id: 'photo', label: L('Foto: Rastergrafik ist kleiner', 'Photo: the raster graphic is smaller'), values: val({ mode: 'groesse', gm: 'foto', gw: 1000 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
