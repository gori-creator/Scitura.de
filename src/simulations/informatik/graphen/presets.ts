import { txt as L } from '../../../sim-core/info';
import { START_EDGES } from './graph';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'friends', label: L('Freundschaften', 'Friendships'), values: val({ mode: 'modell', mk: 'freunde', me: START_EDGES.freunde }) },
  { id: 'follow', label: L('Wer folgt wem?', 'Who follows whom?'), values: val({ mode: 'modell', mk: 'folgen', me: START_EDGES.folgen }) },
  { id: 'roads', label: L('Straßen mit Längen', 'Roads with lengths'), values: val({ mode: 'modell', mk: 'strassen', me: START_EDGES.strassen }) },
  { id: 'matrix', label: L('Matrix ausfüllen', 'Fill in the matrix'), values: val({ mode: 'matrix', mr: 'matrix', md: false, mz: 1, mf: '' }) },
  { id: 'matrix-directed', label: L('Matrix mit Pfeilen', 'Matrix with arrows'), values: val({ mode: 'matrix', mr: 'matrix', md: true, mz: 1, mf: '' }) },
  { id: 'draw', label: L('Graph aus Matrix', 'Graph from a matrix'), values: val({ mode: 'matrix', mr: 'graph', md: false, mz: 2, mf: '' }) },
  { id: 'bfs', label: L('Breadth-First Search (BFS)', 'Breadth-First Search (BFS)'), values: val({ mode: 'suche', sg: 'netz', sa: 'breite', sv: 'A', ss: '0' }) },
  { id: 'dfs', label: L('Depth-First Search (DFS)', 'Depth-First Search (DFS)'), values: val({ mode: 'suche', sg: 'netz', sa: 'tiefe', sv: 'A', ss: '0' }) },
  { id: 'maze', label: L('Labyrinth', 'Maze'), values: val({ mode: 'suche', sg: 'labyrinth', sa: 'tiefe', sv: 'A', ss: '0' }) },
  { id: 'split', label: L('Zwei getrennte Teile', 'Two separate parts'), values: val({ mode: 'suche', sg: 'teile', sa: 'breite', sv: 'A', ss: '0' }) },
  { id: 'kruskal', label: L('Spannbaum mit Kruskal', 'Spanning tree with Kruskal'), values: val({ mode: 'spannbaum', pa: 'kruskal', pz: 1, ps: '0' }) },
  { id: 'prim', label: L('Spannbaum mit Prim', 'Spanning tree with Prim'), values: val({ mode: 'spannbaum', pa: 'prim', pz: 1, ps: '0' }) },
  { id: 'house', label: L('Haus vom Nikolaus', 'House of Santa Claus'), values: val({ mode: 'wege', wa: 'euler', wg: 'haus', wp: '' }) },
  { id: 'bridges', label: L('Sieben Brücken', 'Seven bridges'), values: val({ mode: 'wege', wa: 'euler', wg: 'bruecken', wp: '' }) },
  { id: 'hamilton', label: L('Hamiltonweg', 'Hamiltonian path'), values: val({ mode: 'wege', wa: 'hamilton', wg: 'windrad', wp: '' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
