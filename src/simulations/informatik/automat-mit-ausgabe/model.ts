/**
 * Mealy-Automaten als reine Rechenlogik: Ein Automat ist ein `Dfa` aus dem Kern
 * (Zustände mit Platz, Startzustand, Überführungsfunktion δ) und dazu die
 * Ausgabefunktion λ. Endzustände gibt es nicht. `null` als Ausgabe ist die
 * leere Ausgabe ε.
 *
 * Dazu die Beispielautomaten mit unabhängigen Referenzfunktionen, der
 * Getränkeautomat mit Kassenbuch, die Ampel (auch als Moore-Automat), der
 * Vergleich eigener Automaten und der Link-Code.
 */
import { seededRandom, type Formatter } from '../../../sim-core';
import { clampPos, emptyDfa, makeDfa, MAX_STATES, reachable, removeState, STATE_GAP, txt, type Dfa, type DfaState, type Txt } from '../../../sim-core/info';

export { txt, type Txt };
export type Lang = 'de' | 'en';

/** Leere Ausgabe (auch leeres Wort). */
export const EPS = 'ε';

export interface Mealy {
  /** Zustände, Start und δ; `accept` bleibt immer falsch. */
  d: Dfa;
  /** `lambda[zustand][zeichen]` = Nummer des Ausgabezeichens oder `null` (ε). */
  lambda: readonly (readonly (number | null)[])[];
}

/** Namen für Anzeige: Eingaben, Ausgaben, Zustände. */
export interface Labels {
  inputs: string[];
  outputs: string[];
  states: string[];
}

export const zName = (i: number | null): string => (i === null ? '–' : `z${i}`);

export function emptyMealy(inputs: string): Mealy {
  return { d: emptyDfa(inputs), lambda: [] };
}

/** Kompakt: je Zustand die Ziele (`'10'`, `'-'` = fehlt) und die Ausgaben (`'-'` = ε). */
export function makeMealy(inputs: string, delta: readonly string[], lambda: readonly string[], at: readonly (readonly [number, number])[]): Mealy {
  return { d: makeDfa(inputs, 0, [], delta, at), lambda: lambda.map((row) => [...row].map((c) => (c === '-' ? null : Number(c)))) };
}

/* ------------------------------------------------------------------ */
/* Ausführen                                                           */
/* ------------------------------------------------------------------ */

export interface MealyRun {
  /** Zustand vor dem ersten und nach jedem gelesenen Zeichen. */
  path: number[];
  /** Ausgabe je gelesenem Zeichen. */
  outs: (number | null)[];
  /** Stelle des Zeichens, für das ein Pfeil fehlt, sonst −1. */
  stuck: number;
}

export function runMealy(m: Mealy, word: string): MealyRun {
  const path: number[] = [];
  const outs: (number | null)[] = [];
  if (m.d.start === null) return { path, outs, stuck: word ? 0 : -1 };
  path.push(m.d.start);
  for (let i = 0; i < word.length; i++) {
    const q = path[i]!;
    const k = m.d.alphabet.indexOf(word[i]!);
    const to = k < 0 ? null : (m.d.delta[q]?.[k] ?? null);
    if (to === null) return { path, outs, stuck: i };
    path.push(to);
    outs.push(m.lambda[q]![k] ?? null);
  }
  return { path, outs, stuck: -1 };
}

/** Ausgabewort aus den ersten `n` Ausgaben; ε-Schritte tragen nichts bei. */
export function outputWord(outs: readonly (number | null)[], labels: readonly string[], sep = ''): string {
  const parts = outs.filter((o): o is number => o !== null).map((o) => labels[o]!);
  return parts.length ? parts.join(sep) : EPS;
}

export const cleanWord = (s: string, alphabet: readonly string[], max: number): string =>
  [...s]
    .filter((c) => alphabet.includes(c))
    .slice(0, max)
    .join('');

export const missingArrows = (m: Mealy): number => m.d.delta.reduce((s, row) => s + row.filter((t) => t === null).length, 0);

