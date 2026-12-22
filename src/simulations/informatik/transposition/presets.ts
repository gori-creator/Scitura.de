import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'skytale', label: L('Skytale: 4 Buchstaben je Umfang', 'Scytale: 4 letters around'), values: val({ mode: 'skytale', di: 'ver', u: 4, b: 4, t: '', lo: 'holz' }) },
  { id: 'thin', label: L('Dünner Stab: 2 je Umfang', 'Thin stick: 2 around'), values: val({ mode: 'skytale', di: 'ver', u: 2, b: 2, t: '', lo: 'stift' }) },
  { id: 'thick', label: L('Dicker Stab: 7 je Umfang', 'Thick stick: 7 around'), values: val({ mode: 'skytale', di: 'ver', u: 7, b: 7, t: '', lo: 'holz' }) },
  { id: 'bob', label: L('Bob liest mit gleichem Messingstab', 'Bob reads with a brass stick of the same size'), values: val({ mode: 'skytale', di: 'ent', u: 4, b: 4, t: '', lo: 'messing' }) },
  { id: 'wrongstick', label: L('Falscher Stab: nur Unsinn', 'Wrong stick: only nonsense'), values: val({ mode: 'skytale', di: 'ent', u: 4, b: 5, t: '', lo: 'holz' }) },
  { id: 'columns', label: L('Spalten mit Schlüsselwort', 'Columns with a keyword'), values: val({ mode: 'spalten', di: 'ver', t: '', kw: '', fu: false }) },
  { id: 'columns-back', label: L('Spalten entschlüsseln', 'Decrypt the columns'), values: val({ mode: 'spalten', di: 'ent', t: '', kw: '', fu: false }) },
  { id: 'double-letters', label: L('Gleiche Buchstaben im Schlüsselwort', 'Equal letters in the keyword'), values: val({ mode: 'spalten', di: 'ver', t: '', kw: 'ANANAS', fu: false }) },
  { id: 'filled', label: L('Mit X auffüllen', 'Pad with X'), values: val({ mode: 'spalten', di: 'ver', t: '', kw: '', fu: true }) },
  { id: 'rail', label: L('Gartenzaun mit 3 Zeilen', 'Rail fence with 3 rows'), values: val({ mode: 'zaun', di: 'ver', t: '', r: 3 }) },
  { id: 'rail-back', label: L('Gartenzaun entschlüsseln', 'Decrypt the rail fence'), values: val({ mode: 'zaun', di: 'ent', t: '', r: 4 }) },
  { id: 'crack-stick', label: L('Knacken: Stabdicken probieren', 'Break it: try stick sizes'), values: val({ mode: 'knacken', ka: 'skytale', gq: 'raetsel', rn: 1, kk: 2, al: false }) },
  { id: 'crack-all', label: L('Knacken: alle Stäbe auf einmal', 'Break it: all sticks at once'), values: val({ mode: 'knacken', ka: 'skytale', gq: 'raetsel', rn: 4, kk: 2, al: true }) },
  { id: 'crack-rail', label: L('Knacken: Gartenzaun', 'Break it: rail fence'), values: val({ mode: 'knacken', ka: 'zaun', gq: 'raetsel', rn: 2, kk: 2, al: false }) },
  { id: 'crack-columns', label: L('Knacken: Spalten tauschen', 'Break it: swap the columns'), values: val({ mode: 'knacken', ka: 'spalten', gq: 'raetsel', rn: 3, cn: 5, po: '', al: false }) },
  { id: 'compare', label: L('Häufigkeiten: Transposition', 'Frequencies: transposition'), values: val({ mode: 'vergleich', cm: 'trans', vm: 'skytale', u: 4, t: '', k: 3 }) },
  { id: 'compare-caesar', label: L('Häufigkeiten: Caesar verschiebt', 'Frequencies: Caesar shifts'), values: val({ mode: 'vergleich', cm: 'caesar', vm: 'skytale', u: 4, t: '', k: 3 }) },
  { id: 'twice-back', label: L('Zweimal: wieder Klartext', 'Twice: plaintext again'), values: val({ mode: 'doppelt', t: 'GOLDIMKELLER', u: 3, v2: 4 }) },
  { id: 'twice-other', label: L('Zweimal: anderer Geheimtext', 'Twice: another ciphertext'), values: val({ mode: 'doppelt', t: 'GOLDIMKELLER', u: 3, v2: 5 }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
