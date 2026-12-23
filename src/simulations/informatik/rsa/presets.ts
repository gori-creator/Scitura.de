import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'keys-11-13', label: L('Schlüssel erzeugen: p = 11, q = 13', 'Make keys: p = 11, q = 13'), values: val({ mode: 'schluessel', p: 11, q: 13, e: 7, st: '1' }) },
  { id: 'keys-book', label: L('Lehrbuchbeispiel: n = 3233, e = 17', 'Textbook example: n = 3233, e = 17'), values: val({ mode: 'schluessel', p: 61, q: 53, e: 17, st: '99' }) },
  { id: 'keys-coprime', label: L('e nicht teilerfremd: e = 5', 'e not coprime: e = 5'), values: val({ mode: 'schluessel', p: 11, q: 13, e: 5, st: '99' }) },
  { id: 'keys-notprime', label: L('p ist keine Primzahl', 'p is not a prime'), values: val({ mode: 'schluessel', p: 15, q: 13, e: 7, st: '99' }) },
  { id: 'crypt', label: L('Alice schickt Bob die Zahl 9', 'Alice sends Bob the number 9'), values: val({ mode: 'verschluesseln', wy: 'zahl', p: 11, q: 13, e: 7, m: 9, st: '1' }) },
  { id: 'crypt-big', label: L('m ist zu groß: m ≥ n', 'm too large: m ≥ n'), values: val({ mode: 'verschluesseln', wy: 'zahl', p: 11, q: 13, e: 7, m: 200, st: '99' }) },
  { id: 'text', label: L('Text: gleiche Buchstaben, gleiche Zahlen', 'Text: equal letters, equal numbers'), values: val({ mode: 'verschluesseln', wy: 'text', p: 11, q: 13, e: 7, tx: 'ANNA' }) },
  { id: 'power', label: L('Schnell potenzieren: Exponent 103', 'Fast power: exponent 103'), values: val({ mode: 'potenz', p: 11, q: 13, e: 7, m: 9, ex: 'd', st: '1' }) },
  { id: 'power-big', label: L('Großer Exponent 9999', 'Large exponent 9999'), values: val({ mode: 'potenz', p: 61, q: 53, e: 17, m: 65, ex: 'frei', x: 9999, st: '99' }) },
  { id: 'sign', label: L('Alice unterschreibt, Bob prüft', 'Alice signs, Bob checks'), values: val({ mode: 'signieren', p: 11, q: 13, e: 7, m: 42, an: 'keiner', st: '1' }) },
  { id: 'sign-text', label: L('Eve ändert die Nachricht', 'Eve changes the message'), values: val({ mode: 'signieren', p: 11, q: 13, e: 7, m: 42, an: 'text', st: '99' }) },
  { id: 'sign-eve', label: L('Eve „unterschreibt“ mit e', 'Eve “signs” with e'), values: val({ mode: 'signieren', p: 11, q: 13, e: 7, m: 2, an: 'e', st: '99' }) },
  { id: 'attack-own', label: L('Angriff auf euer n = 3233', 'Attack on your n = 3233'), values: val({ mode: 'angriff', p: 61, q: 53, e: 17, gz: 'eigen', st: '1' }) },
  { id: 'attack-big', label: L('Angriff: 9-stelliges n', 'Attack: 9-digit n'), values: val({ mode: 'angriff', p: 11, q: 13, e: 7, gz: 'g', st: '99' }) },
  { id: 'myth', label: L('Irrtum: e entschlüsselt auch?', 'Myth: does e decrypt as well?'), values: val({ mode: 'irrtum', ir: 1, p: 11, q: 13, e: 7, m: 9 }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