/* ------------------------------------------------------------------ */
/* Vergleichen                                                         */
/* ------------------------------------------------------------------ */

export interface Difference {
  /** Kürzestes Eingabewort, bei dessen letztem Zeichen sich die Ausgaben unterscheiden. */
  word: string;
  got: number | null;
  want: number | null;
}

/**
 * Breitensuche über Zustandspaare; `null`, wenn beide Automaten für **jedes**
 * Eingabewort Zeichen für Zeichen dasselbe ausgeben. Beide müssen vollständig sein.
 */
export function mealyDifference(got: Mealy, want: Mealy): Difference | null {
  if (got.d.start === null || want.d.start === null) return null;
  const todo = [{ p: got.d.start, q: want.d.start, w: '' }];
  const seen = new Set([`${got.d.start}/${want.d.start}`]);
  for (let i = 0; i < todo.length; i++) {
    const { p, q, w } = todo[i]!;
    for (let k = 0; k < want.d.alphabet.length; k++) {
      const ch = want.d.alphabet[k]!;
      const a = got.lambda[p]![k] ?? null;
      const b = want.lambda[q]![k] ?? null;
      if (a !== b) return { word: w + ch, got: a, want: b };
      const n = { p: got.d.delta[p]![k]!, q: want.d.delta[q]![k]!, w: w + ch };
      const key = `${n.p}/${n.q}`;
      if (!seen.has(key)) {
        seen.add(key);
        todo.push(n);
      }
    }
  }
  return null;
}

/** Kleinste Zahl von Zuständen für dieselbe Ein-Ausgabe (vollständiger Automat, Verfahren von Moore). */
export function minimalMealy(m: Mealy): number {
  const states = [...reachable(m.d)];
  if (!states.length) return 0;
  const number = (sig: (q: number) => string) => {
    const ids = new Map<string, number>();
    const map = new Map<number, number>();
    for (const q of states) {
      const s = sig(q);
      if (!ids.has(s)) ids.set(s, ids.size);
      map.set(q, ids.get(s)!);
    }
    return { map, size: ids.size };
  };
  let cls = number((q) => m.lambda[q]!.join(','));
  for (;;) {
    const next = number((q) => `${cls.map.get(q)};${m.d.delta[q]!.map((t) => cls.map.get(t!)).join(',')}`);
    if (next.size === cls.size) return next.size;
    cls = next;
  }
}

export type Verdict =
  | { kind: 'empty' }
  | { kind: 'incomplete'; missing: number }
  | { kind: 'free'; states: number; min: number }
  | { kind: 'wrong'; diff: Difference }
  | { kind: 'ok'; states: number; min: number };

export function judge(m: Mealy, goal: Machine | null): Verdict {
  if (m.d.start === null || !m.d.states.length) return { kind: 'empty' };
  const missing = missingArrows(m);
  if (missing) return { kind: 'incomplete', missing };
  const states = m.d.states.length;
  if (!goal) return { kind: 'free', states, min: minimalMealy(m) };
  const diff = mealyDifference(m, goal.m);
  return diff ? { kind: 'wrong', diff } : { kind: 'ok', states, min: minimalMealy(goal.m) };
}

/* ------------------------------------------------------------------ */
/* Beispielautomaten                                                   */
/* ------------------------------------------------------------------ */

export type MachineId = 'paritaet' | 'invert' | 'zweite' | 'schieben' | 'wechsel' | 'doppelt' | 'drei' | 'addierer';

export interface Machine {
  id: MachineId;
  title: Txt;
  /** Was der Automat ausgibt, in einem Satz. */
  rule: Txt;
  m: Mealy;
  /** Namen der Eingabezeichen (Reihenfolge wie im Alphabet). */
  inputs: string[];
  outputs: string[];
  /** Was sich der Automat in den Zuständen merkt. */
  states: Txt[];
  /** Unabhängige Beschreibung: Ausgabe (Nummer) je Zeichen. */
  ref: (w: string) => (number | null)[];
  hint: Txt;
}

