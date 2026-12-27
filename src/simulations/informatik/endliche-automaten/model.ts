/**
 * Automaten und Sprachen der Simulation: Alltagsautomaten mit Namen für
 * Zustände und Ereignisse, Musterlösungen zu zwölf Sprachen, zufällige
 * Automaten für Tabellen und Aufgaben, Bewertung eigener Automaten.
 */
import { seededRandom } from '../../../sim-core';
import { accepts, difference, isComplete, makeDfa, minimalStates, missingCount, reachable, setTarget, txt, type Dfa, type Txt } from '../../../sim-core/info';

export { txt, type Txt };

/* ------------------------------------------------------------------ */
/* Alltagsautomaten                                                    */
/* ------------------------------------------------------------------ */

export type EverydayId = 'kreuz' | 'licht' | 'ampel' | 'tuer' | 'trank' | 'lift';

export interface Everyday {
  id: EverydayId;
  title: Txt;
  /** Was der Automat tut, in einem Satz. */
  story: Txt;
  dfa: Dfa;
  /** Name je Zustand. */
  states: Txt[];
  /** Name je Eingabezeichen (Reihenfolge des Alphabets). */
  events: Txt[];
  /** Was das Modell weglässt. */
  limit: Txt;
}

export const EVERYDAY: readonly Everyday[] = [
  {
    id: 'kreuz',
    title: txt('Drehkreuz', 'Turnstile'),
    story: txt('Eine Münze gibt das Drehkreuz frei. Wer durchgeht, sperrt es wieder.', 'A coin unlocks the turnstile. Walking through locks it again.'),
    dfa: makeDfa(
      'MD',
      0,
      [],
      ['10', '10'],
      [
        [5, 8],
        [17, 8],
      ],
    ),
    states: [txt('gesperrt', 'locked'), txt('frei', 'unlocked')],
    events: [txt('Münze', 'coin'), txt('Drücken', 'push')],
    limit: txt('Eine zweite Münze ist verloren: Zwei Zustände können nicht zählen.', 'A second coin is lost: two states cannot count.'),
  },
  {
    id: 'licht',
    title: txt('Lampe mit einem Taster', 'Lamp with one button'),
    story: txt('Jeder Druck schaltet weiter: aus, schwach, hell und wieder aus.', 'Each press moves on: off, dim, bright and off again.'),
    dfa: makeDfa(
      'T',
      0,
      [],
      ['1', '2', '0'],
      [
        [5, 11],
        [12, 4],
        [19, 11],
      ],
    ),
    states: [txt('aus', 'off'), txt('schwach', 'dim'), txt('hell', 'bright')],
    events: [txt('Taste', 'press')],
    limit: txt('Langes Drücken zum Dimmen fehlt hier.', 'Holding the button to dim is missing here.'),
  },
  {
    id: 'ampel',
    title: txt('Fußgängerampel', 'Pedestrian lights'),
    story: txt('Die Autos haben Grün, bis jemand die Taste drückt. Danach schaltet die Zeit weiter.', 'Cars have green until someone presses the button. After that, time moves it on.'),
    dfa: makeDfa(
      'TZ',
      0,
      [],
      ['10', '12', '23', '30'],
      [
        [5, 4],
        [18, 4],
        [18, 12],
        [5, 12],
      ],
    ),
    states: [txt('Autos: Grün', 'cars: green'), txt('Autos: Gelb', 'cars: amber'), txt('Gehen!', 'walk!'), txt('Rot-Gelb', 'red-amber')],
    events: [txt('Taste', 'button'), txt('Zeit um', 'time up')],
    limit: txt('Echte Ampeln haben mehr Phasen, zum Beispiel eine Räumzeit mit Rot für alle.', 'Real lights have more phases, for example a clearing time with red for everyone.'),
  },
  {
    id: 'tuer',
    title: txt('Türcode 1 3 2', 'Door code 1 3 2'),
    story: txt('Die Tür öffnet, sobald die letzten drei Tasten 1, 3, 2 waren.', 'The door opens as soon as the last three keys were 1, 3, 2.'),
    dfa: makeDfa(
      '123',
      0,
      [3],
      ['100', '102', '130', '100'],
      [
        [4, 7],
        [12, 2],
        [20, 7],
        [12, 14],
      ],
    ),
    states: [txt('nichts richtig', 'nothing yet'), txt('1 richtig', '1 correct'), txt('1 3 richtig', '1 3 correct'), txt('offen', 'open')],
    events: [txt('1', '1'), txt('2', '2'), txt('3', '3')],
    limit: txt('Ein echtes Schloss zählt auch Fehlversuche und sperrt dann.', 'A real lock also counts failed attempts and then blocks.'),
  },
  {
    id: 'trank',
    title: txt('Getränkeautomat (1,50 €)', 'Drinks machine (€1.50)'),
    story: txt('Ein Getränk kostet 1,50 €. Der Zustand merkt sich, wie viel schon bezahlt ist.', 'A drink costs €1.50. The state remembers how much has been paid.'),
    dfa: makeDfa(
      'EZN',
      0,
      [3],
      ['120', '231', '332', '330'],
      [
        [4, 7],
        [12, 2],
        [20, 7],
        [12, 14],
      ],
    ),
    states: [txt('0 €', '€0'), txt('0,50 €', '€0.50'), txt('1 €', '€1'), txt('bezahlt', 'paid')],
    events: [txt('50 ct', '50 ct'), txt('1 €', '€1'), txt('Nehmen', 'take')],
    limit: txt('Rückgeld fehlt hier: Dafür braucht man einen Automaten mit Ausgabe.', 'Change is missing here: that needs an automaton with output.'),
  },
  {
    id: 'lift',
    title: txt('Aufzug mit drei Stockwerken', 'Lift with three floors'),
    story: txt('Hoch und Runter bewegen den Aufzug um ein Stockwerk. Oben und unten ist Schluss.', 'Up and Down move the lift by one floor. It stops at the top and the bottom.'),
    dfa: makeDfa(
      'HR',
      0,
      [],
      ['10', '20', '21'],
      [
        [4, 8],
        [12, 8],
        [20, 8],
      ],
    ),
    states: [txt('Erdgeschoss', 'ground floor'), txt('1. Stock', '1st floor'), txt('2. Stock', '2nd floor')],
    events: [txt('Hoch', 'up'), txt('Runter', 'down')],
    limit: txt('Türen, Fahrzeit und Wünsche aus anderen Stockwerken fehlen.', 'Doors, travel time and calls from other floors are missing.'),
  },
];

