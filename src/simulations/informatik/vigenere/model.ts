/**
 * Rechenlogik von „Vigenère und Kasiski-Test“: Ver- und Entschlüsseln mit
 * Schlüsselwort, wirksame Periode, Wiederholungen und Abstände, Schlüssellänge,
 * Spalten knacken und Koinzidenzindex. Alles reine Funktionen.
 *
 * Vereinbarungen: A = 0 … Z = 25. Nur Buchstaben verbrauchen einen
 * Schlüsselbuchstaben; Leer- und Satzzeichen und Ziffern bleiben stehen.
 */
import { ALPHABET, languageDistance, letterIndex, lettersOnly, mod, prepareText, shiftLetter, type Replacement } from '../../../sim-core/info';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });
export type Lang = 'de' | 'en';
export type Direction = 'ver' | 'ent';

/** Längster Text in „Verschlüsseln“ (nach dem Ausschreiben der Umlaute). */
export const MAX_TEXT = 60;
/** Längster eigener Klartext im Kasiski-Test. */
export const MAX_OWN = 500;
/** Längstes Schlüsselwort. */
export const MAX_KEY = 12;
/** Längste Schlüssellänge, die der Kasiski-Test prüft. */
export const MAX_LENGTH = 12;

export const SAMPLE = txt('Heute treffen wir uns am See.', 'Today we meet at the lake.');
export const DEFAULT_KEY = 'ZITRONE';

/** Schlüsselwort aus beliebiger Eingabe: nur A bis Z, Umlaute ausgeschrieben. */
export function cleanKey(input: string, fallback = DEFAULT_KEY): string {
  const k = lettersOnly(prepareText(String(input)).text).slice(0, MAX_KEY);
  return k || fallback;
}

/** Verschiebungen der Schlüsselbuchstaben (A = 0). */
export const shiftsOf = (key: string): number[] => [...key].map((c) => letterIndex(c));

/** Kürzestes Stück, aus dem sich der Schlüssel durch Wiederholen ergibt (ABABAB → AB, AAAA → A). */
export function period(key: string): string {
  for (let p = 1; p < key.length; p++) {
    if (key.length % p === 0 && key.slice(0, p).repeat(key.length / p) === key) return key.slice(0, p);
  }
  return key;
}

export interface Message {
  text: string;
  replaced: Replacement[];
  digits: boolean;
  cut: boolean;
}

export function message(input: string, lang: Lang, max = MAX_TEXT, sample: Txt = SAMPLE): Message {
  const raw = input.trim() ? input : sample[lang];
  const { text, replaced } = prepareText(raw);
  return { text: text.slice(0, max).trimEnd(), replaced, digits: /\d/.test(text), cut: text.length > max };
}

export interface Step {
  /** Zeichen vor der Umwandlung und danach. */
  from: string;
  to: string;
  /** Schlüsselbuchstabe und Verschiebung; `null` bei Nicht-Buchstaben. */
  key: string | null;
  shift: number;
  /** Nummer des Buchstabens (ab 0, ohne Leer- und Satzzeichen) oder −1. */
  index: number;
}

/** Schritt je Zeichen: welcher Schlüsselbuchstabe verschiebt was wohin. */
export function steps(text: string, key: string, dir: Direction = 'ver'): Step[] {
  let j = 0;
  return [...text].map((c) => {
    if (letterIndex(c) < 0 || !key) return { from: c, to: c, key: null, shift: 0, index: -1 };
    const k = key[j % key.length]!;
    const shift = letterIndex(k);
    const index = j++;
    return { from: c, to: shiftLetter(c, dir === 'ver' ? shift : -shift), key: k, shift, index };
  });
}

export const encrypt = (text: string, key: string): string => steps(text, key, 'ver').map((s) => s.to).join('');
export const decrypt = (text: string, key: string): string => steps(text, key, 'ent').map((s) => s.to).join('');

