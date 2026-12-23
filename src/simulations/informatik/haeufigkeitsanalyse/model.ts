/**
 * Rechenlogik der Häufigkeitsanalyse: Texte vorbereiten, Buchstaben, Paare und
 * Wörter zählen, Abstand zur Sprache, Caesar-Vorschlag, Substitution knacken,
 * Trefferquote bei kurzen Texten, Homophone.
 *
 * Alle Häufigkeiten sind Richtwerte (Kern: LETTER_FREQUENCY, Quellen dort) und
 * werden hier auf zusammen 100 % normiert.
 */
import { seededRandom } from '../../../sim-core';
import { ALPHABET, caesar, invertAlphabet, LETTER_FREQUENCY, letterCounts, letterIndex, lettersOnly, mod, prepareText, randomAlphabet, substitute } from '../../../sim-core/info';
import { NO_E_TEXT, ODD_TEXT, SAMPLE_TEXTS } from './texts';

export type Lang = 'de' | 'en';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/** Längster eigener Text bzw. Geheimtext. */
export const MAX_TEXT = 400;

/** Erwartete Anteile in Prozent, A bis Z, zusammen genau 100 (Richtwerte). */
export function reference(lang: Lang): number[] {
  const raw = LETTER_FREQUENCY[lang];
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((x) => (x * 100) / sum);
}

/** Die häufigsten Buchstaben der Sprache, absteigend. */
export function ranking(lang: Lang): string[] {
  const ref = reference(lang);
  return [...ALPHABET].sort((a, b) => ref[letterIndex(b)]! - ref[letterIndex(a)]! || a.localeCompare(b));
}

/** Übliche häufige Paare und Wörter (Richtwerte, Reihenfolge je nach Textsammlung). */
export const COMMON_PAIRS: Record<Lang, readonly string[]> = {
  de: ['EN', 'ER', 'CH', 'TE', 'DE', 'ND', 'EI', 'IE', 'IN', 'ES'],
  en: ['TH', 'HE', 'IN', 'ER', 'AN', 'RE', 'ND', 'AT', 'ON', 'NT'],
};
export const COMMON_WORDS: Record<Lang, readonly string[]> = {
  de: ['DER', 'DIE', 'UND', 'IN', 'DEN', 'VON', 'ZU', 'DAS', 'MIT', 'SICH'],
  en: ['THE', 'OF', 'AND', 'TO', 'A', 'IN', 'IS', 'THAT', 'FOR', 'IT'],
};

/** Vorbereiteter Text (Großbuchstaben, ausgeschriebene Umlaute), gekürzt. */
export function clean(input: string, max = MAX_TEXT): string {
  return prepareText(input).text.slice(0, max).trimEnd();
}

/** Beispieltext Nr. n (1 bis 6) der Sprache, vorbereitet. */
export function sample(lang: Lang, n: number): string {
  const list = SAMPLE_TEXTS[lang];
  const i = mod(Math.round(Number.isFinite(n) ? n : 1) - 1, list.length);
  return prepareText(list[i]!).text;
}
export const SAMPLES = SAMPLE_TEXTS.de.length;

/** Die Wörter eines Textes (nur Buchstaben). */
export const words = (t: string): string[] => t.split(/[^A-Z]+/).filter(Boolean);

export interface Count {
  item: string;
  n: number;
  /** Anteil in Prozent aller gezählten Einheiten. */
  share: number;
}

function ordered(map: Map<string, number>): Count[] {
  const total = [...map.values()].reduce((a, b) => a + b, 0);
  return [...map.entries()]
    .map(([item, n]) => ({ item, n, share: total ? (n * 100) / total : 0 }))
    .sort((a, b) => b.n - a.n || a.item.localeCompare(b.item));
}

/** Buchstaben, häufigste zuerst (nur vorkommende). */
export function letterList(t: string): Count[] {
  const m = new Map<string, number>();
  for (const c of t) if (letterIndex(c) >= 0) m.set(c, (m.get(c) ?? 0) + 1);
  return ordered(m);
}

/** Buchstabenpaare innerhalb der Wörter. */
export function pairList(t: string): Count[] {
  const m = new Map<string, number>();
  for (const w of words(t)) for (let i = 0; i + 1 < w.length; i++) m.set(w.slice(i, i + 2), (m.get(w.slice(i, i + 2)) ?? 0) + 1);
  return ordered(m);
}

