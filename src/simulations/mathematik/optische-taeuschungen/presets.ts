/** Beispiele: Jedes zeigt genau, was sein Name sagt. */
import { L } from './common';

/** Behält die genauen Auswahlwerte im Typ. */
const preset = <const V>(id: string, de: string, en: string, values: V) => ({ id, label: L(de, en), values });

export const PRESETS = [
  preset('mueller', 'Müller-Lyer: gleich lang?', 'Müller-Lyer: equally long?', { mode: 'laengen', lf: 'mueller', set: 100, rv: false }),
  preset('nachgemessen', 'Müller-Lyer: nachgemessen', 'Müller-Lyer: measured', { mode: 'laengen', lf: 'mueller', set: 100, rv: true }),
  preset('ponzo', 'Ponzo auf Schienen', 'Ponzo on rails', { mode: 'laengen', lf: 'ponzo', set: 100, rv: false }),
  preset('senkrecht', 'Senkrecht wirkt länger', 'Vertical looks longer', { mode: 'laengen', lf: 'senkrecht', set: 100, rv: true }),
  preset('ebbinghaus', 'Ebbinghaus mit Deckungsprobe', 'Ebbinghaus with overlay test', { mode: 'groessen', gf: 'ebbinghaus', gs: 100, sch: 0.6, rv: true }),
  preset('jastrow', 'Jastrow: Stücke übereinander', 'Jastrow: pieces overlaid', { mode: 'groessen', gf: 'jastrow', sch: 1, rv: true }),
  preset('tische', 'Tischplatten gedreht', 'Turned table tops', { mode: 'groessen', gf: 'tische', sch: 0, rv: false }),
  preset('zoellner', 'Zöllner: Abstand messen', 'Zöllner: measure the gap', { mode: 'linien', li: 'zoellner', st: true, hl: true, mx: 30 }),
  preset('kaffee', 'Kaffeehauswand', 'Café wall', { mode: 'linien', li: 'kaffee', st: true, hl: false }),
  preset('poggendorff', 'Poggendorff: Strich fortsetzen', 'Poggendorff: continue the line', { mode: 'linien', li: 'poggendorff', st: true, hl: false, pg: 9 }),
  preset('penrose', 'Penrose-Dreieck', 'Penrose triangle', { mode: 'unmoeglich', un: 'dreieck', ec: 0, kn: 4 }),
  preset('gedreht', 'Würfelkörper gedreht', 'Body of cubes turned', { mode: 'unmoeglich', un: 'raum', ec: 0, kn: 4, dh: 30, nk: 0 }),
  preset('gabel', 'Teufelsgabel', 'Devil’s fork', { mode: 'unmoeglich', un: 'gabel', ec: 0 }),
  preset('necker', 'Necker-Würfel, Lesart 1', 'Necker cube, reading 1', { mode: 'kipp', kf: 'necker', fl: 1 }),
  preset('vase', 'Vase oder Gesichter', 'Vase or faces', { mode: 'kipp', kf: 'vase', fl: 0 }),
  preset('treppe', 'Treppe halb gedreht', 'Staircase turned by 90°', { mode: 'kipp', kf: 'treppe', dr: 90 }),
  preset('tangram', 'Tangram wird zum Dreieck', 'Tangram becomes a triangle', { mode: 'lege', lg: 'tangram', tf: 'dreieck', mo: 1, tn: 0 }),
  preset('quadrat64', '64 = 65?', '64 = 65?', { mode: 'lege', lg: 'quadrat', fb: '8', mo: 1, zl: true }),
  preset('quadrat25', '25 gegen 24: Überlappung', '25 against 24: overlap', { mode: 'lege', lg: 'quadrat', fb: '5', mo: 1, zl: true }),
  preset('uebung', 'Übung: Aufgabe 1', 'Practice: task 1', { mode: 'ueben', qn: 1 }),
];
