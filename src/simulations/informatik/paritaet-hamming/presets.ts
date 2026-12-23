import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'letter', label: L('Den Buchstaben G senden', 'Send the letter G'), values: val({ mode: 'bit', pd: '1000111', pk: 'gerade', pe: '' }) },
  { id: 'one', label: L('Ein Bit gekippt: bemerkt', 'One bit flipped: noticed'), values: val({ mode: 'bit', pd: '1000111', pk: 'gerade', pe: 'c' }) },
  { id: 'two', label: L('Zwei Bits gekippt: nicht bemerkt', 'Two bits flipped: not noticed'), values: val({ mode: 'bit', pd: '1000111', pk: 'gerade', pe: 'cf' }) },
  { id: 'heart', label: L('Herz mit einem Fehler', 'Heart with one error'), values: val({ mode: 'feld', fn: 6, fd: '', fe: 'q' }) },
  { id: 'unclear', label: L('Zwei Fehler: bemerkt, aber wo?', 'Two errors: noticed, but where?'), values: val({ mode: 'feld', fn: 4, fd: '', fe: 'gs' }) },
  { id: 'angle', label: L('Drei Fehler: Die Reparatur schadet', 'Three errors: the repair does harm'), values: val({ mode: 'feld', fn: 5, fd: '', fe: 'hjt' }) },
  { id: 'paint', label: L('Eigenes Bild malen', 'Paint your own picture'), values: val({ mode: 'feld', fn: 6, ft: 'malen', fd: '000000000000000000000000000000000000', fe: '' }) },
  { id: 'corners', label: L('Vier Fehler, die niemand bemerkt', 'Four errors nobody notices'), values: val({ mode: 'feld', fn: 5, fd: '', fe: 'hjtv' }) },
  { id: 'code', label: L('Hamming-Code zu 1011', 'Hamming code for 1011'), values: val({ mode: 'hamming', hd: '1011', he: '', hx: false }) },
  { id: 'five', label: L('Stelle 5 gekippt', 'Position 5 flipped'), values: val({ mode: 'hamming', hd: '1011', he: 'e', hx: false }) },
  { id: 'fooled', label: L('Zwei Fehler täuschen den Code', 'Two errors fool the code'), values: val({ mode: 'hamming', hd: '1011', he: 'ab', hx: false }) },
  { id: 'eighth', label: L('Mit achtem Bit: zwei Fehler bemerkt', 'With an eighth bit: two errors noticed'), values: val({ mode: 'hamming', hd: '1011', he: 'ab', hx: true }) },
  { id: 'bare', label: L('Gestörte Leitung ohne Schutz', 'Noisy line without protection'), values: val({ mode: 'kanal', km: 'ohne', kp: 5, ks: 1 }) },
  { id: 'saved', label: L('Dieselbe Leitung mit Hamming-Code', 'The same line with the Hamming code'), values: val({ mode: 'kanal', km: 'hamming', kp: 5, ks: 1 }) },
  { id: 'triple', label: L('Jedes Bit dreimal senden', 'Send every bit three times'), values: val({ mode: 'kanal', km: 'dreifach', kp: 5, ks: 1 }) },
  { id: 'storm', label: L('Starke Störung', 'Heavy noise'), values: val({ mode: 'kanal', km: 'hamming', kp: 25, ks: 1 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