export function wordList(t: string, maxLength = 99): Count[] {
  const m = new Map<string, number>();
  for (const w of words(t)) if (w.length <= maxLength) m.set(w, (m.get(w) ?? 0) + 1);
  return ordered(m);
}

/** Anteile A bis Z in Prozent. */
export function shares(t: string): number[] {
  const n = letterCounts(t);
  const total = n.reduce((a, b) => a + b, 0);
  return n.map((x) => (total ? (x * 100) / total : 0));
}

/** Zahl der Buchstaben. */
export const letterTotal = (t: string): number => lettersOnly(t).length;

/**
 * Abstand zur Sprache (Chi-Quadrat): Summe über alle Buchstaben von
 * (gezählt − erwartet)² / erwartet. 0 = genau wie erwartet.
 */
export function chiSquare(counted: readonly number[], expected: readonly number[]): number {
  return counted.reduce((s, x, i) => (expected[i]! > 0 ? s + (x - expected[i]!) ** 2 / expected[i]! : s), 0);
}

export function distance(t: string, lang: Lang): number {
  const n = letterCounts(t);
  const total = n.reduce((a, b) => a + b, 0);
  if (!total) return 0;
  return chiSquare(
    n,
    reference(lang).map((p) => (p * total) / 100),
  );
}

/* ------------------------------------------------------------------ */
/* Caesar                                                              */
/* ------------------------------------------------------------------ */

export const RIDDLES = 12;

export interface Riddle {
  plain: string;
  key: number;
  cipher: string;
}

/** Caesar-Rätsel Nr. n: ein Beispieltext mit festem Schlüssel 1 bis 25. */
export function caesarRiddle(n: number, lang: Lang): Riddle {
  const nn = Math.max(1, Math.min(RIDDLES, Math.round(Number.isFinite(n) ? n : 1)));
  const rand = seededRandom(nn * 53 + 7);
  rand();
  const key = 1 + Math.floor(rand() * 25);
  const plain = sample(lang, nn);
  return { plain, key, cipher: caesar(plain, key) };
}

/** Abstand für jede Verschiebung 0 bis 25 (Geheimtext um k zurückgeschoben). */
export function shiftDistances(cipher: string, lang: Lang): number[] {
  return Array.from({ length: 26 }, (_, k) => distance(caesar(cipher, -k), lang));
}

/** Schlüssel mit dem kleinsten Abstand. */
export function bestShift(cipher: string, lang: Lang): number {
  const d = shiftDistances(cipher, lang);
  return d.reduce((best, x, k) => (x < d[best]! ? k : best), 0);
}

/** Häufigster Geheimbuchstabe und daraus der Schlüssel, wenn er E wäre. */
export function guessFromE(cipher: string): { letter: string; key: number } | null {
  const top = letterList(cipher)[0];
  return top ? { letter: top.item, key: mod(letterIndex(top.item) - 4) } : null;
}

/* ------------------------------------------------------------------ */
/* Substitution                                                        */
/* ------------------------------------------------------------------ */

export const EMPTY_MAP = '-'.repeat(26);
export const SUB_RIDDLES = 99;

export interface SubRiddle {
  plain: string;
  /** Geheimtextalphabet: an Stelle i das Bild des Buchstabens Nr. i. */
  alphabet: string;
  cipher: string;
}

/** Substitutions-Rätsel Nr. n. */
export function subRiddle(n: number, lang: Lang): SubRiddle {
  const nn = Math.max(1, Math.min(SUB_RIDDLES, Math.round(Number.isFinite(n) ? n : 1)));
  const rand = seededRandom(nn * 41 + 17);
  rand();
  let alphabet = randomAlphabet(rand);
  // Kein Buchstabe soll in der Mehrzahl auf sich selbst fallen
  while ([...ALPHABET].filter((c, i) => alphabet[i] === c).length > 3) alphabet = randomAlphabet(rand);
  const plain = sample(lang, nn);
  return { plain, alphabet, cipher: substitute(plain, alphabet) };
}

/** Zuordnung aus dem Link: nur A–Z oder „-“, jeder Klarbuchstabe höchstens einmal. */
export function parseMap(s: string): string {
  const up = String(s).toUpperCase();
  const used = new Set<string>();
  let out = '';
  for (let i = 0; i < 26; i++) {
    const c = up[i] ?? '-';
    if (letterIndex(c) >= 0 && !used.has(c)) {
      used.add(c);
      out += c;
    } else out += '-';
  }
  return out;
}

