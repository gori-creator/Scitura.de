/**
 * Rechenlogik „Linear Search und Binary Search“ (Steckbrief: docs/informatik/steckbriefe/suchen.md).
 *
 * Gezählt wird ein Vergleich je angesehenem Element: x gegen f[i] bzw. f[m]
 * mit dem Ergebnis gleich, kleiner oder größer. Die Verfahren stehen genau
 * einmal hier (`runLinear`, `runBinary`); die Anzeige liest nur ihre Schritte.
 */
import { seededRandom } from '../../../sim-core';
import { StepRecorder, txt, type Role, type Step, type Txt } from '../../../sim-core/info';

export type Algo = 'linear' | 'binary';
export const ALGOS: readonly Algo[] = ['linear', 'binary'];

/** Längste Liste in „Schritt für Schritt“ und „Karten aufdecken“. */
export const MAX_LIST = 31;
/** Größtes n in „Vergleiche messen“. */
export const MAX_COST_N = 1_000_000;

export const ALGO_NAME: Record<Algo, string> = { linear: 'Linear Search', binary: 'Binary Search' };

/* ------------------------------------------------------------------ */
/* Programme in der Lehrsprache                                        */
/* ------------------------------------------------------------------ */

export const CODE: Record<Algo, string[]> = {
  linear: ['def linear_search(f, x):', '    for i in range(len(f)):', '        if f[i] == x:', '            return i', '    return -1'],
  binary: [
    'def binary_search(f, x):',
    '    left = 0',
    '    right = len(f) - 1',
    '    while left <= right:',
    '        m = (left + right) // 2',
    '        if f[m] == x:',
    '            return m',
    '        elif f[m] < x:',
    '            left = m + 1',
    '        else:',
    '            right = m - 1',
    '    return -1',
  ],
};

/** Zeilennummern (1-basiert) der wichtigen Stellen. */
export const LINES = {
  linear: { start: 1, compare: 3, found: 4, missing: 5 },
  binary: { start: 3, middle: 5, compare: 6, found: 7, goRight: 9, goLeft: 11, missing: 12 },
} as const;

/* ------------------------------------------------------------------ */
/* Kosten                                                              */
/* ------------------------------------------------------------------ */

/** Höchstzahl der Vergleiche bei Binary Search: ⌊log₂ n⌋ + 1 (0 bei leerer Liste). */
export function maxBinary(n: number): number {
  const k = Math.max(0, Math.floor(n));
  return k === 0 ? 0 : 32 - Math.clz32(k);
}

/** Vergleiche je Platz bei Binary Search in einer sortierten Liste mit n Elementen (alle Werte verschieden). */
export function binaryDepths(n: number): number[] {
  const out = new Array<number>(n).fill(0);
  const visit = (l: number, r: number, depth: number): void => {
    if (l > r) return;
    const m = Math.floor((l + r) / 2);
    out[m] = depth;
    visit(l, m - 1, depth + 1);
    visit(m + 1, r, depth + 1);
  };
  visit(0, n - 1, 1);
  return out;
}

/**
 * Mittlere Zahl der Vergleiche bei Binary Search, wenn x vorkommt und jeder
 * Platz gleich oft gesucht wird. Alle Ebenen bis auf die letzte sind voll:
 * Ebene d hat 2^(d−1) Plätze.
 */
export function meanBinary(n: number): number {
  if (n <= 0) return 0;
  const k = maxBinary(n);
  let sum = 0;
  let placed = 0;
  for (let d = 1; d < k; d++) {
    sum += d * 2 ** (d - 1);
    placed += 2 ** (d - 1);
  }
  return (sum + k * (n - placed)) / n;
}

/** Mittlere Zahl der Vergleiche bei Linear Search, wenn x vorkommt: (n + 1)/2. */
export function meanLinear(n: number): number {
  return n <= 0 ? 0 : (n + 1) / 2;
}

export type SortKind = 'merge' | 'selection';

