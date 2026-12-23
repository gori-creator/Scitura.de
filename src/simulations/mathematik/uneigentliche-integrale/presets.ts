/** Beispiele im Menü; jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('quadrat', '1/x²: unendlich lang, Fläche 1', '1/x²: infinitely long, area 1', { mode: 'grenze', gf: 'invq', gk: 6 }),
  preset('kehrwert', '1/x geht gegen 0, Fläche wächst', '1/x tends to 0, area grows', { mode: 'grenze', gf: 'inv', gk: 7 }),
  preset('exp', 'e^(−x) fällt schnell: Fläche 1', 'e^(−x) falls fast: area 1', { mode: 'grenze', gf: 'exp', gk: 3 }),
  preset('langsam', 'p = 1,1: konvergiert, aber sehr langsam', 'p = 1.1: converges, but very slowly', { mode: 'potenz', pp: 1.1, pm: 6 }),
  preset('grenzfall', 'Grenzfall p = 1', 'Borderline case p = 1', { mode: 'potenz', pp: 1, pm: 6 }),
  preset('geometrisch', 'p = 2: geometrische Beiträge', 'p = 2: geometric contributions', { mode: 'potenz', pp: 2, pm: 4 }),
  preset('wurzelpol', '1/√x am Pol: Fläche 2', '1/√x at the pole: area 2', { mode: 'pol', pc: 'rand', pq: 0.5, pe: 4 }),
  preset('pol1', '1/x am Pol: divergiert', '1/x at the pole: diverges', { mode: 'pol', pc: 'rand', pq: 1, pe: 5 }),
  preset('innen', 'Pol im Inneren: −2 ist falsch', 'Pole inside: −2 is wrong', { mode: 'pol', pc: 'innen', pf: 'quad', pe: 2 }),
  preset('symmetrie', '∫ x dx: 0 ist nur Zufall der Grenzen', '∫ x dx: 0 depends on the limits', { mode: 'beide', bf: 'linear', ba: 5, bs: 'gleich' }),
  preset('doppelt', 'b = 2a ergibt ln 2 statt 0', 'b = 2a gives ln 2 instead of 0', { mode: 'beide', bf: 'bruch', ba: 8, bs: 'doppelt' }),
  preset('arctan', '1/(1 + x²): ganze Achse π', '1/(1 + x²): whole axis π', { mode: 'beide', bf: 'lor', ba: 10, bs: 'gleich' }),
  preset('horn', 'Horn mit endlich Volumen', 'Horn with finite volume', { mode: 'horn', hb: 3, hp: false }),
  preset('farbe', 'Kann man das Horn anstreichen?', 'Can you paint the horn?', { mode: 'horn', hb: 6, hp: true }),
  preset('warte', 'Wartezeit: Gesamtfläche 1', 'Waiting time: total area 1', { mode: 'anwendung', ac: 'warte', aw: 3 }),
  preset('flucht', 'Von der Erde weg: 11,2 km/s', 'Leaving the Earth: 11.2 km/s', { mode: 'anwendung', ac: 'flucht', ag: 'erde', ar: 5 }),
  preset('dosis', 'Fläche unter der Konzentrationskurve', 'Area under the concentration curve', { mode: 'anwendung', ac: 'dosis', ah: '4', at: 4 }),
];