/**
 * Geheimbuchstabe `c` bekommt den Klarbuchstaben `p` (oder '-' zum Löschen).
 * Hatte ein anderer Geheimbuchstabe `p`, bekommt er den bisherigen von `c`
 * (Tausch); so bleibt die Zuordnung eindeutig.
 */
export function assign(map: string, c: string, p: string): string {
  const i = letterIndex(c);
  if (i < 0 || (p !== '-' && letterIndex(p) < 0)) return map;
  const a = [...parseMap(map)];
  const j = p === '-' ? -1 : a.indexOf(p);
  if (j >= 0 && j !== i) a[j] = a[i]!;
  a[i] = p;
  return a.join('');
}

/** Klartext nach der Zuordnung; unbekannte Buchstaben als „·“. */
export function decode(cipher: string, map: string): string {
  const m = parseMap(map);
  return [...cipher]
    .map((c) => {
      const i = letterIndex(c);
      return i < 0 ? c : m[i] === '-' ? '·' : m[i]!;
    })
    .join('');
}

/** Richtige Zuordnung (Geheim → Klar) zum Geheimtextalphabet. */
export const solutionMap = (alphabet: string): string => invertAlphabet(alphabet);

/** Sind alle vorkommenden Geheimbuchstaben richtig zugeordnet? */
export function solved(cipher: string, map: string, alphabet: string): boolean {
  const truth = solutionMap(alphabet);
  const m = parseMap(map);
  const used = letterList(cipher);
  return used.length > 0 && used.every(({ item }) => m[letterIndex(item)] === truth[letterIndex(item)]);
}

/** Zahl der richtig zugeordneten vorkommenden Buchstaben. */
export function correctCount(cipher: string, map: string, alphabet: string): number {
  const truth = solutionMap(alphabet);
  const m = parseMap(map);
  return letterList(cipher).filter(({ item }) => m[letterIndex(item)] === truth[letterIndex(item)]).length;
}

/**
 * Tipp: Mit bekannter Lösung der häufigste noch falsche Geheimbuchstabe mit
 * seinem richtigen Partner. Ohne Lösung (eigener Geheimtext) nur eine Vermutung
 * nach Häufigkeit.
 */
export function tip(cipher: string, map: string, alphabet: string | null, lang: Lang): { c: string; p: string; sure: boolean } | null {
  const m = parseMap(map);
  if (alphabet) {
    const truth = solutionMap(alphabet);
    const open = letterList(cipher).find(({ item }) => m[letterIndex(item)] !== truth[letterIndex(item)]);
    return open ? { c: open.item, p: truth[letterIndex(open.item)]!, sure: true } : null;
  }
  const open = letterList(cipher).find(({ item }) => m[letterIndex(item)] === '-');
  const free = ranking(lang).find((p) => !m.includes(p));
  return open && free ? { c: open.item, p: free, sure: false } : null;
}

/** Erste Vermutung nur nach der Rangfolge der Häufigkeiten. */
export function rankMap(cipher: string, lang: Lang): string {
  const order = ranking(lang);
  let m = EMPTY_MAP;
  letterList(cipher).forEach(({ item }, k) => {
    m = assign(m, item, order[k]!);
  });
  return m;
}

export interface Hint {
  /** Gesehene Geheimzeichen. */
  cipher: string;
  n: number;
  kind: 'pair' | 'word3' | 'word1';
}

/** Hinweise: häufigste Paare und kurze Wörter des Geheimtexts. */
export function hints(cipher: string): Hint[] {
  const out: Hint[] = [];
  for (const w of wordList(cipher, 3).filter((x) => x.item.length === 3 && x.n >= 2).slice(0, 2)) out.push({ cipher: w.item, n: w.n, kind: 'word3' });
  for (const w of wordList(cipher, 1).filter((x) => x.n >= 1).slice(0, 1)) out.push({ cipher: w.item, n: w.n, kind: 'word1' });
  for (const p of pairList(cipher).slice(0, 2)) out.push({ cipher: p.item, n: p.n, kind: 'pair' });
  return out;
}

/* ------------------------------------------------------------------ */
/* Grenzen: kurze und ungewöhnliche Texte                              */
/* ------------------------------------------------------------------ */

export type Source = 'de' | 'en' | 'ohne' | 'zz';
export const SOURCES: readonly Source[] = ['de', 'en', 'ohne', 'zz'];

