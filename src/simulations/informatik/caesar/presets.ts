import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'disc3', label: L('Caesars Schlüssel 3', 'Caesar’s key 3'), values: val({ mode: 'scheibe', k: 3, di: 'ver', bu: 'E' }) },
  { id: 'wrap', label: L('Nach Z kommt A', 'After Z comes A'), values: val({ mode: 'scheibe', k: 5, di: 'ver', bu: 'Y' }) },
  { id: 'rot13', label: L('Schlüssel 13: zweimal drehen', 'Key 13: turn twice'), values: val({ mode: 'scheibe', k: 13, di: 'ver', bu: 'H' }) },
  { id: 'encrypt', label: L('Nachricht verschlüsseln', 'Encrypt a message'), values: val({ mode: 'text', k: 3, di: 'ver', t: '', gr: false }) },
  { id: 'umlauts', label: L('Umlaute, ß und Ziffern', 'Umlauts, ß and digits'), values: val({ mode: 'text', k: 4, di: 'ver', t: 'Größe 38, schöne Füße', gr: false }) },
  { id: 'groups', label: L('Fünfergruppen verstecken die Wortlängen', 'Groups of five hide word lengths'), values: val({ mode: 'text', k: 7, di: 'ver', t: '', gr: true }) },
  { id: 'decrypt', label: L('Entschlüsseln mit Schlüssel 3', 'Decrypt with key 3'), values: val({ mode: 'text', k: 3, di: 'ent', t: 'YHQL YLGL YLFL', gr: false }) },
  { id: 'crack', label: L('Knacken: von Hand probieren', 'Break it: try by hand'), values: val({ mode: 'knacken', gq: 'raetsel', rn: 1, kk: 1, al: false, ht: false }) },
  { id: 'crack-all', label: L('Knacken: alle 25 Schlüssel auf einmal', 'Break it: all 25 keys at once'), values: val({ mode: 'knacken', gq: 'raetsel', rn: 2, kk: 1, al: true, ht: false }) },
  { id: 'crack-hint', label: L('Knacken mit Buchstabenhäufigkeit', 'Break it with letter frequencies'), values: val({ mode: 'knacken', gq: 'raetsel', rn: 5, kk: 1, al: true, ht: true }) },
  { id: 'mixed', label: L('Gemischtes Alphabet', 'Shuffled alphabet'), values: val({ mode: 'tausch', sa: 'QKVZNBXDRHYCTPMAGWOLJFSUIE', t: '' }) },
  { id: 'keyword', label: L('Alphabet mit Schlüsselwort', 'Alphabet with a keyword'), values: val({ mode: 'tausch', sa: 'TIGERABCDFHJKLMNOPQSUVWXYZ', kw: 'TIGER', t: '' }) },
  { id: 'keyspace', label: L('Schlüsselräume vergleichen', 'Compare key spaces'), values: val({ mode: 'sicher', th: 'raum', rt: 9 }) },
  { id: 'twice', label: L('Zweimal verschlüsseln', 'Encrypt twice'), values: val({ mode: 'sicher', th: 'doppelt', k: 5, k2: 8, bu: 'A' }) },
  { id: 'kerckhoffs', label: L('Eve kennt das Verfahren', 'Eve knows the method'), values: val({ mode: 'sicher', th: 'kerck', vf: 'caesar', wi: 'verfahren' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
