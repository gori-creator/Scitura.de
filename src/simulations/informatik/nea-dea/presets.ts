import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'ends-ab', label: L('Endet auf ab', 'Ends with ab'), values: val({ mode: 'lauf', bm: 'ab', w: 'aab', k: '3', gs: false, gp: '' }) },
  { id: 'contains-aba', label: L('Textsuche: enthält aba', 'Text search: contains aba'), values: val({ mode: 'lauf', bm: 'aba', w: 'babab', k: '5', gs: false, gp: '' }) },
  { id: 'guess-fail', label: L('Falsch geraten: trotzdem akzeptiert', 'Wrong guess: accepted anyway'), values: val({ mode: 'lauf', bm: 'ab', w: 'aab', k: '0', gs: true, gp: '0000' }) },
  { id: 'two-dogs', label: L('Zwei Suchhunde: aa oder bb', 'Two search dogs: aa or bb'), values: val({ mode: 'lauf', bm: 'paar', w: 'abba', k: '3', gs: false, gp: '' }) },
  { id: 'construct', label: L('Teilmengen: endet auf ab', 'Powerset: ends with ab'), values: val({ mode: 'menge', bm: 'ab', k: '3', sm: false }) },
  { id: 'trap', label: L('Fangzustand: die leere Menge', 'Trap state: the empty set'), values: val({ mode: 'menge', bm: 'rand', k: '2', sm: false }) },
  { id: 'epsilon', label: L('ε-Übergänge und ε-Hülle', 'ε-transitions and ε-closure'), values: val({ mode: 'menge', bm: 'oder', k: '2', sm: false }) },
  { id: 'do-it', label: L('Teilmengen selbst machen', 'Do the construction yourself'), values: val({ mode: 'menge', bm: 'paar', k: '0', sm: true }) },
  { id: 'third-last', label: L('Drittletztes Zeichen: 8 Zustände', 'Third from the end: 8 states'), values: val({ mode: 'vergleich', bm: 'hinten', n: 3, w: 'abbaa', k: '5' }) },
  { id: 'fourth-last', label: L('Viertletztes Zeichen: 16 Zustände', 'Fourth from the end: 16 states'), values: val({ mode: 'vergleich', bm: 'hinten', n: 4, w: 'babaab', k: '6' }) },
  { id: 'same-language', label: L('Gleiche Sprache, nicht 2ⁿ', 'Same language, not 2ⁿ'), values: val({ mode: 'vergleich', bm: 'ab', w: 'abab', k: '4' }) },
  { id: 'own', label: L('Eigener NEA: vorletztes Zeichen b', 'Own NFA: second to last is b'), values: val({ mode: 'eigen', cb: '34130440000', w: 'abba', k: '4' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