export const everydayById = (id: string): Everyday => EVERYDAY.find((e) => e.id === id) ?? EVERYDAY[0]!;

/** Nur Zeichen aus dem Alphabet, höchstens `max` Stück. */
export function cleanWord(s: string, alphabet: readonly string[], max = 12): string {
  return [...s]
    .filter((c) => alphabet.includes(c))
    .slice(0, max)
    .join('');
}

/** Leeres Wort sichtbar machen. */
export const wordText = (w: string): string => (w === '' ? 'ε' : w);

/* ------------------------------------------------------------------ */
/* Sprachen                                                            */
/* ------------------------------------------------------------------ */

export type LangId = 'enda' | 'mita' | 'gerade' | 'ab' | 'anfab' | 'endab' | 'drei' | 'max2' | 'wechsel' | 'bin3' | 'komma' | 'geru';

export interface Language {
  id: LangId;
  /** Kurzer Titel fürs Menü. */
  title: Txt;
  /** Vollständige Beschreibung: „Alle Wörter, …“. */
  rule: Txt;
  dfa: Dfa;
  /** Unabhängige Beschreibung der Sprache (für Tests und Stichproben). */
  has: (w: string) => boolean;
  /** Was sich der Automat in den Zuständen merkt. */
  memory: Txt[];
  hint: Txt;
}

const count = (w: string, c: string) => [...w].filter((x) => x === c).length;
const row2: [number, number][] = [
  [6, 8],
  [18, 8],
];
const row3: [number, number][] = [
  [4, 8],
  [12, 8],
  [20, 8],
];
const tri: [number, number][] = [
  [5, 11],
  [12, 4],
  [19, 11],
];

