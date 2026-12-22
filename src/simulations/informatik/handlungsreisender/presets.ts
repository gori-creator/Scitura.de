import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'tour', label: L('Sieben Städte', 'Seven cities'), values: val({ mode: 'tour', kn: 7, kk: 1, kc: '', tw: '', tb: false }) },
  { id: 'crossing', label: L('Kreuzung im Weg', 'A crossing in the trip'), values: val({ mode: 'tour', kn: 5, kk: 1, kc: '', tw: 'DBCE', tb: false }) },
  { id: 'twelve', label: L('Alle 12 Rundreisen', 'All 12 round trips'), values: val({ mode: 'alle', kn: 5, kk: 1, kc: '', as: '0' }) },
  { id: 'many', label: L('2520 Rundreisen', '2520 round trips'), values: val({ mode: 'alle', kn: 8, kk: 1, kc: '', as: '0' }) },
  { id: 'nearest', label: L('Immer zur nächsten', 'Always to the nearest'), values: val({ mode: 'nachbar', kn: 7, kk: 1, kc: '', ns: 'A', nw: '', nv: '0' }) },
  { id: 'detour', label: L('Der lange Rückweg', 'The long way back'), values: val({ mode: 'nachbar', kn: 7, kk: 1, kc: '', ns: 'A', nw: 'BDGCEF', nv: '0' }) },
  { id: 'stuck', label: L('Verbessern steckt fest', 'Improving gets stuck'), values: val({ mode: 'nachbar', kn: 9, kk: 1, kc: '', ns: 'H', nw: 'DBACGIEF', nv: '0' }) },
  { id: 'pack', label: L('Selbst packen', 'Pack it yourself'), values: val({ mode: 'rucksack', gn: 1, gk: 10, gr: 'nutzen', gp: '', gz: false }) },
  { id: 'greedy', label: L('Drei Regeln im Vergleich', 'Comparing three rules'), values: val({ mode: 'rucksack', gn: 1, gk: 10, gr: 'nutzen', gp: '02', gz: true }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