const two: [number, number][] = [
  [6, 8],
  [18, 8],
];
const tri: [number, number][] = [
  [5, 11],
  [12, 4],
  [19, 11],
];
const bits = (w: string) => [...w].map(Number);

export const MACHINES: readonly Machine[] = [
  {
    id: 'paritaet',
    title: txt('Paritätsbit', 'Parity bit'),
    rule: txt('Nach jedem Bit: 1, wenn bisher ungerade viele Einsen kamen, sonst 0.', 'After each bit: 1 if an odd number of ones has arrived so far, else 0.'),
    m: makeMealy('01', ['01', '10'], ['01', '10'], two),
    inputs: ['0', '1'],
    outputs: ['0', '1'],
    states: [txt('gerade viele Einsen', 'even number of ones'), txt('ungerade viele Einsen', 'odd number of ones')],
    ref: (w) => bits(w).map((_, i) => bits(w.slice(0, i + 1)).reduce((s, b) => s + b, 0) % 2),
    hint: txt('Merke dir nur, ob bisher gerade oder ungerade viele Einsen kamen.', 'Only remember whether the number of ones so far is even or odd.'),
  },
  {
    id: 'invert',
    title: txt('Bit-Invertierer', 'Bit inverter'),
    rule: txt('Jedes Bit wird umgedreht: aus 0 wird 1, aus 1 wird 0.', 'Each bit is flipped: 0 becomes 1, 1 becomes 0.'),
    m: makeMealy('01', ['00'], ['10'], [[12, 9]]),
    inputs: ['0', '1'],
    outputs: ['0', '1'],
    states: [txt('nichts zu merken', 'nothing to remember')],
    ref: (w) => bits(w).map((b) => 1 - b),
    hint: txt('Die Ausgabe hängt nur vom Zeichen selbst ab. Ein Zustand reicht.', 'The output depends only on the symbol itself. One state is enough.'),
  },
  {
    id: 'zweite',
    title: txt('Jedes zweite Zeichen', 'Every second symbol'),
    rule: txt('Das 2., 4., 6. … Zeichen wird ausgegeben, sonst nichts (ε).', 'The 2nd, 4th, 6th … symbol is output, otherwise nothing (ε).'),
    m: makeMealy('ab', ['11', '00'], ['--', '01'], two),
    inputs: ['a', 'b'],
    outputs: ['a', 'b'],
    states: [txt('nächstes Zeichen ungerade', 'next symbol is odd'), txt('nächstes Zeichen gerade', 'next symbol is even')],
    ref: (w) => [...w].map((c, i) => (i % 2 ? (c === 'a' ? 0 : 1) : null)),
    hint: txt('Zwei Zustände wechseln sich ab. Nur aus einem heraus kommt eine Ausgabe.', 'Two states take turns. Only one of them produces output.'),
  },
  {
    id: 'schieben',
    title: txt('Um einen Takt verzögern', 'Delay by one step'),
    rule: txt('Ausgegeben wird das vorige Bit; beim ersten Zeichen 0.', 'The previous bit is output; 0 for the first symbol.'),
    m: makeMealy('01', ['01', '01'], ['00', '11'], two),
    inputs: ['0', '1'],
    outputs: ['0', '1'],
    states: [txt('zuletzt 0 (oder Anfang)', 'last was 0 (or start)'), txt('zuletzt 1', 'last was 1')],
    ref: (w) => bits(w).map((_, i) => (i ? Number(w[i - 1]) : 0)),
    hint: txt('Der Zustand speichert genau das letzte Bit.', 'The state stores exactly the last bit.'),
  },
  {
    id: 'wechsel',
    title: txt('Wechsel melden', 'Report a change'),
    rule: txt('1, wenn sich das Bit gegenüber dem vorigen geändert hat (vor dem Anfang: 0).', '1 if the bit differs from the previous one (before the start: 0).'),
    m: makeMealy('01', ['01', '01'], ['01', '10'], two),
    inputs: ['0', '1'],
    outputs: ['0', '1'],
    states: [txt('zuletzt 0', 'last was 0'), txt('zuletzt 1', 'last was 1')],
    ref: (w) => bits(w).map((b, i) => Number(b !== (i ? Number(w[i - 1]) : 0))),
    hint: txt('Merke dir das letzte Bit und vergleiche es mit dem neuen.', 'Remember the last bit and compare it with the new one.'),
  },
  {
    id: 'doppelt',
    title: txt('Zwei gleiche melden', 'Report a repeat'),
    rule: txt('1, wenn das Bit gleich dem vorigen ist; beim ersten Zeichen 0.', '1 if the bit equals the previous one; 0 for the first symbol.'),
    m: makeMealy('01', ['12', '12', '12'], ['00', '10', '01'], tri),
    inputs: ['0', '1'],
    outputs: ['0', '1'],
    states: [txt('Anfang', 'start'), txt('zuletzt 0', 'last was 0'), txt('zuletzt 1', 'last was 1')],
    ref: (w) => [...w].map((c, i) => Number(i > 0 && w[i - 1] === c)),
    hint: txt('Am Anfang gibt es noch kein voriges Bit. Dafür braucht es einen eigenen Zustand.', 'At the start there is no previous bit yet. That needs a state of its own.'),
  },
  {
    id: 'drei',
    title: txt('111 erkennen', 'Detect 111'),
    rule: txt('1, wenn die letzten drei Bits 111 waren, sonst 0.', '1 if the last three bits were 111, else 0.'),
    m: makeMealy('01', ['01', '02', '02'], ['00', '00', '01'], tri),
    inputs: ['0', '1'],
    outputs: ['0', '1'],
    states: [txt('keine 1 am Ende', 'no 1 at the end'), txt('eine 1 am Ende', 'one 1 at the end'), txt('mindestens 11 am Ende', 'at least 11 at the end')],
    ref: (w) => [...w].map((_, i) => Number(w.slice(0, i + 1).endsWith('111'))),
    hint: txt('Zähle die Einsen am Ende, aber höchstens bis zwei.', 'Count the ones at the end, but only up to two.'),
  },
  {
    id: 'addierer',
    title: txt('Serienaddierer', 'Serial adder'),
    rule: txt(
      'Zwei Binärzahlen, niedrigstes Bit zuerst: Jedes Zeichen ist ein Bitpaar, ausgegeben wird das Summenbit.',
      'Two binary numbers, lowest bit first: each symbol is a pair of bits, the sum bit is output.',
    ),
    m: makeMealy('0123', ['0001', '0111'], ['0110', '1001'], two),
    inputs: ['00', '01', '10', '11'],
    outputs: ['0', '1'],
    states: [txt('kein Übertrag', 'no carry'), txt('Übertrag 1', 'carry 1')],
    ref: (w) => {
      // Beide Zahlen aus den Paaren lesen, addieren, Bits der Summe ausgeben
      let a = 0;
      let b = 0;
      [...w].forEach((c, i) => {
        a += (Number(c) >> 1) * 2 ** i;
        b += (Number(c) & 1) * 2 ** i;
      });
      return [...w].map((_, i) => Math.floor((a + b) / 2 ** i) % 2);
    },
    hint: txt('Der Zustand ist der Übertrag.', 'The state is the carry.'),
  },
];

