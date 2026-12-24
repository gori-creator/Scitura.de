import { txt as L } from './concepts';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'start', label: L('Einstieg: Daumen auf dem Schlauch', 'Start: thumb on the hose'), values: val({ mode: 'engstelle', v1: 0.5, d: 2, eng: 25, lv: 'einfach' }) },
  { id: 'formel', label: L('Kontinuität mit Zahlen', 'Continuity with numbers'), values: val({ mode: 'engstelle', v1: 0.8, d: 2.5, eng: 20, lv: 'genau' }) },
  { id: 'pipes', label: L('Bernoulli: drei Steigrohre', 'Bernoulli: three standpipes'), values: val({ mode: 'bernoulli', bv: 0.5, be: 30, bd: 2, h1: 80, rb: false, vm: false, bs: 'hoehen' }) },
  { id: 'energie', label: L('Bernoulli: Höhen addieren sich', 'Bernoulli: heads add up'), values: val({ mode: 'bernoulli', bv: 0.8, be: 30, bd: 2, h1: 100, rb: false, vm: false, bs: 'energie' }) },
  { id: 'guess', label: L('Irrtum: Stau erhöht den Druck?', 'Misconception: piling up raises pressure?'), values: val({ mode: 'bernoulli', bv: 0.5, be: 25, bd: 2, h1: 80, rb: false, vm: true, bs: 'hoehen' }) },
  { id: 'friction', label: L('Mit Reibung: hinten fehlt Höhe', 'With friction: head is lost'), values: val({ mode: 'bernoulli', bv: 1.5, be: 50, bd: 1, h1: 120, rb: true, vm: false, bs: 'energie' }) },
  { id: 'suction', label: L('Unterdruck: Luft wird angesaugt', 'Low pressure: air is drawn in'), values: val({ mode: 'bernoulli', bv: 1.2, be: 20, bd: 2, h1: 40, rb: false, vm: false, bs: 'hoehen' }) },
  { id: 'cavitation', label: L('Kavitation: Wasser verdampft', 'Cavitation: water boils'), values: val({ mode: 'bernoulli', bv: 2.5, be: 10, bd: 2, h1: 50, rb: false, vm: false, bs: 'hoehen' }) },
  { id: 'jets', label: L('Drei Löcher: welches spritzt weit?', 'Three holes: which jet goes farthest?'), values: val({ mode: 'ausfluss', tp: 1, ly: 50, dl: 10, st: false, h3: true, nf: true }) },
  { id: 'drain', label: L('Behälter läuft leer', 'The tank drains'), values: val({ mode: 'ausfluss', tp: 1.2, ly: 10, dl: 20, st: true, h3: false, nf: false }) },
  { id: 'cruise', label: L('Flügel: Luft oben schneller', 'Wing: faster on top'), values: val({ mode: 'fluegel', fs: 'stromlinien', v: 40, al: 6, fa: 16, sk: 8, sym: false, fm: 1100 }) },
  { id: 'cp', label: L('Flügel: Druckverteilung', 'Wing: pressure distribution'), values: val({ mode: 'fluegel', fs: 'druck', v: 40, al: 8, fa: 16, sk: 8, sym: false, fm: 1100 }) },
  { id: 'downwash', label: L('Flügel: Luft nach unten', 'Wing: air pushed down'), values: val({ mode: 'fluegel', fs: 'kraft', v: 40, al: 6, fa: 16, sk: 8, sym: false, fm: 1100 }) },
  { id: 'symmetric', label: L('Symmetrisches Profil trägt auch', 'A symmetric profile lifts too'), values: val({ mode: 'fluegel', fs: 'stromlinien', v: 40, al: 8, fa: 16, sk: 8, sym: true, fm: 1100 }) },
  { id: 'stall', label: L('Strömungsabriss', 'Stall'), values: val({ mode: 'fluegel', fs: 'stromlinien', v: 30, al: 21, fa: 16, sk: 8, sym: false, fm: 1100 }) },
  { id: 'bike', label: L('Radfahrer bei 20 km/h', 'Cyclist at 20 km/h'), values: val({ mode: 'widerstand', wt: 'fahrt', kp: 'aufrecht', kv: 20, wg: 0, gp: 'kraft', dv: false }) },
  { id: 'doubled', label: L('Doppelt so schnell: 8-fache Leistung?', 'Twice as fast: 8 times the power?'), values: val({ mode: 'widerstand', wt: 'fahrt', kp: 'auto', kv: 60, wg: 0, gp: 'leistung', dv: true }) },
  { id: 'chute', label: L('Fallschirm: gleichmäßiges Sinken', 'Parachute: steady descent'), values: val({ mode: 'widerstand', wt: 'fall', mf: 90, sa: 40 }) },
  { id: 'shapes', label: L('Form schlägt Fläche', 'Shape beats area'), values: val({ mode: 'widerstand', wt: 'form', kv: 100, fz: 0.5 }) },
  { id: 'calm', label: L('Laminar: Farbfaden bleibt', 'Laminar: the dye thread stays'), values: val({ mode: 'laminar', fl: 'wasser', rv: 0.1, rd: 10 }) },
  { id: 'wild', label: L('Turbulent: Faden zerreißt', 'Turbulent: the thread breaks up'), values: val({ mode: 'laminar', fl: 'wasser', rv: 0.8, rd: 20 }) },
  { id: 'honey', label: L('Honig: auch schnell ruhig', 'Honey: calm even when fast'), values: val({ mode: 'laminar', fl: 'honig', rv: 1, rd: 20 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
