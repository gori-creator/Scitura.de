/** Beispiele der Simulation „Grenzen der Berechenbarkeit“. */
import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'countdown', label: L('Herunterzählen: hält schnell', 'Counting down: halts fast'), values: val({ mode: 'halt', pg: 'countdown', gs: 'offen', k: 0, lim: 200, wy: false }) },
  { id: 'grow', label: L('Immer größer: Warten hilft nicht', 'Ever larger: waiting does not help'), values: val({ mode: 'halt', pg: 'grow', gs: 'ewig', k: 200, lim: 200, wy: false }) },
  { id: 'swap', label: L('Wiederholter Zustand als Beweis', 'A repeated state as proof'), values: val({ mode: 'halt', pg: 'swap', gs: 'ewig', k: 20, lim: 200, wy: false }) },
  { id: 'surprise', label: L('Überraschung: erst spät fertig', 'Surprise: done very late'), values: val({ mode: 'halt', pg: 'euler', gs: 'offen', k: 200, lim: 200, wy: false }) },
  { id: 'open', label: L('Niemand weiß es', 'Nobody knows'), values: val({ mode: 'halt', pg: 'odd', gs: 'unbekannt', k: 0, lim: 2000, wy: true }) },
  { id: 'collatz27', label: L('Collatz ab 27', 'Collatz from 27'), values: val({ mode: 'collatz', cn: 27, ck: 5001, lg: false }) },
  { id: 'collatz97', label: L('Collatz ab 97, logarithmisch', 'Collatz from 97, logarithmic'), values: val({ mode: 'collatz', cn: 97, ck: 5001, lg: true }) },
  { id: 'proof', label: L('Der Widerspruch mit strange', 'The contradiction with strange'), values: val({ mode: 'widerspruch', tl: 'beweis', an: 'offen', k: 0 }) },
  { id: 'diagonal', label: L('Diagonaltabelle 4 × 4', 'Diagonal table 4 × 4'), values: val({ mode: 'widerspruch', tl: 'tabelle', sz: 4, dg: '1011010011010010', zr: 2 }) },
  { id: 'checker', label: L('Prüfer austricksen: Geduld bis 100', 'Fool the checker: patience up to 100'), values: val({ mode: 'pruefer', pc: 'bound', kb: 100, gt: '11111111111', cp: 3 }) },
  { id: 'careful', label: L('Vorsichtiger Prüfer: nie falsch', 'Careful checker: never wrong'), values: val({ mode: 'pruefer', pc: 'careful', kb: 100, gt: '11111111111', cp: -1 }) },
  { id: 'sort', label: L('Zwölf Probleme einordnen', 'Classify twelve problems'), values: val({ mode: 'klassen', zu: '000000000000', kt: 1, chk: false }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
