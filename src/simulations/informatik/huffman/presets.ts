import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'start', label: L('ABRAKADABRA: selbst bauen', 'ABRAKADABRA: build it yourself'), values: val({ mode: 'baum', tx: 'ABRAKADABRA', bm: '' }) },
  { id: 'done', label: L('ABRAKADABRA: 23 statt 33 Bits', 'ABRAKADABRA: 23 instead of 33 bits'), values: val({ mode: 'baum', tx: 'ABRAKADABRA', bm: '*' }) },
  { id: 'miss', label: L('MISSISSIPPI: nur 1 Bit gespart', 'MISSISSIPPI: only 1 bit saved'), values: val({ mode: 'baum', tx: 'MISSISSIPPI', bm: '*' }) },
  { id: 'even', label: L('ABCDABCD: nichts gespart', 'ABCDABCD: nothing saved'), values: val({ mode: 'baum', tx: 'ABCDABCD', bm: '*' }) },
  { id: 'read', label: L('Bit für Bit lesen', 'Read bit by bit'), values: val({ mode: 'code', tx: 'ABRAKADABRA', cc: 'huffman', ce: 0, cs: '0' }) },
  { id: 'flip', label: L('Bit 5 kippt', 'Bit 5 flips'), values: val({ mode: 'code', tx: 'ABRAKADABRA', cc: 'huffman', ce: 5, cs: '999' }) },
  { id: 'fixed', label: L('Derselbe Text mit fester Länge', 'The same text with a fixed length'), values: val({ mode: 'code', tx: 'ABRAKADABRA', cc: 'fest', ce: 0, cs: '0' }) },
  { id: 'short', label: L('Zu kurze Codes: mehrdeutig', 'Codes that are too short: ambiguous'), values: val({ mode: 'code', tx: 'ABRAKADABRA', cc: 'kurz', ce: 0, cs: '0' }) },
  { id: 'half', label: L('Immer die Hälfte: genau die untere Grenze', 'Always half: exactly the lower bound'), values: val({ mode: 'vergleich', vp: 'halb', v1: 16, v2: 8, v3: 4, v4: 2, v5: 1, v6: 1 }) },
  { id: 'skew', label: L('Ein Zeichen sehr oft: über die Hälfte gespart', 'One character very often: more than half saved'), values: val({ mode: 'vergleich', vp: 'schief', v1: 40, v2: 2, v3: 2, v4: 2, v5: 1, v6: 1 }) },
  { id: 'same', label: L('Vier gleich häufig: Huffman hilft nicht', 'Four equally often: Huffman does not help'), values: val({ mode: 'vergleich', vp: 'gleich', v1: 10, v2: 10, v3: 10, v4: 10, v5: 0, v6: 0 }) },
  { id: 'lzw', label: L('LZW: BLABLABLA Schritt für Schritt', 'LZW: BLABLABLA step by step'), values: val({ mode: 'lzw', lx: 'BLABLABLABLABLA', ls: '0' }) },
  { id: 'lzwBad', label: L('LZW ohne Wiederholungen: wird größer', 'LZW without repetitions: bigger'), values: val({ mode: 'lzw', lx: 'ZWEIFACH', ls: '999' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
