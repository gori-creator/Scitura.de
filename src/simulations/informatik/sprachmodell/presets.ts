import { txt as L } from './corpora';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

const count = { mode: 'zaehlen', tx: 'wetter', n: '1', w: 0, st: 99 } as const;
const gen = { mode: 'erzeugen', tx: 'wetter', n: '1', sd: 2, st: 2 } as const;
const strat = { mode: 'strategie', tx: 'wetter', n: '1', w: 0, str: 'zufall', tp: 1, k: 2, sd: 1 } as const;
const mem = { mode: 'gedaechtnis', tx: 'wetter', n: '2', bs: 1, an: '', sd: 29 } as const;
const lim = { mode: 'grenzen', gf: 'tiere', n: '1', mx: false, sd: 1 } as const;

/** Jedes Beispiel setzt alle Werte, die es zeigt (kein Rest aus dem vorigen Zustand). */
export const PRESETS = [
  { id: 'count-weather', label: L('Wetterbericht zählen', 'Counting the weather report'), values: val({ ...count }) },
  { id: 'count-steps', label: L('Zählen Schritt für Schritt', 'Counting step by step'), values: val({ ...count, st: 0 }) },
  { id: 'count-recipe', label: L('Kochrezept zählen', 'Counting the recipe'), values: val({ ...count, tx: 'rezept' }) },
  { id: 'count-tale', label: L('Märchen: zwei Wörter Kontext', 'Fairy tale: two words of context'), values: val({ ...count, tx: 'maerchen', n: '2' }) },
  { id: 'gen-weather', label: L('Satz aus dem Wetterbericht würfeln', 'Roll a sentence from the weather report'), values: val({ ...gen }) },
  { id: 'gen-tale', label: L('Ein neues Märchen', 'A new fairy tale'), values: val({ ...gen, tx: 'maerchen', sd: 7, st: 99 }) },
  { id: 'strat-max', label: L('Immer das Wahrscheinlichste: Kreislauf', 'Always the most likely: a circle'), values: val({ ...strat, tx: 'nachbarn', str: 'max' }) },
  { id: 'strat-random', label: L('Gewichteter Zufall: fünf Sätze', 'Weighted random: five sentences'), values: val({ ...strat }) },
  { id: 'strat-cold', label: L('Temperatur 0,3: spitze Verteilung', 'Temperature 0.3: sharp distribution'), values: val({ ...strat, str: 'temp', tp: 0.3 }) },
  { id: 'strat-hot', label: L('Temperatur 2: flache Verteilung', 'Temperature 2: flat distribution'), values: val({ ...strat, str: 'temp', tp: 2 }) },
  { id: 'strat-top', label: L('Nur die besten 2', 'Only the best 2'), values: val({ ...strat, str: 'top', k: 2 }) },
  { id: 'mem-one', label: L('Gedächtnis: 1 Wort', 'Memory: 1 word'), values: val({ ...mem, n: '1' }) },
  { id: 'mem-three', label: L('Gedächtnis: 3 Wörter, abgeschrieben', 'Memory: 3 words, copied'), values: val({ ...mem, n: '3' }) },
  { id: 'mem-unknown', label: L('Unbekannter Anfang', 'Unknown beginning'), values: val({ ...mem, n: '3', bs: 4 }) },
  { id: 'lim-animals', label: L('Tierwelt: wahre Sätze, falsche Sätze', 'Animals: true sentences, false sentences'), values: val({ ...lim }) },
  { id: 'lim-long', label: L('Tierwelt mit 3 Wörtern', 'Animals with 3 words'), values: val({ ...lim, n: '3' }) },
  { id: 'lim-more', label: L('Mehr wahre Sätze', 'More true sentences'), values: val({ ...lim, mx: true }) },
  { id: 'lim-sport', label: L('Einseitiger Text', 'One-sided text'), values: val({ ...lim, gf: 'sport' }) },
  { id: 'lim-big', label: L('Vergleich mit großen Modellen', 'Comparison with large models'), values: val({ ...lim, gf: 'gross' }) },
  { id: 'quiz', label: L('Üben: 12 Aufgabenarten', 'Practice: 12 kinds of tasks'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