export const machineById = (id: string): Machine => MACHINES.find((x) => x.id === id) ?? MACHINES[0]!;

/** Wort mit Zeichennamen, z. B. beim Serienaddierer „11 10 00“. */
export function inputWord(w: string, alphabet: readonly string[], names: readonly string[]): string {
  if (!w) return EPS;
  const parts = [...w].map((c) => names[alphabet.indexOf(c)] ?? c);
  return parts.join(parts.some((p) => p.length > 1) ? ' ' : '');
}

/* ------------------------------------------------------------------ */
/* Getränkeautomat                                                     */
/* ------------------------------------------------------------------ */

/** Münzen in Cent; die Taste „Abbruch“ ist das vierte Zeichen. */
export const COINS = [50, 100, 200] as const;
export const PRICES = [100, 150, 200] as const;
export const DRINK_KEYS = 'abcr';

export interface Payout {
  drink: boolean;
  /** Rückgeld in Cent. */
  change: number;
}

export interface Drinks {
  price: number;
  m: Mealy;
  /** Bedeutung der Ausgaben (Nummern in λ). */
  payouts: Payout[];
}

const RING: Record<number, [number, number][]> = {
  2: two,
  3: tri,
  // Raute: So läuft kein Pfeil am linken Rand entlang
  4: [
    [5, 8],
    [12, 3],
    [19, 8],
    [12, 13],
  ],
};