/** ⌈log₂ n⌉ für n ≥ 1. */
export function ceilLog2(n: number): number {
  return n <= 1 ? 0 : 32 - Math.clz32(n - 1);
}

/** Vergleiche beim Sortieren: Merge Sort im schlechtesten Fall bzw. Selection Sort (immer gleich). */
export function sortCost(kind: SortKind, n: number): number {
  if (n <= 1) return 0;
  if (kind === 'selection') return (n * (n - 1)) / 2;
  const c = ceilLog2(n);
  return n * c - 2 ** c + 1;
}

/** Vergleiche für k Suchen ohne Sortieren (Mittel: x kommt vor). */
export function totalLinear(n: number, k: number): number {
  return k * meanLinear(n);
}

/** Vergleiche für einmal Sortieren und k-mal Binary Search (je Suche die Höchstzahl). */
export function totalSorted(kind: SortKind, n: number, k: number): number {
  return sortCost(kind, n) + k * maxBinary(n);
}

/** Kleinste Zahl von Suchen, ab der sich das Sortieren lohnt; `null`, wenn nie. */
export function breakEven(kind: SortKind, n: number): number | null {
  const gain = meanLinear(n) - maxBinary(n);
  if (gain <= 0) return null;
  const k = Math.floor(sortCost(kind, n) / gain) + 1;
  // Rundungssicher: kleinstes k mit echtem Vorteil
  let best = Math.max(1, k - 1);
  while (totalSorted(kind, n, best) >= totalLinear(n, best)) best++;
  return best;
}

/* ------------------------------------------------------------------ */
/* Listen                                                              */
/* ------------------------------------------------------------------ */

export function clampInt(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(Number.isFinite(n) ? n : lo)));
}

/** Sortierte Liste mit n verschiedenen Zahlen; Abstand 2 oder 3, damit es zwischen zwei Werten immer eine fehlende Zahl gibt. */
export function sortedList(n: number, seed: number): number[] {
  const rand = seededRandom(seed * 7919 + n * 31 + 17);
  const out: number[] = [];
  let v = 1 + Math.floor(rand() * 3);
  for (let i = 0; i < n; i++) {
    out.push(v);
    v += rand() < 0.5 ? 2 : 3;
  }
  return out;
}

export function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function isSorted(a: readonly number[]): boolean {
  for (let i = 1; i < a.length; i++) if (a[i - 1]! > a[i]!) return false;
  return true;
}

/** Dieselben Zahlen gemischt (ab 3 Elementen nie zufällig sortiert). */
export function mixedList(n: number, seed: number): number[] {
  const base = sortedList(n, seed);
  const rand = seededRandom(seed * 104729 + n * 7 + 3);
  let a = shuffle(base, rand);
  for (let t = 0; t < 20 && n > 2 && isSorted(a); t++) a = shuffle(base, rand);
  return a;
}

export function makeList(sorted: boolean, n: number, seed: number): number[] {
  return sorted ? sortedList(n, seed) : mixedList(n, seed);
}

/** Gesuchte Zahl: der Wert auf Platz `place` oder, wenn sie fehlen soll, die Zahl direkt darüber. */
export function targetFor(list: readonly number[], place: number, missing: boolean): number {
  if (list.length === 0) return 1;
  const v = list[clampInt(place, 0, list.length - 1)]!;
  return missing ? v + 1 : v;
}

/* ------------------------------------------------------------------ */
/* Suchen mit Aufzeichnung                                             */
/* ------------------------------------------------------------------ */

export interface Range {
  l: number;
  r: number;
  /** Angesehener Platz in diesem Bereich. */
  m: number;
}

export interface SearchState {
  /** Bereich, in dem x noch liegen kann (leer, wenn l > r). */
  l: number;
  r: number;
  roles: (Role | null)[];
  ptrs: { index: number; label: string }[];
  vars: [string, string][];
  /** Bereiche der bisherigen Vergleiche. */
  history: Range[];
  result: 'open' | 'found' | 'missing' | 'wrong';
}