export const LANGUAGES: readonly Language[] = [
  {
    id: 'enda',
    title: txt('endet auf a', 'ends with a'),
    rule: txt('Alle Wörter, die auf a enden.', 'All words that end with a.'),
    dfa: makeDfa('ab', 0, [1], ['10', '10'], row2),
    has: (w) => w.endsWith('a'),
    memory: [txt('zuletzt kein a', 'last was not a'), txt('zuletzt a', 'last was a')],
    hint: txt('Merke dir nur, ob das letzte Zeichen ein a war.', 'Only remember whether the last symbol was an a.'),
  },
  {
    id: 'mita',
    title: txt('enthält ein a', 'contains an a'),
    rule: txt('Alle Wörter mit mindestens einem a.', 'All words with at least one a.'),
    dfa: makeDfa('ab', 0, [1], ['10', '11'], row2),
    has: (w) => w.includes('a'),
    memory: [txt('noch kein a', 'no a yet'), txt('a gesehen', 'seen an a')],
    hint: txt('Nach dem ersten a kann nichts mehr schiefgehen.', 'After the first a nothing can go wrong any more.'),
  },
  {
    id: 'gerade',
    title: txt('gerade Anzahl von a', 'even number of a'),
    rule: txt('Alle Wörter mit einer geraden Anzahl von a (auch null).', 'All words with an even number of a (zero counts too).'),
    dfa: makeDfa('ab', 0, [0], ['10', '01'], row2),
    has: (w) => count(w, 'a') % 2 === 0,
    memory: [txt('gerade', 'even'), txt('ungerade', 'odd')],
    hint: txt('Jedes a wechselt zwischen gerade und ungerade. Ein b ändert nichts.', 'Each a switches between even and odd. A b changes nothing.'),
  },
  {
    id: 'ab',
    title: txt('enthält ab', 'contains ab'),
    rule: txt('Alle Wörter, in denen irgendwo ab vorkommt.', 'All words in which ab occurs somewhere.'),
    dfa: makeDfa('ab', 0, [2], ['10', '12', '22'], row3),
    has: (w) => w.includes('ab'),
    memory: [txt('nichts', 'nothing'), txt('zuletzt a', 'last was a'), txt('ab gefunden', 'found ab')],
    hint: txt('Nach einem a wartet der Automat auf ein b. Noch ein a? Dann wartet er weiter.', 'After an a the automaton waits for a b. Another a? Then it keeps waiting.'),
  },
  {
    id: 'anfab',
    title: txt('beginnt mit ab', 'starts with ab'),
    rule: txt('Alle Wörter, die mit ab beginnen.', 'All words that start with ab.'),
    dfa: makeDfa('ab', 0, [2], ['1-', '-2', '22'], row3),
    has: (w) => w.startsWith('ab'),
    memory: [txt('Anfang', 'beginning'), txt('a gelesen', 'read a'), txt('ab gelesen', 'read ab')],
    hint: txt('Ein falscher Anfang lässt sich nicht retten: Lass den Pfeil weg oder führe ihn in einen Fehlerzustand.', 'A wrong start cannot be repaired: leave the arrow out or lead it to an error state.'),
  },
  {
    id: 'endab',
    title: txt('endet auf ab', 'ends with ab'),
    rule: txt('Alle Wörter, die auf ab enden.', 'All words that end with ab.'),
    dfa: makeDfa('ab', 0, [2], ['10', '12', '10'], tri),
    has: (w) => w.endsWith('ab'),
    memory: [txt('nichts', 'nothing'), txt('zuletzt a', 'last was a'), txt('zuletzt ab', 'last were ab')],
    hint: txt('Nach ab kann es weitergehen: Bei einem a beginnt vielleicht ein neues ab.', 'After ab it can go on: an a may start a new ab.'),
  },
  {
    id: 'drei',
    title: txt('Anzahl a durch 3 teilbar', 'number of a divisible by 3'),
    rule: txt('Alle Wörter, bei denen die Anzahl der a durch 3 teilbar ist (auch null).', 'All words in which the number of a is divisible by 3 (zero counts too).'),
    dfa: makeDfa('ab', 0, [0], ['10', '21', '02'], tri),
    has: (w) => count(w, 'a') % 3 === 0,
    memory: [txt('Rest 0', 'remainder 0'), txt('Rest 1', 'remainder 1'), txt('Rest 2', 'remainder 2')],
    hint: txt('Zähle die a im Kreis: Rest 0, Rest 1, Rest 2 und wieder Rest 0.', 'Count the a in a circle: remainder 0, 1, 2 and back to 0.'),
  },
  {
    id: 'max2',
    title: txt('höchstens zwei a', 'at most two a'),
    rule: txt('Alle Wörter mit höchstens zwei a.', 'All words with at most two a.'),
    dfa: makeDfa('ab', 0, [0, 1, 2], ['10', '21', '-2'], row3),
    has: (w) => count(w, 'a') <= 2,
    memory: [txt('kein a', 'no a'), txt('ein a', 'one a'), txt('zwei a', 'two a')],
    hint: txt('Mehrere Endzustände sind erlaubt. Nach dem dritten a ist alles verloren.', 'Several accepting states are allowed. After the third a everything is lost.'),
  },
  {
    id: 'wechsel',
    title: txt('nie zwei gleiche hintereinander', 'never two equal in a row'),
    rule: txt('Alle Wörter, in denen nie zwei gleiche Zeichen direkt hintereinander stehen.', 'All words in which no two equal symbols stand directly next to each other.'),
    dfa: makeDfa(
      'ab',
      0,
      [0, 1, 2],
      ['12', '-2', '1-'],
      [
        [4, 8],
        [17, 4],
        [17, 12],
      ],
    ),
    has: (w) => !w.includes('aa') && !w.includes('bb'),
    memory: [txt('Anfang', 'beginning'), txt('zuletzt a', 'last was a'), txt('zuletzt b', 'last was b')],
    hint: txt('Merke dir das letzte Zeichen. Kommt es noch einmal, gibt es keinen Pfeil.', 'Remember the last symbol. If it comes again, there is no arrow.'),
  },
  {
    id: 'bin3',
    title: txt('Binärzahl durch 3 teilbar', 'binary number divisible by 3'),
    rule: txt('Alle Binärzahlen, die durch 3 teilbar sind (das leere Wort zählt als 0).', 'All binary numbers divisible by 3 (the empty word counts as 0).'),
    dfa: makeDfa('01', 0, [0], ['01', '20', '12'], row3),
    has: (w) => [...w].reduce((s, c) => (2 * s + Number(c)) % 3, 0) === 0,
    memory: [txt('Rest 0', 'remainder 0'), txt('Rest 1', 'remainder 1'), txt('Rest 2', 'remainder 2')],
    hint: txt('Eine Ziffer anhängen heißt: Zahl mal 2 plus Ziffer. Für den Rest gilt dasselbe.', 'Appending a digit means: number times 2 plus digit. The same holds for the remainder.'),
  },
  {
    id: 'komma',
    title: txt('Kommazahl (Format prüfen)', 'decimal number (check the format)'),
    rule: txt(
      'Zahlen wie z, zz oder z,zz: vorn mindestens eine Ziffer, nach einem Komma auch. Das Zeichen z steht für eine beliebige Ziffer.',
      'Numbers with a decimal comma like z, zz or z,zz: at least one digit in front, and after the comma too. The symbol z stands for any digit.',
    ),
    dfa: makeDfa(
      'z,',
      0,
      [1, 3],
      ['1-', '12', '3-', '3-'],
      [
        [3, 8],
        [9, 8],
        [15, 8],
        [21, 8],
      ],
    ),
    has: (w) => /^z+(,z+)?$/.test(w),
    memory: [txt('Anfang', 'beginning'), txt('ganze Zahl', 'whole number'), txt('Komma', 'comma'), txt('Nachkomma', 'decimals')],
    hint: txt('So prüft ein Programm ein Eingabefeld: Ein Komma darf nur nach einer Ziffer kommen und nur einmal.', 'This is how a program checks an input field: a comma may only follow a digit, and only once.'),
  },
  {
    id: 'geru',
    title: txt('gerade viele a, ungerade viele b', 'even number of a, odd number of b'),
    rule: txt('Alle Wörter mit gerade vielen a und ungerade vielen b.', 'All words with an even number of a and an odd number of b.'),
    dfa: makeDfa(
      'ab',
      0,
      [2],
      ['12', '03', '30', '21'],
      [
        [6, 4],
        [18, 4],
        [6, 12],
        [18, 12],
      ],
    ),
    has: (w) => count(w, 'a') % 2 === 0 && count(w, 'b') % 2 === 1,
    memory: [txt('a gerade, b gerade', 'a even, b even'), txt('a ungerade, b gerade', 'a odd, b even'), txt('a gerade, b ungerade', 'a even, b odd'), txt('a ungerade, b ungerade', 'a odd, b odd')],
    hint: txt('Zwei Dinge gleichzeitig merken: 2 · 2 = 4 Zustände.', 'Remember two things at once: 2 · 2 = 4 states.'),
  },
];