/** Zustand = Guthaben in Schritten von 50 ct. */
export function drinks(price: number): Drinks {
  const n = price / 50;
  const payouts: Payout[] = [];
  const out = (drink: boolean, change: number): number | null => {
    if (!drink && !change) return null;
    const i = payouts.findIndex((p) => p.drink === drink && p.change === change);
    return i >= 0 ? i : payouts.push({ drink, change }) - 1;
  };
  const delta: number[][] = [];
  const lambda: (number | null)[][] = [];
  for (let q = 0; q < n; q++) {
    const credit = q * 50;
    const rows = COINS.map((c) => (credit + c >= price ? { to: 0, o: out(true, credit + c - price) } : { to: (credit + c) / 50, o: null }));
    rows.push({ to: 0, o: out(false, credit) });
    delta.push(rows.map((r) => r.to));
    lambda.push(rows.map((r) => r.o));
  }
  const states: DfaState[] = RING[n]!.map(([x, y]) => ({ x, y, accept: false }));
  return { price, payouts, m: { d: { alphabet: [...DRINK_KEYS], states, start: 0, delta }, lambda } };
}

/** Geldbetrag: DE „1,50 €“, EN “€1.50”, unter 1 € in Cent. */
export const money = (cents: number, fmt: Formatter): string => {
  if (cents < 100) return `${fmt.num(cents)} ct`;
  const n = cents % 100 ? fmt.fixed(cents / 100, 2) : fmt.num(cents / 100);
  return fmt.lang === 'en' ? `€${n}` : `${n} €`;
};

export function drinkLabels(a: Drinks, lang: Lang, fmt: Formatter): Labels {
  return {
    inputs: [...COINS.map((c) => money(c, fmt)), lang === 'de' ? 'Abbruch' : 'cancel'],
    // G = Getränk, R = Rückgeld (kurz, damit es an den Pfeil passt)
    outputs: a.payouts.map((p) => [p.drink ? (lang === 'de' ? 'G' : 'D') : '', p.change ? `R ${money(p.change, fmt)}` : ''].filter(Boolean).join(' + ')),
    states: a.m.d.states.map((_, i) => money(i * 50, fmt)),
  };
}

export interface Ledger {
  /** Zustand nach allen Eingaben (= Guthaben / 50). */
  state: number;
  paid: number;
  drinks: number;
  change: number;
  credit: number;
  /** Ausgabe der letzten Eingabe, `null` = ε. */
  last: Payout | null;
}

/** Kassenbuch: Es gilt immer eingeworfen = Getränke × Preis + Rückgeld + Guthaben. */
export function ledger(a: Drinks, word: string): Ledger {
  const r = runMealy(a.m, word);
  let paid = 0;
  let count = 0;
  let change = 0;
  [...word].forEach((c, i) => {
    paid += COINS[DRINK_KEYS.indexOf(c)] ?? 0;
    const o = r.outs[i];
    if (o === null || o === undefined) return;
    count += Number(a.payouts[o]!.drink);
    change += a.payouts[o]!.change;
  });
  const state = r.path[r.path.length - 1]!;
  const o = r.outs[r.outs.length - 1];
  return { state, paid, drinks: count, change, credit: state * 50, last: o === null || o === undefined ? null : a.payouts[o]! };
}