export interface SearchRun {
  algo: Algo;
  list: number[];
  x: number;
  steps: Step<SearchState>[];
  /** Rückgabewert: Platz oder −1. */
  result: number;
  comparisons: number;
  /** Angesehene Plätze der Reihe nach. */
  seen: number[];
  ranges: Range[];
  /** x steht in der Liste, wurde aber nicht gefunden (nur unsortiert möglich). */
  wrong: boolean;
}

const cmpWord = (a: number, x: number): Txt => (a === x ? txt('gleich', 'equal') : a < x ? txt(`${a} < ${x}`, `${a} < ${x}`) : txt(`${a} > ${x}`, `${a} > ${x}`));

/** Zahl der Vergleiche als Wortgruppe mit richtigem Numerus. */
export function countText(k: number): Txt {
  return k === 1 ? txt('1 Vergleich', '1 comparison') : txt(`${k} Vergleiche`, `${k} comparisons`);
}

const leftText = (n: number): Txt =>
  n === 0 ? txt('Es bleibt kein Element übrig.', 'No element is left.') : n === 1 ? txt('Es bleibt 1 Element übrig.', '1 element is left.') : txt(`Es bleiben ${n} Elemente übrig.`, `${n} elements are left.`);

export function runLinear(list: readonly number[], x: number): SearchRun {
  const f = [...list];
  const n = f.length;
  const rec = new StepRecorder<SearchState>(['comparisons']);
  const seen: number[] = [];
  const ranges: Range[] = [];
  const emit = (line: number, text: Txt, i: number, role: Role | null, result: SearchState['result'], l: number) => {
    const roles: (Role | null)[] = f.map(() => null);
    if (role && i >= 0 && i < n) roles[i] = role;
    rec.emit(
      { l, r: n - 1, roles, ptrs: i >= 0 && i < n ? [{ index: i, label: 'i' }] : [], vars: [['x', String(x)], ...(i >= 0 ? ([['i', String(i)]] as [string, string][]) : [])], history: ranges.map((q) => ({ ...q })), result },
      line,
      text,
    );
  };
  emit(LINES.linear.start, txt(`Gesucht ist x = ${x}. Die Liste wird von vorn nach hinten durchsucht.`, `Looking for x = ${x}. The list is searched from front to back.`), -1, null, 'open', 0);
  for (let i = 0; i < n; i++) {
    rec.count('comparisons');
    seen.push(i);
    ranges.push({ l: i, r: n - 1, m: i });
    const hit = f[i] === x;
    emit(
      LINES.linear.compare,
      hit
        ? txt(`Platz ${i}: f[${i}] = ${f[i]} ist gleich x.`, `Position ${i}: f[${i}] = ${f[i]} equals x.`)
        : txt(`Platz ${i}: f[${i}] = ${f[i]} ist nicht ${x}. Weiter zum nächsten Platz.`, `Position ${i}: f[${i}] = ${f[i]} is not ${x}. On to the next position.`),
      i,
      'compare',
      'open',
      i,
    );
    if (hit) {
      const c = countText(i + 1);
      emit(LINES.linear.found, txt(`Gefunden auf Platz ${i} nach ${i + 1 === 1 ? '1 Vergleich' : `${i + 1} Vergleichen`}.`, `Found at position ${i} after ${c.en}.`), i, 'done', 'found', i);
      return { algo: 'linear', list: f, x, steps: rec.steps, result: i, comparisons: i + 1, seen, ranges, wrong: false };
    }
  }
  emit(LINES.linear.missing, txt(`Alle ${n} Elemente angesehen: ${x} kommt nicht vor. Ergebnis −1.`, `All ${n} elements checked: ${x} does not occur. Result −1.`), -1, null, 'missing', n);
  return { algo: 'linear', list: f, x, steps: rec.steps, result: -1, comparisons: n, seen, ranges, wrong: false };
}