export const languageById = (id: string): Language | null => LANGUAGES.find((l) => l.id === id) ?? null;

/* ------------------------------------------------------------------ */
/* Bewertung eigener Automaten                                         */
/* ------------------------------------------------------------------ */

export type Verdict =
  | { kind: 'empty' }
  | { kind: 'nostart' }
  | { kind: 'noaccept' }
  | { kind: 'free'; states: number; missing: number }
  /** Kürzestes Gegenbeispiel; `should` = gehört zur Sprache. */
  | { kind: 'wrong'; word: string; should: boolean }
  | { kind: 'ok'; states: number; min: number };

/**
 * Vergleicht mit der Musterlösung für **alle** Wörter (Produkt beider
 * Automaten), nicht nur für eine Stichprobe. Die kleinste Zahl von Zuständen
 * zählt den Fehlerzustand nur mit, wenn der eigene Automat vollständig ist.
 */
export function judge(d: Dfa, goal: Language | null): Verdict {
  if (!d.states.length) return { kind: 'empty' };
  if (d.start === null) return { kind: 'nostart' };
  if (!goal) return { kind: 'free', states: d.states.length, missing: missingCount(d) };
  if (!d.states.some((s) => s.accept)) return { kind: 'noaccept' };
  const word = difference(d, goal.dfa);
  if (word !== null) return { kind: 'wrong', word, should: accepts(goal.dfa, word) };
  return { kind: 'ok', states: d.states.length, min: minimalStates(goal.dfa, isComplete(d)) };
}

