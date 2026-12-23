import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'hello', label: L('Ein Wort als Zahlen', 'A word as numbers'), values: val({ mode: 'ascii', ta: 'Hallo 7b', ai: '0', pg: '' }) },
  { id: 'digit', label: L('Das Zeichen 7 ist nicht 7', 'The character 7 is not 7'), values: val({ mode: 'ascii', ta: '7 Tage', ai: '0', pg: '' }) },
  { id: 'cut', label: L('Wo fängt das Zeichen an?', 'Where does the character start?'), values: val({ mode: 'strom', tb: 'HALLO', bs: 3, bl: '8' }) },
  { id: 'bytes', label: L('1, 2, 3 und 4 Byte', '1, 2, 3 and 4 bytes'), values: val({ mode: 'unicode', tu: 'Aä€😀', ui: '3' }) },
  { id: 'family', label: L('Ein Emoji aus drei Emojis', 'One emoji made of three'), values: val({ mode: 'unicode', tu: '👩‍👧‍👦', ui: '0' }) },
  { id: 'scripts', label: L('Gleich lang, mehr Byte', 'Same length, more bytes'), values: val({ mode: 'unicode', tu: 'привет', ui: '0' }) },
  { id: 'garbled', label: L('Zeichensalat in der Mail', 'Garbled email'), values: val({ mode: 'falsch', tf: 'Käse süß', wr: 'utf8', rd: 'latin1' }) },
  { id: 'replacement', label: L('Woher kommt das �?', 'Where does � come from?'), values: val({ mode: 'falsch', tf: 'Grüße', wr: 'latin1', rd: 'utf8' }) },
  { id: 'lost', label: L('Ein Byte geht verloren', 'One byte gets lost'), values: val({ mode: 'falsch', tf: 'Käse süß', wr: 'utf8', rd: 'utf8', fx: '2' }) },
  { id: 'encode', label: L('Wort in Bits übersetzen', 'Translate a word into bits'), values: val({ mode: 'selbst', dr: 'hin', wo: '1', sd: '0', sn: '0' }) },
  { id: 'decode', label: L('Bits lesen', 'Read bits'), values: val({ mode: 'selbst', dr: 'zurueck', wo: '2', sd: '0', sn: '0' }) },
  { id: 'own', label: L('Eigenes Wort übersetzen', 'Translate your own word'), values: val({ mode: 'selbst', dr: 'hin', wo: 'x', we: 'Hut', sd: '0', sn: '0' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