/** Rechnung mit Nummern: 4 + 25 = 29, 29 − 26 = 3. */
export function sumText(from: string, shift: number, dir: Direction): string {
  const i = letterIndex(from);
  const raw = dir === 'ver' ? i + shift : i - shift;
  const first = `${i} ${dir === 'ver' ? '+' : '−'} ${shift} = ${raw < 0 ? `−${-raw}` : raw}`;
  if (raw >= 0 && raw < 26) return first;
  return `${first}, ${raw < 0 ? `−${-raw} + 26` : `${raw} − 26`} = ${mod(raw)}`;
}

/** Eintrag im Vigenère-Quadrat: Zeile = Schlüsselbuchstabe, Spalte = Klartextbuchstabe. */
export const squareAt = (row: number, col: number): string => ALPHABET[mod(row + col)]!;

/** Spalte, in der in der Zeile `row` der Geheimbuchstabe `c` steht (rückwärts lesen). */
export const squareColumn = (row: number, c: number): number => mod(c - row);

/** Alle Geheimbuchstaben, zu denen ein Klartextbuchstabe im Text mit diesem Schlüssel wird, mit Anzahl. */
export function imagesOf(text: string, key: string, plain: string): { letter: string; count: number }[] {
  const n = new Map<string, number>();
  for (const s of steps(text, key)) if (s.from === plain && s.index >= 0) n.set(s.to, (n.get(s.to) ?? 0) + 1);
  return [...n].map(([letter, count]) => ({ letter, count })).sort((a, b) => b.count - a.count || (a.letter < b.letter ? -1 : 1));
}

/** Verschiedene Geheimbuchstaben, die ein Buchstabe bei diesem Schlüssel überhaupt bekommen kann. */
export const possibleImages = (plain: string, key: string): string[] => [...new Set(shiftsOf(key).map((s) => shiftLetter(plain, s)))];

/* ------------------------------------------------------------------ */
/* Kasiski-Test                                                        */
/* ------------------------------------------------------------------ */

export interface Repeat {
  seq: string;
  /** Stellen (ab 0, nur Buchstaben) des ersten und zweiten Vorkommens. */
  a: number;
  b: number;
  dist: number;
}

/**
 * Wiederholungen von mindestens `min` Buchstaben: je zwei aufeinanderfolgende
 * Vorkommen derselben Folge. Teile einer längeren Wiederholung mit gleichem
 * Abstand werden nicht noch einmal gezählt. Sortiert: lang zuerst, dann nach Stelle.
 */
export function repeats(cipher: string, min = 3, max = 90): Repeat[] {
  const s = lettersOnly(cipher);
  const found: Repeat[] = [];
  for (let len = Math.min(max, s.length - 1); len >= min; len--) {
    const where = new Map<string, number[]>();
    for (let i = 0; i + len <= s.length; i++) {
      const seq = s.slice(i, i + len);
      const list = where.get(seq);
      if (list) list.push(i);
      else where.set(seq, [i]);
    }
    for (const [seq, at] of where) {
      for (let j = 1; j < at.length; j++) {
        const a = at[j - 1]!;
        const b = at[j]!;
        const dist = b - a;
        if (!found.some((r) => r.dist === dist && r.a <= a && a + len <= r.a + r.seq.length)) found.push({ seq, a, b, dist });
      }
    }
  }
  return found.sort((x, y) => y.seq.length - x.seq.length || x.a - y.a || x.b - y.b);
}

export function gcd(a: number, b: number): number {
  let [x, y] = [Math.abs(a), Math.abs(b)];
  while (y) [x, y] = [y, x % y];
  return x;
}

export const gcdAll = (list: readonly number[]): number => list.reduce((g, d) => gcd(g, d), 0);

/** Teiler von n zwischen 2 und `max`. */
export const divisors = (n: number, max = MAX_LENGTH): number[] => Array.from({ length: max - 1 }, (_, i) => i + 2).filter((k) => n % k === 0);

