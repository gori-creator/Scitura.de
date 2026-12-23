import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'count', label: L('Text auszählen', 'Count a text'), values: val({ mode: 'zaehlen', sp: 'auto', tx: '1', u: 'b', so: false, vg: false }) },
  { id: 'count-sorted', label: L('Nach Häufigkeit sortiert', 'Sorted by frequency'), values: val({ mode: 'zaehlen', sp: 'auto', tx: '3', u: 'b', so: true, vg: false }) },
  { id: 'other-lang', label: L('Falsche Sprache verglichen', 'Compared with the wrong language'), values: val({ mode: 'zaehlen', sp: 'de', tx: '2', u: 'b', so: false, vg: true }) },
  { id: 'pairs', label: L('Häufigste Paare', 'Most frequent pairs'), values: val({ mode: 'zaehlen', sp: 'auto', tx: '6', u: 'p', so: false, vg: false }) },
  { id: 'words', label: L('Häufigste Wörter', 'Most frequent words'), values: val({ mode: 'zaehlen', sp: 'auto', tx: '5', u: 'w', so: false, vg: false }) },
  { id: 'caesar', label: L('Caesar: verschieben, bis es passt', 'Caesar: shift until it fits'), values: val({ mode: 'caesar', sp: 'auto', gq: 'raetsel', rn: 1, k: 0 }) },
  { id: 'caesar-own', label: L('Caesar: eigener Geheimtext', 'Caesar: your own ciphertext'), values: val({ mode: 'caesar', sp: 'de', gq: 'eigen', ct: 'GLH NDWCH VFKODHIW DXI GHP ZDUPHQ GDFK XQG WUDHXPW YRQ PDHXVHQ', k: 0 }) },
  { id: 'sub', label: L('Substitution knacken', 'Break a substitution'), values: val({ mode: 'tausch', sp: 'auto', gq: 'raetsel', sn: 1, m: '--------------------------', sc: '' }) },
  { id: 'sub-started', label: L('Substitution: die ersten drei Buchstaben', 'Substitution: the first three letters'), values: val({ mode: 'tausch', sp: 'de', gq: 'raetsel', sn: 1, m: 'auto3', sc: '' }) },
  { id: 'short', label: L('Kurzer Text: trifft „E“?', 'Short text: does “E” fit?'), values: val({ mode: 'grenzen', gs: 'de', n: 20, sd: 3 }) },
  { id: 'long', label: L('Langer Text: viel zuverlässiger', 'Long text: much more reliable'), values: val({ mode: 'grenzen', gs: 'de', n: 320, sd: 3 }) },
  { id: 'no-e', label: L('Text ganz ohne E', 'Text without any E'), values: val({ mode: 'grenzen', gs: 'ohne', n: 160, sd: 1 }) },
  { id: 'homo', label: L('Homophone: die Spitze verschwindet', 'Homophones: the peak disappears'), values: val({ mode: 'gegen', sp: 'auto', tx: '1', gm: 'homo' }) },
  { id: 'nospace', label: L('Ohne Leerzeichen', 'Without spaces'), values: val({ mode: 'gegen', sp: 'auto', tx: '4', gm: 'leer' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