export function runBinary(list: readonly number[], x: number): SearchRun {
  const f = [...list];
  const n = f.length;
  const rec = new StepRecorder<SearchState>(['comparisons']);
  const seen: number[] = [];
  const ranges: Range[] = [];
  let left = 0;
  let right = n - 1;
  const emit = (line: number, text: Txt, m: number | null, role: Role | null, result: SearchState['result']) => {
    const roles: (Role | null)[] = f.map(() => null);
    if (role && m !== null) roles[m] = role;
    const ptrs: SearchState['ptrs'] = [];
    if (left <= right) {
      ptrs.push({ index: left, label: 'left' });
      if (m !== null) ptrs.push({ index: m, label: 'm' });
      ptrs.push({ index: right, label: 'right' });
    } else if (m !== null) ptrs.push({ index: m, label: 'm' });
    const vars: [string, string][] = [
      ['x', String(x)],
      ['left', String(left)],
      ['right', String(right)],
    ];
    if (m !== null) vars.push(['m', String(m)]);
    rec.emit({ l: left, r: right, roles, ptrs, vars, history: ranges.map((q) => ({ ...q })), result }, line, text);
  };
  emit(LINES.binary.start, txt(`Gesucht ist x = ${x}. Am Anfang kommt die ganze Liste infrage: left = 0, right = ${n - 1}.`, `Looking for x = ${x}. At first the whole list is possible: left = 0, right = ${n - 1}.`), null, null, 'open');
  while (left <= right) {
    const m = Math.floor((left + right) / 2);
    emit(LINES.binary.middle, txt(`Mitte: (${left} + ${right}) // 2 = ${m}.`, `Middle: (${left} + ${right}) // 2 = ${m}.`), m, 'current', 'open');
    rec.count('comparisons');
    seen.push(m);
    ranges.push({ l: left, r: right, m });
    const v = f[m]!;
    const w = cmpWord(v, x);
    emit(
      LINES.binary.compare,
      v === x ? txt(`Vergleiche f[${m}] = ${v} mit x = ${x}: gleich.`, `Compare f[${m}] = ${v} with x = ${x}: equal.`) : txt(`Vergleiche f[${m}] mit x: ${w.de}.`, `Compare f[${m}] with x: ${w.en}.`),
      m,
      'compare',
      'open',
    );
    if (v === x) {
      const k = seen.length;
      emit(LINES.binary.found, txt(`Gefunden auf Platz ${m} nach ${k === 1 ? '1 Vergleich' : `${k} Vergleichen`}.`, `Found at position ${m} after ${countText(k).en}.`), m, 'done', 'found');
      return { algo: 'binary', list: f, x, steps: rec.steps, result: m, comparisons: k, seen, ranges, wrong: false };
    }
    if (v < x) {
      left = m + 1;
      const rest = leftText(right - left + 1);
      emit(LINES.binary.goRight, txt(`${v} ist zu klein: Weiter in der rechten Hälfte, left = ${left}. ${rest.de}`, `${v} is too small: continue in the right half, left = ${left}. ${rest.en}`), m, null, 'open');
    } else {
      right = m - 1;
      const rest = leftText(right - left + 1);
      emit(
        LINES.binary.goLeft,
        txt(`${v} ist zu groß: Weiter in der linken Hälfte, right = ${String(right).replace('-', '−')}. ${rest.de}`, `${v} is too large: continue in the left half, right = ${String(right).replace('-', '−')}. ${rest.en}`),
        m,
        null,
        'open',
      );
    }
  }
  const real = f.indexOf(x);
  const wrong = real >= 0;
  emit(
    LINES.binary.missing,
    wrong
      ? txt(
          `Ergebnis −1, aber das ist falsch: ${x} steht auf Platz ${real}. Die Liste ist nicht sortiert, darum wurde die falsche Hälfte verworfen.`,
          `Result −1, but that is wrong: ${x} is at position ${real}. The list is not sorted, so the wrong half was discarded.`,
        )
      : txt(`Der Bereich ist leer (left > right): ${x} kommt nicht vor. Ergebnis −1.`, `The range is empty (left > right): ${x} does not occur. Result −1.`),
    null,
    null,
    wrong ? 'wrong' : 'missing',
  );
  const last = rec.steps[rec.steps.length - 1]!;
  if (wrong) last.state.roles[real] = 'error';
  return { algo: 'binary', list: f, x, steps: rec.steps, result: -1, comparisons: seen.length, seen, ranges, wrong };
}

