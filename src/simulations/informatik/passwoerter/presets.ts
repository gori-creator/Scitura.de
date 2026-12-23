import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

/** Jedes Beispiel setzt alle Werte, die es zeigt (kein Rest aus dem vorigen Zustand). */
export const PRESETS = [
  { id: 'lock', label: L('Zahlenschloss gegen Buchstabenschloss', 'Number lock against letter lock'), values: val({ mode: 'moeglich', zs: 'z', n: 4, zs2: 'k', n2: 4 }) },
  { id: 'long', label: L('Kurz und kompliziert gegen lang', 'Short and complicated against long'), values: val({ mode: 'moeglich', zs: 'alle', n: 8, zs2: 'k', n2: 12 }) },
  { id: 'double', label: L('Doppelt so lang', 'Twice as long'), values: val({ mode: 'moeglich', zs: 'k', n: 6, zs2: 'k', n2: 12 }) },
  { id: 'one-more', label: L('Ein Zeichen mehr oder mehr Zeichenarten?', 'One more character or more kinds?'), values: val({ mode: 'moeglich', zs: 'kg', n: 8, zs2: 'k', n2: 10 }) },
  { id: 'login', label: L('Anmeldeseite mit Sperre', 'Login page with lock-out'), values: val({ mode: 'dauer', zs: 'z', n: 6, r: 'sperre' }) },
  { id: 'leak-fast', label: L('Gestohlene Datenbank, schneller Hash', 'Stolen database, fast hash'), values: val({ mode: 'dauer', zs: 'alle', n: 8, r: 'schnell' }) },
  { id: 'leak-long', label: L('16 Kleinbuchstaben gegen den schnellen Rechner', '16 lower-case letters against the fast machine'), values: val({ mode: 'dauer', zs: 'k', n: 16, r: 'schnell' }) },
  { id: 'symbols', label: L('P@ssw0rt im Wörterbuchangriff', 'P@ssw0rt in a dictionary attack'), values: val({ mode: 'woerter', bsp: 'e5', r: 'seite', st: '4' }) },
  { id: 'year', label: L('Sommer2025 wird zu Sommer2026', 'Sommer2025 becomes Sommer2026'), values: val({ mode: 'woerter', bsp: 'e4', r: 'seite', st: '3' }) },
  { id: 'random', label: L('Zufällig: weit hinten', 'Random: far at the back'), values: val({ mode: 'woerter', bsp: 'e8', r: 'schnell', st: '5' }) },
  { id: 'dice', label: L('Passwortsatz mit Würfeln', 'Passphrase with dice'), values: val({ mode: 'saetze', art: 'wuerfel', w: 5, wl: '7776', wn: 1, st: '99' }) },
  { id: 'sentence', label: L('Merksatz', 'Mnemonic sentence'), values: val({ mode: 'saetze', art: 'merk', sz: 1 }) },
  { id: 'manager', label: L('Passwortmanager', 'Password manager'), values: val({ mode: 'saetze', art: 'manager', wn: 1 }) },
  { id: 'reuse', label: L('Ein Passwort für alles, Forum gehackt', 'One password for everything, forum hacked'), values: val({ mode: 'konten', wv: 'gleich', dienst: 'spiele', tf: false, st: '4' }) },
  { id: 'separate', label: L('Jedes Konto eigenes Passwort', 'Its own password for each account'), values: val({ mode: 'konten', wv: 'eigen', dienst: 'spiele', tf: true, st: '4' }) },
  { id: 'twofactor', label: L('Passwort gestohlen, zweiter Faktor hält', 'Password stolen, second factor holds'), values: val({ mode: 'faktor', f2: 'code', an: 'pw', st: '4' }) },
  { id: 'phishing', label: L('Phishing in Echtzeit trotz Code', 'Real-time phishing despite a code'), values: val({ mode: 'faktor', f2: 'code', an: 'phishing', st: '4' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