/** Münzfolgen (ohne Abbruch), die vom Start zum Guthaben des Zustands `q` führen. */
export function coinWays(q: number): string[] {
  const out: string[] = [];
  const go = (rest: number, w: string) => {
    if (!rest) out.push(w);
    else
      COINS.forEach((c, i) => {
        if (c <= rest) go(rest - c, w + DRINK_KEYS[i]!);
      });
  };
  go(q * 50, '');
  return out;
}

/** Pfeile, die in den Zustand `q` führen. */
export function incoming(m: Mealy, q: number): { from: number; sym: number; out: number | null }[] {
  return m.d.delta.flatMap((row, from) => row.flatMap((to, sym) => (to === q ? [{ from, sym, out: m.lambda[from]![sym] ?? null }] : [])));
}

/** Verlauf voll: Die kürzeste Münzfolge zum selben Guthaben beginnt das Kassenbuch neu. */
export function shortHistory(a: Drinks, word: string): string {
  const q = ledger(a, word).state;
  return coinWays(q).sort((x, y) => x.length - y.length)[0]!;
}

/* ------------------------------------------------------------------ */
/* Ampel                                                               */
/* ------------------------------------------------------------------ */

export type CarLight = 'green' | 'amber' | 'red' | 'redamber';
export interface Lamps {
  car: CarLight;
  walk: boolean;
  /** Anzeige „Signal kommt“. */
  wait: boolean;
}

/** Lampenbild je Zustand (Ausgabefunktion der Moore-Darstellung). */
export const LAMPS: readonly Lamps[] = [
  { car: 'green', walk: false, wait: false },
  { car: 'green', walk: false, wait: true },
  { car: 'amber', walk: false, wait: true },
  { car: 'red', walk: false, wait: true },
  { car: 'red', walk: true, wait: false },
  { car: 'red', walk: false, wait: false },
  { car: 'redamber', walk: false, wait: false },
];

/** Eingaben: T = Taster, Z = Takt. */
export const LIGHT: Mealy = makeMealy(
  'TZ',
  ['10', '12', '23', '34', '45', '56', '60'],
  ['0-', '-1', '-2', '-3', '-4', '-5', '-6'],
  [
    [4, 3],
    [12, 3],
    [20, 3],
    [20, 8],
    [20, 13],
    [12, 13],
    [4, 13],
  ],
);

export function lightLabels(lang: Lang): Labels {
  const de = lang === 'de';
  return {
    inputs: de ? ['Taster', 'Takt'] : ['button', 'tick'],
    outputs: de ? ['Warten', 'A gelb', 'A rot', 'F grün', 'F rot', 'A rot-gelb', 'A grün'] : ['wait', 'C amber', 'C red', 'P green', 'P red', 'C red-amber', 'C green'],
    states: de
      ? ['Autos grün', 'gemerkt', 'Autos gelb', 'alles rot', 'Fußgänger grün', 'wieder alles rot', 'Autos rot-gelb']
      : ['cars green', 'request noted', 'cars amber', 'all red', 'walk', 'all red again', 'cars red-amber'],
  };
}

/** Kurzes Lampenbild für die Moore-Darstellung: Autos / Fußgänger. */
export function lampCode(l: Lamps, lang: Lang): string {
  const de = lang === 'de';
  const car = { green: de ? 'grün' : 'green', amber: de ? 'gelb' : 'amber', red: de ? 'rot' : 'red', redamber: de ? 'rot-gelb' : 'red-amber' }[l.car];
  return `${car}|${l.walk ? (de ? 'grün' : 'green') : de ? 'rot' : 'red'}${l.wait ? ' ●' : ''}`;
}

