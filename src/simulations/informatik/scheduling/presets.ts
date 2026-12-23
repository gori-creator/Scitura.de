import { DEFAULT_ROWS, rowValues, txt as L, type Row } from './data';

const BOOK = DEFAULT_ROWS.slice(0, 4);
const CONVOY: Row[] = [
  [0, 10, 3],
  [1, 1, 3],
  [2, 2, 3],
  [3, 1, 3],
];
const SAME: Row[] = [
  [0, 6, 2],
  [0, 3, 3],
  [0, 8, 1],
  [0, 2, 4],
];
const GAPS: Row[] = [
  [2, 3, 2],
  [3, 2, 1],
  [9, 4, 3],
];
const LONG: Row[] = [
  [0, 12, 3],
  [1, 2, 3],
  [2, 2, 3],
  [3, 2, 3],
  [4, 2, 3],
];

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'book', label: L('Vier Prozesse nach Ankunft (FCFS)', 'Four processes by arrival (FCFS)'), values: { ...val({ mode: 'ablauf', alg: 'fcfs', io: false, st: '0', sel: 1 }), ...rowValues(BOOK) } },
  { id: 'rr', label: L('Round Robin mit Zeitscheibe 2', 'Round Robin with time slice 2'), values: { ...val({ mode: 'ablauf', alg: 'rr', q: 2, cs: 0, io: false, st: '6', sel: 1 }), ...rowValues(BOOK) } },
  { id: 'io', label: L('Mit Ein-/Ausgabe: der Zustand „wartend“', 'With input/output: the state “blocked”'), values: { ...val({ mode: 'ablauf', alg: 'fcfs', io: true, st: '3', sel: 1 }), ...rowValues(BOOK) } },
  { id: 'gaps', label: L('Leerlauf: Niemand ist bereit', 'Idle: nobody is ready'), values: { ...val({ mode: 'ablauf', alg: 'fcfs', io: false, st: '7', sel: 1 }), ...rowValues(GAPS) } },
  { id: 'convoy', label: L('Langer Prozess zuerst: alle stauen sich', 'Long process first: all queue up'), values: { ...val({ mode: 'vergleich', alg: 'fcfs', q: 2 }), ...rowValues(CONVOY) } },
  { id: 'same', label: L('Alle kommen gleichzeitig', 'All arrive at the same time'), values: { ...val({ mode: 'vergleich', alg: 'sjf', q: 2 }), ...rowValues(SAME) } },
  { id: 'numbers', label: L('Kennzahlen zum Lehrbuchbeispiel', 'Key figures of the textbook example'), values: { ...val({ mode: 'zahlen', alg: 'srtf', q: 2, mt: 'w', sel: 1 }), ...rowValues(BOOK) } },
  { id: 'response', label: L('Antwortzeit: Round Robin antwortet früh', 'Response time: Round Robin answers early'), values: { ...val({ mode: 'zahlen', alg: 'rr', q: 2, mt: 'r', sel: 3 }), ...rowValues(BOOK) } },
  { id: 'tiny', label: L('Zeitscheibe 1 mit Umschaltkosten', 'Time slice 1 with switching cost'), values: { ...val({ mode: 'scheibe', q: 1, cs: 1 }), ...rowValues(BOOK) } },
  { id: 'medium', label: L('Zeitscheibe 4 mit Umschaltkosten', 'Time slice 4 with switching cost'), values: { ...val({ mode: 'scheibe', q: 4, cs: 1 }), ...rowValues(BOOK) } },
  { id: 'huge', label: L('Große Zeitscheibe: wie First Come First Served', 'Large time slice: like First Come First Served'), values: { ...val({ mode: 'scheibe', q: 12, cs: 0 }), ...rowValues(BOOK) } },
  { id: 'long', label: L('Ein langer Prozess und vier kurze', 'One long process and four short ones'), values: { ...val({ mode: 'scheibe', q: 2, cs: 0 }), ...rowValues(LONG) } },
  { id: 'starve', label: L('Verhungern: X kommt kaum dran', 'Starvation: X hardly gets a turn'), values: val({ mode: 'fair', fa: 'hunger', hs: 'prio', hn: 6, al: 0 }) },
  { id: 'aging', label: L('Altern hilft gegen das Verhungern', 'Ageing helps against starvation'), values: val({ mode: 'fair', fa: 'hunger', hs: 'prio', hn: 6, al: 2 }) },
  { id: 'starve-sjf', label: L('Verhungern bei Shortest Job First', 'Starvation with Shortest Job First'), values: val({ mode: 'fair', fa: 'hunger', hs: 'sjf', hn: 8 }) },
  { id: 'illusion', label: L('Scheinbar alles gleichzeitig', 'Seemingly everything at once'), values: { ...val({ mode: 'fair', fa: 'illusion', st: '7' }), ...rowValues(BOOK) } },
  { id: 'cores', label: L('Ausblick: zwei Kerne', 'Outlook: two cores'), values: { ...val({ mode: 'fair', fa: 'kerne', km: 2 }), ...rowValues(SAME) } },
  { id: 'myth', label: L('Irrtum: Kürzester zuerst ist immer am besten', 'Misconception: shortest first is always best'), values: val({ mode: 'irrtum', ir: 2 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
