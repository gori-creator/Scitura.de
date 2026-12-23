import { txt as L } from '../../../sim-core/info';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'flag', label: L('Flagge: 7 Läufe für 49 Pixel', 'Flag: 7 runs for 49 pixels'), values: val({ mode: 'bild', pm: 'flagge', pd: '', pe: 'neu', ps: '49' }) },
  { id: 'heart', label: L('Herz: Packen macht es größer', 'Heart: packing makes it bigger'), values: val({ mode: 'bild', pm: 'herz', pd: '', pe: 'neu', ps: '49' }) },
  { id: 'step', label: L('Haus Lauf für Lauf packen', 'Pack the house run by run'), values: val({ mode: 'bild', pm: 'haus', pd: '', pe: 'neu', ps: '0' }) },
  { id: 'paint', label: L('Eigenes Bild malen', 'Paint your own picture'), values: val({ mode: 'bild', pm: 'leer', pd: '', pe: 'neu', ps: '49', pc: '2' }) },
  { id: 'text', label: L('AAAABBBCCD packen', 'Pack AAAABBBCCD'), values: val({ mode: 'text', td: 'packen', tx: 'AAAABBBCCD', ts: false }) },
  { id: 'word', label: L('KAFFEE wird länger', 'KAFFEE gets longer'), values: val({ mode: 'text', td: 'packen', tx: 'KAFFEE', ts: false }) },
  { id: 'unpack', label: L('12W3S9W entpacken', 'Unpack 12W3S9W'), values: val({ mode: 'text', td: 'entpacken', tp: '12W3S9W' }) },
  { id: 'across', label: L('Waagerechte Streifen: ideal', 'Horizontal stripes: ideal'), values: val({ mode: 'motive', mm: 'quer', md: 'zeilen', mk: 4 }) },
  { id: 'down', label: L('Senkrechte Streifen: zweieinhalbmal so groß', 'Vertical stripes: two and a half times as big'), values: val({ mode: 'motive', mm: 'laengs', md: 'zeilen', mk: 4 }) },
  { id: 'turned', label: L('Dieselben Streifen spaltenweise gelesen', 'The same stripes read by columns'), values: val({ mode: 'motive', mm: 'laengs', md: 'spalten', mk: 4 }) },
  { id: 'house', label: L('Haus: Wie viele Bits für die Länge?', 'House: how many bits for the length?'), values: val({ mode: 'motive', mm: 'haus', md: 'zeilen', mk: 3 }) },
  { id: 'photo', label: L('Foto mit 16 Stufen: Packen schadet', 'Photo with 16 levels: packing does harm'), values: val({ mode: 'verlust', vm: 'foto', vn: '16' }) },
  { id: 'lossy', label: L('Dasselbe Foto mit 4 Stufen', 'The same photo with 4 levels'), values: val({ mode: 'verlust', vm: 'foto', vn: '4' }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
