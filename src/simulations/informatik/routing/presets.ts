import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'packets', label: L('Eine Nachricht, sechs Pakete, ein Weg', 'One message, six packets, one route'), values: val({ mode: 'pakete', te: '', gr: 3, wg: 'ein', ve: 0, st: '1' }) },
  { id: 'overtake', label: L('Verschiedene Wege: Pakete überholen sich', 'Different routes: packets overtake'), values: val({ mode: 'pakete', te: '', gr: 3, wg: 'viele', ve: 0, st: '1' }) },
  { id: 'lost', label: L('Paket 3 geht verloren', 'Packet 3 gets lost'), values: val({ mode: 'pakete', te: '', gr: 3, wg: 'ein', ve: 3, st: '1' }) },
  { id: 'net', label: L('Netz mit allen Leitungen', 'Network with all lines'), values: val({ mode: 'leitung', zi: 'b', ka: '' }) },
  { id: 'cut', label: L('Leitung R4–R5 gekappt', 'Line R4–R5 cut'), values: val({ mode: 'leitung', zi: 'b', ka: '6' }) },
  { id: 'cut-quiet', label: L('Leitung R2–R5 gekappt: Wer merkt etwas?', 'Line R2–R5 cut: who notices?'), values: val({ mode: 'leitung', zi: 'b', ka: '5' }) },
  { id: 'split', label: L('Netz in zwei Hälften geteilt', 'Network split in two halves'), values: val({ mode: 'leitung', zi: 'b', ka: '3458' }) },
  { id: 'read', label: L('Tabellen lesen: Paket für B', 'Read tables: packet for B'), values: val({ mode: 'tabelle', tt: 'lesen', zi: 'b', ka: '', pf: '' }) },
  { id: 'read-cut', label: L('Tabellen lesen nach einem Ausfall', 'Read tables after a failure'), values: val({ mode: 'tabelle', tt: 'lesen', zi: 'c', ka: '6', pf: '' }) },
  { id: 'fill', label: L('Tabellen selbst ausfüllen', 'Fill in the tables yourself'), values: val({ mode: 'tabelle', tt: 'ausfuellen', zi: 'b', ka: '', et: '' }) },
  { id: 'loop', label: L('Fehlerhafte Tabellen: Finde die Schleife', 'Faulty tables: find the loop'), values: val({ mode: 'tabelle', tt: 'ausfuellen', zi: 'b', ka: '', et: '241360' }) },
  { id: 'build', label: L('Tabellen entstehen durch Austausch', 'Tables arise from exchange'), values: val({ mode: 'aufbau', bf: 'start', ro: '1', zr: 'r6', st: '1' }) },
  { id: 'build-cut', label: L('Austausch nach einem Ausfall', 'Exchange after a failure'), values: val({ mode: 'aufbau', bf: 'ausfall', ro: '4', zr: 'r5', st: '1' }) },
  { id: 'infinity', label: L('Zählen bis unendlich', 'Counting to infinity'), values: val({ mode: 'aufbau', bf: 'zaehlen', ro: '2', st: '1' }) },
  { id: 'prefix', label: L('Mehrere Zeilen passen: Welche gilt?', 'Several rows fit: which one counts?'), values: val({ mode: 'praefix', ip: '10.20.30.40', ze: '1' }) },
  { id: 'prefix-22', label: L('Netz mit 22 Bit: 192.168.5.7', 'Network with 22 bits: 192.168.5.7'), values: val({ mode: 'praefix', ip: '192.168.5.7', ze: '4' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
