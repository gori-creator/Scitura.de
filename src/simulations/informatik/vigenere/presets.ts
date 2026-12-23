import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'start', label: L('Schlüsselwort über den Text', 'Keyword above the text'), values: val({ mode: 'text', di: 'ver', kw: 'ZITRONE', t: '', hi: false }) },
  { id: 'attack', label: L('Lehrbuchbeispiel LEMON', 'Textbook example LEMON'), values: val({ mode: 'text', di: 'ver', kw: 'LEMON', t: 'ATTACK AT DAWN', hi: false }) },
  { id: 'back', label: L('Zurück zum Klartext', 'Back to plaintext'), values: val({ mode: 'text', di: 'ent', kw: 'LEMON', t: 'LXFOPV EF RNHR', hi: false }) },
  { id: 'same', label: L('Gleicher Geheimbuchstabe, anderer Klartext', 'Same cipher letter, other plaintext'), values: val({ mode: 'text', di: 'ver', kw: 'BAU', t: 'EINE KLEINE MAUS IM HAUS', hi: true }) },
  { id: 'aaaa', label: L('Schlüssel AAAA: nichts passiert', 'Key AAAA: nothing happens'), values: val({ mode: 'text', di: 'ver', kw: 'AAAA', t: 'GEHEIM IST DAS NICHT', hi: false }) },
  { id: 'abab', label: L('ABABAB wirkt wie AB', 'ABABAB works like AB'), values: val({ mode: 'haeufig', kw: 'ABABAB', tx: 3, bu: 'E' }) },
  { id: 'square', label: L('Quadrat: Zeile und Spalte', 'Square: row and column'), values: val({ mode: 'quadrat', sb: 'Z', bu: 'E', di: 'ver' }) },
  { id: 'square-back', label: L('Quadrat rückwärts lesen', 'Read the square backwards'), values: val({ mode: 'quadrat', sb: 'M', bu: 'H', di: 'ent' }) },
  { id: 'freq1', label: L('Ein Buchstabe: wie Caesar', 'One letter: like Caesar'), values: val({ mode: 'haeufig', kw: 'D', tx: 1, bu: 'E' }) },
  { id: 'freq3', label: L('Drei Buchstaben: E wird dreifach', 'Three letters: E becomes three'), values: val({ mode: 'haeufig', kw: 'ROT', tx: 1, bu: 'E' }) },
  { id: 'freq7', label: L('Sieben Buchstaben: fast flach', 'Seven letters: nearly flat'), values: val({ mode: 'haeufig', kw: 'ZITRONE', tx: 4, bu: 'E' }) },
  { id: 'repeats', label: L('Wiederholungen finden', 'Find repeats'), values: val({ mode: 'kasiski', src: 'beispiel', tx: 1, ks: 1, kn: 0, wh: '0' }) },
  { id: 'distances', label: L('Größter Abstand ist nicht die Länge', 'Largest distance is not the length'), values: val({ mode: 'kasiski', src: 'beispiel', tx: 2, ks: 2, kn: 0, wh: '0' }) },
  { id: 'factors', label: L('Teiler zählen: die Länge', 'Count divisors: the length'), values: val({ mode: 'kasiski', src: 'beispiel', tx: 4, ks: 3, kn: 0 }) },
  { id: 'columns', label: L('Text in Spalten teilen', 'Split the text into columns'), values: val({ mode: 'kasiski', src: 'beispiel', tx: 1, ks: 4, kn: 0 }) },
  { id: 'wrong-length', label: L('Falsche Länge ausprobieren', 'Try a wrong length'), values: val({ mode: 'kasiski', src: 'beispiel', tx: 3, ks: 4, kn: 5 }) },
  { id: 'crack', label: L('Spalten knacken: der Schlüssel', 'Break the columns: the key'), values: val({ mode: 'kasiski', src: 'beispiel', tx: 3, ks: 5, kn: 0, sp: 1, sh: '-1' }) },
  { id: 'short', label: L('Zu kurzer Text: Test versagt', 'Text too short: test fails'), values: val({ mode: 'kasiski', src: 'eigen', ot: 'Heute Abend um acht am Turm', kw: 'ZITRONE', ks: 1, kn: 0 }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
