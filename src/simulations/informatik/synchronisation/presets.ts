import { txt as L } from './tasks';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'lost', label: L('Verlorene Buchung: abwechselnd A und B', 'Lost booking: A and B take turns'), values: val({ mode: 'wettlauf', fa: 'zehn', sq: 'ababab' }) },
  { id: 'after', label: L('Glück gehabt: A ganz vor B', 'Lucky: all of A before B'), values: val({ mode: 'wettlauf', fa: 'zehn', sq: 'aaabbb' }) },
  { id: 'window', label: L('B liest mitten in A: 70 statt 120', 'B reads in the middle of A: 70 instead of 120'), values: val({ mode: 'wettlauf', fa: 'aus', sq: 'abaabb' }) },
  { id: 'lock', label: L('Mit Sperre: B muss warten', 'With a lock: B has to wait'), values: val({ mode: 'sperre', fa: 'zehn', lk: 'ganz', sp: 'aaabbb' }) },
  { id: 'lock-write', label: L('Sperre nur beim Schreiben: zu wenig', 'Lock only while writing: not enough'), values: val({ mode: 'sperre', fa: 'zehn', lk: 'schreiben', sp: 'aaabbbaaabbb' }) },
  { id: 'lock-own', label: L('Jeder mit eigener Sperre: nutzlos', 'Each with its own lock: useless'), values: val({ mode: 'sperre', fa: 'zehn', lk: 'eigene', sp: 'aaaabbbbaabb' }) },
  { id: 'park', label: L('Parkhaus voll: zwei Autos warten', 'Car park full: two cars wait'), values: val({ mode: 'semaphor', sa: 'parkhaus', pl: 3, ev: 'kkkkk', os: true }) },
  { id: 'park-nosem', label: L('Parkhaus ohne Semaphor: zu viele Autos', 'Car park without a semaphore: too many cars'), values: val({ mode: 'semaphor', sa: 'parkhaus', pl: 3, ev: 'kkkkk', os: false }) },
  { id: 'buffer', label: L('Voller Puffer: Erzeuger wartet', 'Full buffer: producer waits'), values: val({ mode: 'semaphor', sa: 'puffer', pl: 3, ev: 'pppp', os: true }) },
  { id: 'deadlock', label: L('Verklemmung: A hat den Drucker, B den Scanner', 'Deadlock: A has the printer, B the scanner'), values: val({ mode: 'verklemmung', va: 'graph', hl: 'keine', ds: 'ab' }) },
  { id: 'ordered', label: L('Gleiche Reihenfolge: B wartet, aber kein Kreis', 'Same order: B waits, but no cycle'), values: val({ mode: 'verklemmung', va: 'graph', hl: 'ordnung', ds: 'ab' }) },
  { id: 'phil', label: L('Speisende Philosophen: alle halten eine Gabel', 'Dining philosophers: everyone holds one fork'), values: val({ mode: 'verklemmung', va: 'tisch', pn: 5, ph: '12345', fo: false }) },
  { id: 'phil-order', label: L('Philosophen mit Gabelreihenfolge', 'Philosophers with a fork order'), values: val({ mode: 'verklemmung', va: 'tisch', pn: 5, ph: '1234', fo: true }) },
  { id: 'cores', label: L('Vergleich: viele Threads, vier Kerne', 'Comparison: many threads, four cores'), values: val({ mode: 'vergleich', th: 8, co: 4, sh: 25, ns: false }) },
  { id: 'all-locked', label: L('Alles gesperrt: alles nacheinander', 'Everything locked: all one after another'), values: val({ mode: 'vergleich', th: 4, co: 4, sh: 100, ns: false }) },
  { id: 'myth', label: L('Irrtum: Wenn der Test klappt, ist es richtig', 'Misconception: passing a test means correct'), values: val({ mode: 'irrtum', ir: 2 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