/** Buchstabenfolge, aus der Ausschnitte genommen werden. */
export function corpus(source: Source): string {
  const t = source === 'de' ? SAMPLE_TEXTS.de.join(' ') : source === 'en' ? SAMPLE_TEXTS.en.join(' ') : source === 'ohne' ? NO_E_TEXT : ODD_TEXT;
  return lettersOnly(prepareText(t).text);
}

export const LENGTHS = [10, 20, 40, 80, 160, 320, 640] as const;
export const TRIALS = 200;

/** Ein Ausschnitt mit `n` Buchstaben an einer Zufallsstelle (Startwert `seed`, Nr. `i`). */
export function excerpt(source: Source, n: number, seed: number, i = 0): string {
  const all = corpus(source);
  const len = Math.max(1, Math.min(all.length, Math.round(n)));
  const rand = seededRandom(seed * 1009 + i * 31 + len * 7 + SOURCES.indexOf(source));
  rand();
  const start = Math.floor(rand() * (all.length - len + 1));
  return all.slice(start, start + len);
}

/** Ist E allein der häufigste Buchstabe? Gleichstand zählt als Fehlschlag. */
export function eWins(t: string): boolean {
  const n = letterCounts(t);
  const e = n[4]!;
  return e > 0 && n.every((x, i) => i === 4 || x < e);
}

/** Anteil der Ausschnitte (in Prozent), in denen „häufigster Buchstabe = E“ stimmt. */
export function hitRate(source: Source, n: number, seed: number, trials = TRIALS): number {
  let ok = 0;
  for (let i = 0; i < trials; i++) if (eWins(excerpt(source, n, seed, i))) ok++;
  return (ok * 100) / trials;
}

/* ------------------------------------------------------------------ */
/* Gegenmittel: Homophone und Leerzeichen                              */
/* ------------------------------------------------------------------ */

export const CODES = 100;

/**
 * Wie viele der 100 Zahlen bekommt jeder Buchstabe? Nach der Häufigkeit
 * (größte Reste), jeder mindestens eine.
 */
export function codeShares(lang: Lang): number[] {
  const ref = reference(lang);
  const want = ref.map((p) => Math.max(1, Math.floor(p)));
  const rest = ref.map((p, i) => ({ i, r: p - Math.floor(p) })).sort((a, b) => b.r - a.r || a.i - b.i);
  let k = 0;
  let total = want.reduce((a, b) => a + b, 0);
  while (total < CODES) {
    want[rest[k++ % 26]!.i]!++;
    total++;
  }
  while (total > CODES) {
    // Zu viele Mindestzahlen: beim häufigsten Buchstaben abziehen
    const j = want.indexOf(Math.max(...want));
    want[j]!--;
    total--;
  }
  return want;
}

/** Zahlen 00 bis 99 je Buchstabe, gemischt mit festem Startwert. */
export function homophoneTable(lang: Lang, seed = 1): string[][] {
  const rand = seededRandom(seed * 13 + 5);
  rand();
  const pool = Array.from({ length: CODES }, (_, i) => String(i).padStart(2, '0'));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  let k = 0;
  return codeShares(lang).map((n) => pool.slice(k, (k += n)).sort());
}

/** Jeder Buchstabe nimmt reihum eine seiner Zahlen; Wörter bleiben durch „/“ getrennt. */
export function homophoneEncode(t: string, table: readonly string[][], spaces: boolean): string[] {
  const used = new Array<number>(26).fill(0);
  const out: string[] = [];
  words(t).forEach((w, k) => {
    if (k && spaces) out.push('/');
    for (const c of w) {
      const i = letterIndex(c);
      out.push(table[i]![used[i]!++ % table[i]!.length]!);
    }
  });
  return out;
}

export function homophoneDecode(codes: readonly string[], table: readonly string[][]): string {
  return codes.map((c) => (c === '/' ? ' ' : ALPHABET[table.findIndex((l) => l.includes(c))] ?? '?')).join('');
}

/** Anteile in Prozent je Geheimzeichen (ohne „/“). */
export function symbolShares(codes: readonly string[]): number[] {
  const n = new Array<number>(CODES).fill(0);
  let total = 0;
  for (const c of codes)
    if (c !== '/') {
      n[Number(c)]!++;
      total++;
    }
  return n.map((x) => (total ? (x * 100) / total : 0));
}

export type Counter = 'keins' | 'homo' | 'leer' | 'beides';

export const MONO_ALPHABET = subRiddle(1, 'de').alphabet;
