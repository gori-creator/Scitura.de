import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'table', label: L('Tabelle ausfüllen', 'Fill in the table'), values: val({ mode: 'tabelle', tz: 1, ts: '0' }) },
  { id: 'improve', label: L('Ein Eintrag wird besser', 'An entry gets better'), values: val({ mode: 'tabelle', tz: 1, ts: '6' }) },
  { id: 'finished', label: L('Fertige Tabelle', 'Finished table'), values: val({ mode: 'tabelle', tz: 1, ts: '21' }) },
  { id: 'back', label: L('Weg ablesen', 'Read the path'), values: val({ mode: 'weg', bz: 1, bg: 'H', bt: '' }) },
  { id: 'km', label: L('Kürzeste Strecke', 'Shortest route'), values: val({ mode: 'navi', ng: 'km', nt: 'H', nj: '', nw: '' }) },
  { id: 'min', label: L('Schnellste Fahrt', 'Fastest trip'), values: val({ mode: 'navi', ng: 'min', nt: 'H', nj: '', nw: '' }) },
  { id: 'jam', label: L('Stau auf der Autobahn', 'Traffic jam on the motorway'), values: val({ mode: 'navi', ng: 'min', nt: 'H', nj: 'CF', nw: '' }) },
  { id: 'hops', label: L('Wenigste Straßen', 'Fewest roads'), values: val({ mode: 'navi', ng: 'kanten', nt: 'H', nj: '', nw: '' }) },
  { id: 'swamp', label: L('Um den Sumpf herum', 'Around the swamp'), values: val({ mode: 'gelaende', fo: 'sumpf', ff: '', fa: 'dijkstra', fs: '0' }) },
  { id: 'steps', label: L('Breitensuche im Sumpf', 'Breadth-first in the swamp'), values: val({ mode: 'gelaende', fo: 'sumpf', ff: '', fa: 'breite', fs: '36' }) },
  { id: 'astar', label: L('A* auf der Ebene', 'A* on the plain'), values: val({ mode: 'gelaende', fo: 'ebene', ff: '', fa: 'astern', fs: '0' }) },
  { id: 'negative', label: L('Negative Kante', 'Negative edge'), values: val({ mode: 'grenzen', kw: -4, kp: false, kg: '' }) },
  { id: 'surcharge', label: L('Hilft ein Zuschlag?', 'Does a surcharge help?'), values: val({ mode: 'grenzen', kw: -4, kp: true, kg: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
