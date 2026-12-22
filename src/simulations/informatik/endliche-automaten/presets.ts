import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'turnstile', label: L('Drehkreuz: Münze und Drücken', 'Turnstile: coin and push'), values: val({ mode: 'alltag', ea: 'kreuz', ev: 'M' }) },
  { id: 'lights', label: L('Fußgängerampel', 'Pedestrian lights'), values: val({ mode: 'alltag', ea: 'ampel', ev: 'TZ' }) },
  { id: 'door', label: L('Türcode 1 3 2 mit Fehlversuch', 'Door code 1 3 2 with a wrong try'), values: val({ mode: 'alltag', ea: 'tuer', ev: '1213' }) },
  { id: 'drinks', label: L('Getränkeautomat: 1 € und 50 ct', 'Drinks machine: €1 and 50 ct'), values: val({ mode: 'alltag', ea: 'trank', ev: 'ZE' }) },
  { id: 'contains-ab', label: L('Wort prüfen: enthält ab', 'Check a word: contains ab'), values: val({ mode: 'wort', wa: 'ab', rv: false, w: 'baab' }) },
  { id: 'binary3', label: L('Binärzahl durch 3 teilbar: 1100 = 12', 'Binary number divisible by 3: 1100 = 12'), values: val({ mode: 'wort', wa: 'bin3', rv: false, w: '1100' }) },
  { id: 'decimal', label: L('Eingabe prüfen: Kommazahl', 'Check an input: decimal number'), values: val({ mode: 'wort', wa: 'komma', rv: false, w: 'zz,z' }) },
  { id: 'error-state', label: L('Fehlerzustand: beginnt nicht mit ab', 'Error state: does not start with ab'), values: val({ mode: 'wort', wa: 'anfab', rv: false, w: 'bab' }) },
  { id: 'riddle', label: L('Rätsel: Welche Sprache ist das?', 'Riddle: which language is this?'), values: val({ mode: 'wort', wa: 'drei', rv: true, w: 'abaa' }) },
  { id: 'fill-table', label: L('Diagramm → Tabelle', 'Diagram → table'), values: val({ mode: 'tabelle', ri: 'tab', tn: 3 }) },
  { id: 'draw-graph', label: L('Tabelle → Diagramm', 'Table → diagram'), values: val({ mode: 'tabelle', ri: 'graph', tn: 5 }) },
  { id: 'build-even', label: L('Entwerfen: gerade Anzahl von a', 'Design: even number of a'), values: val({ mode: 'bauen', zl: 'gerade', cb: '' }) },
  { id: 'find-bug', label: L('Fehler suchen: endet auf ab', 'Find the mistake: ends with ab'), values: val({ mode: 'bauen', zl: 'endab', cb: '05b010c4012jb100' }) },
  { id: 'too-many', label: L('Richtig, aber zu viele Zustände', 'Correct, but too many states'), values: val({ mode: 'bauen', zl: 'enda', cb: '058010c4112j8010' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