export interface LengthScore {
  k: number;
  /** Zahl der Abstände, die durch k teilbar sind. */
  count: number;
  /** Gewichteter Anteil davon (0 … 1). */
  share: number;
  /** Anteil minus Zufallsanteil 1/k. */
  excess: number;
}

/** Gewicht einer Wiederholung: längere Folgen sind seltener zufällig. */
export const weight = (r: Repeat): number => r.seq.length - 2;

export function lengthScores(list: readonly Repeat[], max = MAX_LENGTH): LengthScore[] {
  const total = list.reduce((s, r) => s + weight(r), 0);
  return Array.from({ length: max - 1 }, (_, i) => {
    const k = i + 2;
    const hits = list.filter((r) => r.dist % k === 0);
    const share = total ? hits.reduce((s, r) => s + weight(r), 0) / total : 0;
    return { k, count: hits.length, share, excess: share - 1 / k };
  });
}

/** Vorgeschlagene Schlüssellänge oder `null`, wenn die Wiederholungen nichts hergeben. */
export function suggestLength(list: readonly Repeat[]): number | null {
  if (list.length < 2) return null;
  let best: LengthScore | null = null;
  for (const s of lengthScores(list)) if (s.count > 1 && s.excess > 0.15 && (!best || s.excess >= best.excess - 1e-9)) best = s;
  return best?.k ?? null;
}

/** Passt diese Wiederholung zur Länge (Abstand durch k teilbar) oder ist sie Zufall? */
export const fits = (r: Repeat, k: number): boolean => k > 0 && r.dist % k === 0;

/* ------------------------------------------------------------------ */
/* Spalten, Knacken, Koinzidenzindex                                    */
/* ------------------------------------------------------------------ */

/** Buchstaben in k Spalten: Spalte i enthält jeden k-ten Buchstaben ab Stelle i. */
export function columns(cipher: string, k: number): string[] {
  const s = lettersOnly(cipher);
  const out: string[] = Array.from({ length: Math.max(1, k) }, () => '');
  [...s].forEach((c, i) => {
    out[i % out.length] += c;
  });
  return out;
}

/** Wie gut passt jede Verschiebung 0 … 25 zur Sprache (kleiner = besser)? */
export const shiftDistances = (column: string, lang: Lang): number[] => Array.from({ length: 26 }, (_, s) => languageDistance([...column].map((c) => shiftLetter(c, -s)).join(''), lang));

export function bestShift(column: string, lang: Lang): number {
  const d = shiftDistances(column, lang);
  return d.indexOf(Math.min(...d));
}

/** Jede Spalte wie einen Caesar-Text knacken: ergibt den Schlüssel. */
export const crack = (cipher: string, k: number, lang: Lang): string => columns(cipher, k).map((c) => ALPHABET[bestShift(c, lang)]!).join('');

/** Koinzidenzindex: Wahrscheinlichkeit, dass zwei zufällig gezogene Buchstaben gleich sind. */
export function coincidence(text: string): number {
  const s = lettersOnly(text);
  if (s.length < 2) return 0;
  const n = new Array<number>(26).fill(0);
  for (const c of s) n[letterIndex(c)]!++;
  return n.reduce((a, x) => a + x * (x - 1), 0) / (s.length * (s.length - 1));
}

/** Mittlerer Koinzidenzindex der k Spalten. */
export function columnCoincidence(cipher: string, k: number): number {
  const cols = columns(cipher, k).filter((c) => c.length > 1);
  return cols.length ? cols.reduce((s, c) => s + coincidence(c), 0) / cols.length : 0;
}

/** Vergleichswerte: Klartext der Sprache und völlig gleichverteilte Buchstaben. */
export const IC_LANGUAGE: Record<Lang, number> = { de: 0.076, en: 0.066 };
export const IC_RANDOM = 1 / 26;

/** Buchstaben in Fünfergruppen. */
export const fives = (s: string): string => (lettersOnly(s).match(/.{1,5}/g) ?? []).join(' ');
