/** Beispiele im Menü. */
const L = (de: string, en: string) => ({ de, en });

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'start', label: L('NIM: 15 Hölzer', 'Nim: 15 matches'), values: val({ mode: 'nim', n: 15, m: 3, rv: 'w', st: 'b', fs: 'i', h: '', hi: false }) },
  { id: 'profi', label: L('NIM gegen den perfekten Rechner', 'Nim against the perfect computer'), values: val({ mode: 'nim', n: 12, m: 3, rv: 'w', st: 'p', fs: 'i', h: '', hi: true }) },
  { id: 'verliert', label: L('NIM: Das letzte Holz verliert', 'Nim: the last match loses'), values: val({ mode: 'nim', n: 13, m: 3, rv: 'l', st: 'b', fs: 'i', h: '', hi: false }) },
  { id: 'gewinn', label: L('Gewinnstellungen bis 20', 'Winning positions up to 20'), values: val({ mode: 'gewinn', gn: 20, m: 3, rv: 'w', gs: '0', gx: '' }) },
  { id: 'regel', label: L('Die Regel: Vielfache von 4', 'The rule: multiples of 4'), values: val({ mode: 'gewinn', gn: 20, m: 3, rv: 'w', gs: '99', gx: '8' }) },
  { id: 'fuenf', label: L('Höchstens 4 Hölzer', 'At most 4 matches'), values: val({ mode: 'gewinn', gn: 20, m: 4, rv: 'w', gs: '99', gx: '' }) },
  { id: 'baum', label: L('Spielbaum für 4 Hölzer', 'Game tree for 4 matches'), values: val({ mode: 'baum', tn: 4, tm: 2, tl: 2, tx: '', bw: 0, zu: false }) },
  { id: 'bewertet', label: L('Von unten nach oben bewertet', 'Rated from the bottom up'), values: val({ mode: 'baum', tn: 5, tm: 2, tl: 6, tx: '', bw: 7, zu: false }) },
  { id: 'zusammen', label: L('Gleiche Stellungen zusammenfassen', 'Merging equal positions'), values: val({ mode: 'baum', tn: 6, tm: 3, tl: 2, tx: '', bw: 7, zu: true }) },
  { id: 'ttt', label: L('Tic-Tac-Toe mit Bewertungen', 'Tic-tac-toe with ratings'), values: val({ mode: 'ttt', tb: '.........', ts: 'x', lv: 'p', ev: true }) },
  { id: 'falle', label: L('Zwei Züge verlieren: welche retten?', 'Two moves lose: which ones save?'), values: val({ mode: 'ttt', tb: 'x...o...x', ts: 'o', lv: 'p', ev: true }) },
  { id: 'minimax', label: L('Minimax mit vier Blättern', 'Minimax with four leaves'), values: val({ mode: 'minimax', mb: '2', md: 2, lb: '3,5,2,9', ab: false, mk: '0' }) },
  { id: 'alphabeta', label: L('Alpha-Beta spart Blätter', 'Alpha-beta saves leaves'), values: val({ mode: 'minimax', mb: '2', md: 4, ms: 7, lb: '', ab: true, mk: '99' }) },
  { id: 'stellungen', label: L('Wie viele Stellungen?', 'How many positions?'), values: val({ mode: 'mensch', th: 'zahlen' }) },
  { id: 'schach', label: L('Warum nicht Schach?', 'Why not chess?'), values: val({ mode: 'mensch', th: 'gross', sp: '9' }) },
  { id: 'turing', label: L('Turing-Test', 'Turing test'), values: val({ mode: 'mensch', th: 'turing' }) },
  { id: 'ueben', label: L('Üben', 'Practice'), values: val({ mode: 'ueben', qn: 1 }) },
];