/* ------------------------------------------------------------------ */
/* Zufällige Automaten                                                 */
/* ------------------------------------------------------------------ */

const LAYOUT: Record<number, [number, number][]> = {
  2: row2,
  3: tri,
  4: [
    [5, 4],
    [19, 4],
    [19, 12],
    [5, 12],
  ],
};

/**
 * Zufälliger Automat mit `n` Zuständen über {a, b}: alle Zustände erreichbar
 * und keiner überflüssig. Mit `gap` fehlt genau ein Pfeil.
 */
export function randomDfa(n: number, rand: () => number, gap = false): Dfa {
  const pick = (k: number) => Math.floor(rand() * k);
  for (let tries = 0; tries < 4000; tries++) {
    const delta = Array.from({ length: n }, () => `${pick(n)}${pick(n)}`);
    const accept = Array.from({ length: n }, (_, i) => i).filter(() => rand() < 0.4);
    if (!accept.length || accept.length === n) continue;
    let d = makeDfa('ab', 0, accept, delta, LAYOUT[n]!);
    if (gap) d = setTarget(d, pick(n), pick(2), null);
    if (reachable(d).size === n && minimalStates(d) === n) return d;
  }
  return makeDfa(
    'ab',
    0,
    [n - 1],
    Array.from({ length: n }, (_, i) => `${(i + 1) % n}${i}`),
    LAYOUT[n]!,
  );
}

/** Beispiel für die Ansicht „Tabelle und Diagramm“: die Größe wächst mit der Nummer. */
export function tableExample(nr: number): Dfa {
  const rand = seededRandom(nr * 71 + 5);
  rand();
  const n = nr % 3 === 1 ? 2 : nr % 3 === 2 ? 3 : 4;
  return randomDfa(n, rand, nr % 2 === 0);
}

/** Tabelle als Zeichenkette: je Zelle Ziel, `-` (kein Pfeil) oder `.` (noch leer). */
export const tableOf = (d: Dfa): string => d.delta.map((r) => r.map((t) => (t === null ? '-' : String(t))).join('')).join('');

/** Eingetragene Tabelle auf Länge und gültige Zeichen bringen. */
export function parseCells(s: string, d: Dfa): string {
  const len = d.states.length * d.alphabet.length;
  return Array.from({ length: len }, (_, i) => {
    const c = s[i] ?? '.';
    return c === '-' || (/^\d$/.test(c) && Number(c) < d.states.length) ? c : '.';
  }).join('');
}

/** Automat ohne Pfeile (Tabelle → Diagramm). */
export const bare = (d: Dfa): Dfa => ({ ...d, delta: d.delta.map((r) => r.map(() => null)) });

/** Zellen, in denen sich zwei Automaten mit denselben Zuständen unterscheiden. */
export function wrongCells(have: string, want: string): number[] {
  return [...want].flatMap((c, i) => (have[i] === c ? [] : [i]));
}