export function runSearch(algo: Algo, list: readonly number[], x: number): SearchRun {
  return algo === 'linear' ? runLinear(list, x) : runBinary(list, x);
}

/* ------------------------------------------------------------------ */
/* Zahlen raten                                                        */
/* ------------------------------------------------------------------ */

/** Antwort auf einen Tipp: Der Tipp ist zu klein, zu groß oder richtig. */
export type GuessAnswer = 'low' | 'high' | 'hit';

export interface GuessTry {
  guess: number;
  answer: GuessAnswer;
  /** Bereich vor dem Tipp. */
  lo: number;
  hi: number;
  /** Der Tipp lag außerhalb des möglichen Bereichs. */
  useless: boolean;
}

export interface GuessGame {
  max: number;
  /** Zahlen, die noch möglich sind: lo … hi (leer bei lo > hi: widersprüchliche Antworten). */
  lo: number;
  hi: number;
  tries: GuessTry[];
}

export const GUESS_RANGES = [15, 31, 100, 1000] as const;

export function newGame(max: number): GuessGame {
  return { max, lo: 1, hi: max, tries: [] };
}

export function secretOf(max: number, seed: number): number {
  const rand = seededRandom(seed * 6151 + max * 13 + 5);
  rand();
  return 1 + Math.floor(rand() * max);
}

/** Mitte des möglichen Bereichs (abgerundet), der beste Tipp. */
export function middleOf(g: { lo: number; hi: number }): number {
  return Math.floor((g.lo + g.hi) / 2);
}

export function solved(g: GuessGame): boolean {
  return g.tries.some((t) => t.answer === 'hit');
}

export function remaining(g: { lo: number; hi: number }): number {
  return Math.max(0, g.hi - g.lo + 1);
}

/** Trägt einen Tipp mit seiner Antwort ein und grenzt den Bereich ein. */
export function applyGuess(g: GuessGame, guess: number, answer: GuessAnswer): GuessGame {
  const t: GuessTry = { guess, answer, lo: g.lo, hi: g.hi, useless: guess < g.lo || guess > g.hi };
  let { lo, hi } = g;
  if (answer === 'hit') {
    lo = guess;
    hi = guess;
  } else if (answer === 'low') lo = Math.max(lo, guess + 1);
  else hi = Math.min(hi, guess - 1);
  return { max: g.max, lo, hi, tries: [...g.tries, t] };
}

export function answerFor(secret: number, guess: number): GuessAnswer {
  return guess === secret ? 'hit' : guess < secret ? 'low' : 'high';
}

/** Zahl der Tipps, wenn man immer die Mitte nimmt. */
export function halvingTries(max: number, secret: number): number {
  let g = newGame(max);
  while (!solved(g)) {
    const m = middleOf(g);
    g = applyGuess(g, m, answerFor(secret, m));
  }
  return g.tries.length;
}

/* ------------------------------------------------------------------ */
/* Karten aufdecken                                                    */
/* ------------------------------------------------------------------ */

/** Tiernamen, je Sprache alphabetisch. */
export const ANIMALS = {
  de: 'Affe Ameise Bär Biber Dachs Delfin Elch Esel Fuchs Gans Hahn Hase Hund Igel Kamel Katze Kuh Löwe Luchs Maus Möwe Otter Panda Pferd Rabe Reh Robbe Schaf Tiger Uhu Wal Wolf Zebra Ziege'.split(' '),
  en: 'ant ape badger bat bear camel cat cow deer dog donkey eagle elk fox frog goat goose hare horse lion lynx mole mouse otter owl panda rabbit seal sheep swan tiger whale wolf zebra'.split(' '),
} as const;