/* ------------------------------------------------------------------ */
/* Bearbeiten und Link-Code                                            */
/* ------------------------------------------------------------------ */

/** Automat mit neuem δ übernehmen: Ausgaben an fehlenden Pfeilen entfallen. */
export function withArrows(m: Mealy, d: Dfa): Mealy {
  return { d, lambda: d.delta.map((row, i) => row.map((t, k) => (t === null ? null : (m.lambda[i]?.[k] ?? null)))) };
}

export function setOutput(m: Mealy, from: number, sym: number, out: number | null): Mealy {
  return { ...m, lambda: m.lambda.map((row, i) => (i === from ? row.map((o, k) => (k === sym ? out : o)) : row)) };
}

export function dropState(m: Mealy, i: number): Mealy {
  return { d: removeState(m.d, i), lambda: m.lambda.filter((_, k) => k !== i) };
}

const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';
/** Höchstlänge des Codes: Start + 8 Zustände mit x, y und 4 Paaren. */
export const CODE_LENGTH = 1 + MAX_STATES * 10;

/** Start, dann je Zustand x, y und je Zeichen Ziel und Ausgabe (`-` = fehlt bzw. ε). */
export function encodeMealy(m: Mealy): string {
  if (!m.d.states.length) return '';
  const cell = (t: number | null) => (t === null ? '-' : String(t));
  return cell(m.d.start) + m.d.states.map((s, i) => B36[s.x]! + B36[s.y]! + m.d.delta[i]!.map((t, k) => cell(t) + cell(m.lambda[i]![k] ?? null)).join('')).join('');
}

/** Code lesen und prüfen; `null` bei jedem Fehler. */
export function decodeMealy(code: string, inputs: string, outputs: number): Mealy | null {
  const size = 2 + 2 * inputs.length;
  const n = (code.length - 1) / size;
  if (!code || code.length > CODE_LENGTH || !Number.isInteger(n) || n < 1 || n > MAX_STATES) return null;
  const read = (c: string, max: number): number | null | undefined => (c === '-' ? null : /^\d$/.test(c) && Number(c) < max ? Number(c) : undefined);
  const start = read(code[0]!, n);
  if (start === undefined || start === null) return null;
  const states: DfaState[] = [];
  const delta: (number | null)[][] = [];
  const lambda: (number | null)[][] = [];
  for (let i = 0; i < n; i++) {
    const part = code.slice(1 + i * size, 1 + (i + 1) * size);
    const x = B36.indexOf(part[0]!);
    const y = B36.indexOf(part[1]!);
    const at = clampPos(x, y);
    if (at.x !== x || at.y !== y || states.some((s) => Math.hypot(s.x - x, s.y - y) < STATE_GAP)) return null;
    const row: (number | null)[] = [];
    const out: (number | null)[] = [];
    for (let k = 0; k < inputs.length; k++) {
      const t = read(part[2 + 2 * k]!, n);
      const o = read(part[3 + 2 * k]!, outputs);
      if (t === undefined || o === undefined || (t === null && o !== null)) return null;
      row.push(t);
      out.push(o);
    }
    states.push({ x, y, accept: false });
    delta.push(row);
    lambda.push(out);
  }
  return { d: { alphabet: [...inputs], states, start, delta }, lambda };
}

/** Zufälliger vollständiger Automat über 0/1 für die Aufgaben (alle Zustände erreichbar). */
export function randomMealy(seed: number): Mealy {
  const rand = seededRandom(seed * 13 + 5);
  for (let t = 0; t < 200; t++) {
    const row = () => `${Math.floor(rand() * 3)}${Math.floor(rand() * 3)}`;
    const out = () => `${Math.floor(rand() * 2)}${Math.floor(rand() * 2)}`;
    const m = makeMealy('01', [row(), row(), row()], [out(), out(), out()], tri);
    if (reachable(m.d).size === 3 && minimalMealy(m) === 3) return m;
  }
  return MACHINES[5]!.m;
}
