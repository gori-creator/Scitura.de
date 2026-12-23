import { txt as L } from './model';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

const split = { mode: 'teilen', ds: 'obst', ant: 70, s: 2, lern: 'mittel', st: 4, w: 0 } as const;
const err = { mode: 'fehler', fall: 'spam', t: 50, kn: 1, kp: 8 } as const;
const rare = { mode: 'selten', d: 5, reg: 'immer', pt: 45 } as const;
const bias = { mode: 'bias', bs: 'obst', erg: 0, w: 0 } as const;
const amount = { mode: 'menge', mth: 'mittel', rs: 0, pas: 'passend', r: 20, mn: 7 } as const;

/** Jedes Beispiel setzt alle Werte, die es zeigt (kein Rest aus dem vorigen Zustand). */
export const PRESETS = [
  { id: 'split', label: L('Äpfel und Birnen: 70 % Training', 'Apples and pears: 70 % training'), values: val({ ...split }) },
  { id: 'memo', label: L('Auswendiglerner: 100 % im Training', 'Memoriser: 100 % in training'), values: val({ ...split, lern: 'merken' }) },
  { id: 'few', label: L('Nur 20 % zum Lernen', 'Only 20 % for learning'), values: val({ ...split, ant: 20, s: 2 }) },
  { id: 'cats', label: L('Katzen und Hunde aufteilen', 'Splitting cats and dogs'), values: val({ ...split, ds: 'tiere', st: 2 }) },
  { id: 'spam', label: L('Spamfilter: echte Post nicht verlieren', 'Spam filter: do not lose real mail'), values: val({ ...err }) },
  { id: 'smoke', label: L('Rauchmelder: keinen Brand übersehen', 'Smoke detector: miss no fire'), values: val({ ...err, fall: 'rauch', t: 40, kn: 20, kp: 1 }) },
  { id: 'all-alarm', label: L('Schwellenwert 0: alles wird gemeldet', 'Threshold 0: everything is reported'), values: val({ ...err, fall: 'rauch', t: 0, kn: 20, kp: 1 }) },
  { id: 'always-ok', label: L('„Immer in Ordnung“: 95 %', '“Always fine”: 95 %'), values: val({ ...rare }) },
  { id: 'device', label: L('Prüfgerät statt Raten', 'Testing device instead of guessing'), values: val({ ...rare, reg: 'pruef', pt: 40 }) },
  { id: 'red-apples', label: L('Rote Äpfel fehlen', 'Red apples are missing'), values: val({ ...bias }) },
  { id: 'red-fixed', label: L('Rote Äpfel ergänzt', 'Red apples added'), values: val({ ...bias, erg: 8 }) },
  { id: 'small-dogs', label: L('Kleine Hunde fehlen', 'Small dogs are missing'), values: val({ ...bias, bs: 'tiere' }) },
  { id: 'day-night', label: L('Tag und Nacht: ein Scheinmerkmal', 'Day and night: a spurious feature'), values: val({ ...bias, bs: 'licht' }) },
  { id: 'curve', label: L('Lernkurve: mehr Daten helfen', 'Learning curve: more data help'), values: val({ ...amount }) },
  { id: 'noise', label: L('Falsche Beschriftungen', 'Wrong labels'), values: val({ ...amount, mth: 'nachbar', rs: 30 }) },
  { id: 'onesided', label: L('Nur kleine Früchte: mehr hilft nicht', 'Only small fruit: more does not help'), values: val({ ...amount, pas: 'einseitig' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