export interface CardDeck {
  sorted: boolean;
  /** Beschriftungen in Reihenfolge der Plätze. */
  labels: string[];
  /** Ordnungszahl je Platz (für „weiter links/rechts“). */
  keys: number[];
  target: string;
  targetKey: number;
  /** Platz der gesuchten Karte oder −1. */
  place: number;
}

export function makeDeck(o: { n: number; seed: number; sorted: boolean; animals: boolean; mayMiss: boolean; lang: 'de' | 'en' }): CardDeck {
  const rand = seededRandom(o.seed * 3571 + o.n * 11 + (o.animals ? 1 : 0));
  rand();
  const missing = o.mayMiss && rand() < 0.5;
  let pool: { key: number; label: string }[];
  let target: { key: number; label: string };
  if (o.animals) {
    const all = ANIMALS[o.lang].map((label, key) => ({ key, label }));
    const pick = shuffle(all, rand);
    pool = pick.slice(0, o.n).sort((a, b) => a.key - b.key);
    target = missing ? pick[o.n]! : pool[Math.floor(rand() * o.n)]!;
  } else {
    pool = sortedList(o.n, o.seed).map((key) => ({ key, label: String(key) }));
    const at = pool[Math.floor(rand() * o.n)]!;
    target = missing ? { key: at.key + 1, label: String(at.key + 1) } : at;
  }
  const order = o.sorted ? pool : shuffle(pool, rand);
  return { sorted: o.sorted, labels: order.map((c) => c.label), keys: order.map((c) => c.key), target: target.label, targetKey: target.key, place: order.findIndex((c) => c.key === target.key) };
}

/** Plätze, die nach den aufgedeckten Karten noch infrage kommen. */
export function possiblePlaces(deck: CardDeck, open: readonly number[]): number[] {
  const n = deck.keys.length;
  const isOpen = new Set(open);
  let lo = 0;
  let hi = n - 1;
  if (deck.sorted)
    for (const i of open) {
      if (deck.keys[i]! < deck.targetKey) lo = Math.max(lo, i + 1);
      else if (deck.keys[i]! > deck.targetKey) hi = Math.min(hi, i - 1);
    }
  const out: number[] = [];
  for (let i = lo; i <= hi; i++) if (!isOpen.has(i)) out.push(i);
  return out;
}

/** Vergleiche, die das passende Verfahren auf diesem Stapel braucht (sortiert: Binary Search, sonst Linear Search). */
export function deckBest(deck: CardDeck): { algo: Algo; comparisons: number; worst: number } {
  const algo: Algo = deck.sorted ? 'binary' : 'linear';
  const run = runSearch(algo, deck.keys, deck.targetKey);
  return { algo, comparisons: run.comparisons, worst: deck.sorted ? maxBinary(deck.keys.length) : deck.keys.length };
}

/* ------------------------------------------------------------------ */
/* Fehlerhafte Fassungen (Aufgabe „Fehler im Programm“)                */
/* ------------------------------------------------------------------ */

export type Bug = 'none' | 'strict' | 'stuckLeft' | 'swapped';

/** Binary Search mit eingebautem Fehler; `loops` = nach `limit` Durchläufen abgebrochen. */
export function buggyBinary(list: readonly number[], x: number, bug: Bug, limit = 200): { result: number; loops: boolean } {
  let left = 0;
  let right = list.length - 1;
  for (let k = 0; k < limit; k++) {
    if (bug === 'strict' ? !(left < right) : !(left <= right)) return { result: -1, loops: false };
    const m = Math.floor((left + right) / 2);
    const v = list[m]!;
    if (v === x) return { result: m, loops: false };
    const goRight = bug === 'swapped' ? v > x : v < x;
    if (goRight) left = bug === 'stuckLeft' ? m : m + 1;
    else right = m - 1;
  }
  return { result: -1, loops: true };
}
