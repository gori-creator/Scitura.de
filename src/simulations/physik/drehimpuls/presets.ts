import { txt as L } from './concepts';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'twin', label: L('Gerade und Drehung: gleiche Zahlen', 'Straight and rotation: equal numbers'), values: val({ mode: 'vergleich', m: 2, F: 4, J: 2, M: 4, t: 2 }) },
  { id: 'heavy', label: L('Schweres Schwungrad, leichter Wagen', 'Heavy flywheel, light cart'), values: val({ mode: 'vergleich', m: 1, F: 4, J: 8, M: 4, t: 3 }) },
  { id: 'near', label: L('Massen nah an der Achse', 'Masses close to the axis'), values: val({ mode: 'traegheit', tt: 'stange', ma: 2, ra: 0.2, mb: 2, rb: 0.2, ms: 1, md: 2 }) },
  { id: 'far', label: L('Massen weit außen', 'Masses far out'), values: val({ mode: 'traegheit', tt: 'stange', ma: 2, ra: 0.8, mb: 2, rb: 0.8, ms: 1, md: 2 }) },
  { id: 'hoop', label: L('Ring: alle Masse außen', 'Hoop: all mass outside'), values: val({ mode: 'traegheit', tt: 'koerper', kb: 'ring', mk: 2, rk: 0.3, ax: 0 }) },
  { id: 'steiner', label: L('Steiner: Scheibe um eine Randachse', 'Parallel axis: disc about its rim'), values: val({ mode: 'traegheit', tt: 'koerper', kb: 'zylinder', mk: 2, rk: 0.3, ax: 0.3 }) },
  { id: 'door', label: L('Tür am Griff: 40 N·m', 'Door at the handle: 40 N·m'), values: val({ mode: 'traegheit', tt: 'moment', fk: 50, rm: 0.8, bw: 90 }) },
  { id: 'doorskew', label: L('Schräg ziehen bei 30°', 'Pull at 30°'), values: val({ mode: 'traegheit', tt: 'moment', fk: 50, rm: 0.8, bw: 30 }) },
  { id: 'pirouette', label: L('Pirouette: Arme heran', 'Pirouette: arms in'), values: val({ mode: 'pirouette', hm: 3, r1: 0.9, r2: 0.2, n1: 0.5, ph: 100, gr: 'omega', ff: false }) },
  { id: 'work', label: L('Arbeit der Arme: Fläche unter F', 'Work of the arms: area under F'), values: val({ mode: 'pirouette', hm: 3, r1: 0.9, r2: 0.2, n1: 0.5, ph: 100, gr: 'force', ff: false }) },
  { id: 'wrong', label: L('Falsche Vorstellung: E bleibt gleich', 'Wrong idea: E stays the same'), values: val({ mode: 'pirouette', hm: 3, r1: 0.9, r2: 0.2, n1: 0.5, ph: 100, gr: 'omega', ff: true }) },
  { id: 'disks', label: L('Scheibe auf ruhende Scheibe', 'Disc onto a resting disc'), values: val({ mode: 'stoss', st: 'scheiben', m1: 4, d1: 0.3, s1: 3, m2: 4, d2: 0.3, s2: 0, sp: 100 }) },
  { id: 'against', label: L('Gegensinnig drehende Scheiben', 'Discs spinning in opposite directions'), values: val({ mode: 'stoss', st: 'scheiben', m1: 4, d1: 0.3, s1: 3, m2: 2, d2: 0.3, s2: -3, sp: 100 }) },
  { id: 'jump', label: L('Kind springt aufs Karussell', 'Child jumps onto a roundabout'), values: val({ mode: 'stoss', st: 'karussell', km: 150, kr: 1.5, nk: 0, pm: 40, pv: 3, bet: 90, sp: 100 }) },
  { id: 'race', label: L('Wettrollen bei 15°', 'Rolling race at 15°'), values: val({ mode: 'rollen', al: 15, bm: 1, br: 5, mu: 0.5, bk: 'kugel', zw: false, tr: 1.2 }) },
  { id: 'fairness', label: L('Schwer gegen leicht: gleichauf', 'Heavy against light: level'), values: val({ mode: 'rollen', al: 15, bm: 2, br: 5, mu: 0.5, bk: 'kugel', zw: true, tr: 1 }) },
  { id: 'slip', label: L('Steil und glatt: der Ring gleitet', 'Steep and slippery: the hoop slides'), values: val({ mode: 'rollen', al: 30, bm: 1, br: 5, mu: 0.2, bk: 'ring', zw: false, tr: 0.8 }) },
  { id: 'wheel', label: L('Rad am Seil: Präzession', 'Wheel on a rope: precession'), values: val({ mode: 'kreisel', kt: 'felge', wm: 2, wr: 0.3, wd: 0.15, wn: 5, ps: 30 }) },
  { id: 'stop', label: L('Rad ohne Drehung: kippt', 'Wheel without spin: tips'), values: val({ mode: 'kreisel', kt: 'felge', wm: 2, wr: 0.3, wd: 0.15, wn: 0, ps: 30 }) },
  { id: 'comet', label: L('Komet: r·v bleibt gleich', 'Comet: r·v stays the same'), values: val({ mode: 'kreisel', kt: 'planet', pa: 2, pe: 0.6, pp: 0 }) },
  { id: 'pass', label: L('Vorbeiflug: L ohne Drehung', 'Fly-by: L without rotation'), values: val({ mode: 'kreisel', kt: 'vorbei', vm: 2, vv: 3, vb: 1.5, vx: -2 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
