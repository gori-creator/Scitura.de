/**
 * Rechenlogik: n-Gramm-Modell (Kontext 1 bis 3 Wörter), Auswahlstrategien,
 * Erzeugen mit Startwert, Rückfall bei unbekanntem Kontext, Satz-
 * Wahrscheinlichkeiten. Keine Zeichnung.
 */
import { seededRandom } from '../../../sim-core';
import { BIAS_WORD, CORPUS_IDS, HABITAT, STARTS, TEXTS, type CorpusId, type Lang, type TextId } from './corpora';

/** Zeichen für Satzanfang und Satzende (keine Wörter). */
export const START = '^';
export const END = '$';
export const MAX_ORDER = 3;
/** Höchstlänge eines erzeugten Satzes in Wörtern. */
export const MAX_WORDS = 18;

export const STRATEGIES = ['max', 'zufall', 'temp', 'top'] as const;
export type Strategy = (typeof STRATEGIES)[number];

export interface Cand {
  word: string;
  count: number;
}

export interface Model {
  order: number;
  sentences: string[][];
  /** Je Kontextlänge 0 bis order: Kontext (mit Leerzeichen verbunden) → Folgewörter. */
  tables: Map<string, Cand[]>[];
}

export const tokens = (sentence: string): string[] => sentence.split(/\s+/).filter(Boolean);

/** Zählt für jeden Kontext die Folgewörter; Reihenfolge: Anzahl, dann erstes Vorkommen. */
export function train(sentences: readonly string[], order: number): Model {
  const list = sentences.map(tokens);
  const n = Math.min(MAX_ORDER, Math.max(1, Math.round(order)));
  const tables: Map<string, Cand[]>[] = [];
  for (let o = 0; o <= n; o++) {
    const table = new Map<string, Cand[]>();
    for (const words of list) {
      const seq = [...Array<string>(Math.max(o, 1)).fill(START), ...words, END];
      for (let i = Math.max(o, 1); i < seq.length; i++) {
        const key = seq.slice(i - o, i).join(' ');
        const word = seq[i]!;
        let cands = table.get(key);
        if (!cands) table.set(key, (cands = []));
        const found = cands.find((c) => c.word === word);
        if (found) found.count++;
        else cands.push({ word, count: 1 });
      }
    }
    // Stabiles Sortieren: bei gleicher Anzahl bleibt die Reihenfolge des ersten Vorkommens.
    for (const cands of table.values()) cands.sort((a, b) => b.count - a.count);
    tables.push(table);
  }
  return { order: n, sentences: list, tables };
}

const cache = new Map<string, Model>();
/** Modell eines Textkörpers (zwischengespeichert). */
export function modelOf(lang: Lang, id: TextId, order: number): Model {
  const key = `${lang}|${id}|${order}`;
  let m = cache.get(key);
  if (!m) cache.set(key, (m = train(TEXTS[lang][id], order)));
  return m;
}

export const total = (cands: readonly Cand[]): number => cands.reduce((s, c) => s + c.count, 0);
export const probs = (cands: readonly Cand[]): number[] => {
  const t = total(cands);
  return cands.map((c) => c.count / t);
};

/** Temperatur: p'ᵢ = pᵢ^(1/T) / Σ pⱼ^(1/T). Stabil auch bei kleinem T. */
export function temperature(ps: readonly number[], t: number): number[] {
  const temp = Math.max(0.05, t);
  const top = Math.max(...ps);
  const raw = ps.map((p) => (p <= 0 ? 0 : Math.pow(p / top, 1 / temp)));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((r) => r / sum);
}

/** Nur die ersten k behalten und neu auf 1 rechnen (die Liste ist schon sortiert). */
export function topK(ps: readonly number[], k: number): number[] {
  const n = Math.max(1, Math.round(k));
  const sum = ps.slice(0, n).reduce((a, b) => a + b, 0);
  return ps.map((p, i) => (i < n ? p / sum : 0));
}

export interface Choice {
  strategy: Strategy;
  temp: number;
  k: number;
}

/** Wahrscheinlichkeiten nach der Strategie. */
export function adjust(cands: readonly Cand[], c: Choice): number[] {
  const ps = probs(cands);
  if (c.strategy === 'max') return ps.map((_, i) => (i === 0 ? 1 : 0));
  if (c.strategy === 'temp') return temperature(ps, c.temp);
  if (c.strategy === 'top') return topK(ps, c.k);
  return ps;
}

/** Index nach der Zufallszahl r (0 ≤ r < 1): erste Summe, die größer als r ist. */
export function pickIndex(ps: readonly number[], r: number): number {
  let sum = 0;
  let last = 0;
  for (let i = 0; i < ps.length; i++) {
    if (ps[i]! <= 0) continue;
    last = i;
    sum += ps[i]!;
    if (r < sum) return i;
  }
  return last;
}

export interface Lookup {
  /** Benutzte Kontextlänge (0 = alle Wörter ohne Kontext). */
  order: number;
  context: string[];
  cands: Cand[];
  /** Kontexte, die nicht im Text vorkamen (vom längsten an). */
  missed: string[][];
}

/** Folgewörter nach dem bisherigen Satzanfang; unbekannt → kürzerer Kontext. */
export function lookup(m: Model, history: readonly string[]): Lookup {
  const seq = [...Array<string>(MAX_ORDER).fill(START), ...history];
  const missed: string[][] = [];
  for (let o = m.order; o >= 0; o--) {
    const context = o === 0 ? [] : seq.slice(seq.length - o);
    const cands = m.tables[o]!.get(context.join(' '));
    if (cands) return { order: o, context, cands, missed };
    missed.push(context);
  }
  return { order: 0, context: [], cands: [{ word: END, count: 1 }], missed };
}

export interface Step extends Lookup {
  /** Wahrscheinlichkeiten nach der Strategie. */
  ps: number[];
  /** Zufallszahl dieses Schritts. */
  r: number;
  pick: number;
  word: string;
}

export interface Run {
  /** Wörter des Satzes (ohne Zeichen), mit dem Satzanfang. */
  words: string[];
  steps: Step[];
  /** `false`: an der Höchstlänge abgebrochen. */
  done: boolean;
}

/** Zufallszahlen eines Startwerts (der erste Wert wird verworfen). */
export function randomFor(seed: number): () => number {
  const rand = seededRandom(Math.round(seed) * 7919 + 131);
  rand();
  return rand;
}

/** Erzeugt einen Satz Wort für Wort, bis zum Satzende oder zur Höchstlänge. */
export function generate(m: Model, c: Choice, seed: number, start: readonly string[] = []): Run {
  const rand = randomFor(seed);
  const words = start.slice(0, MAX_WORDS);
  const steps: Step[] = [];
  while (words.length <= MAX_WORDS) {
    const look = lookup(m, words);
    const ps = adjust(look.cands, c);
    const r = rand();
    const pick = pickIndex(ps, r);
    const word = look.cands[pick]!.word;
    steps.push({ ...look, ps, r, pick, word });
    if (word === END) return { words, steps, done: true };
    if (words.length === MAX_WORDS) break;
    words.push(word);
  }
  return { words, steps, done: false };
}

export const sentence = (words: readonly string[]): string => words.join(' ');

/** Kommt genau dieser Satz im Textkörper vor? */
export const isCopy = (m: Model, words: readonly string[]): boolean => m.sentences.some((s) => sentence(s) === sentence(words));

/** Wahrscheinlichkeit, mit gewichtetem Zufall genau diesen Satz zu erzeugen. */
export function sentenceProb(m: Model, words: readonly string[]): number {
  let p = 1;
  const all = [...words, END];
  for (let i = 0; i < all.length; i++) {
    const { cands } = lookup(m, all.slice(0, i));
    const hit = cands.find((c) => c.word === all[i]);
    if (!hit) return 0;
    p *= hit.count / total(cands);
  }
  return p;
}

/** Anteil (0 … 1) der erzeugten Sätze, die wörtlich im Text stehen. */
export function copyShare(m: Model): number {
  const unique = new Set(m.sentences.map(sentence));
  let p = 0;
  for (const s of unique) p += sentenceProb(m, tokens(s));
  return Math.min(1, p);
}

export interface Possible {
  words: string[];
  p: number;
}

/** Alle erzeugbaren Sätze mit ihrer Wahrscheinlichkeit (nur für Texte ohne Kreise). */
export function possibleSentences(m: Model, maxWords = MAX_WORDS): Possible[] {
  const out: Possible[] = [];
  const walk = (words: string[], p: number): void => {
    const { cands } = lookup(m, words);
    const t = total(cands);
    for (const c of cands) {
      if (c.word === END) out.push({ words, p: (p * c.count) / t });
      else if (words.length < maxWords) walk([...words, c.word], (p * c.count) / t);
    }
  };
  walk([], 1);
  return out;
}

/** Ist ein Tiersatz wahr? `null`, wenn er nicht zur Tierwelt passt. */
export function isTrue(lang: Lang, words: readonly string[]): boolean | null {
  const animal = lang === 'de' ? words[1] : words[0];
  const place = words[words.length - 1];
  const home = animal === undefined ? undefined : HABITAT[lang][animal];
  if (home === undefined || place === undefined) return null;
  return home === place;
}

/** Anteil (0 … 1) falscher Sätze unter allen erzeugbaren. */
export function falseShare(lang: Lang, m: Model): number {
  return possibleSentences(m).reduce((s, x) => s + (isTrue(lang, x.words) === false ? x.p : 0), 0);
}

/** Anteil (0 … 1) der Sätze, die das gesuchte Wort enthalten. */
export function biasShare(lang: Lang, m: Model): number {
  return possibleSentences(m).reduce((s, x) => s + (x.words.includes(BIAS_WORD[lang]) ? x.p : 0), 0);
}

/* ------------------------------------------------------------------ */
/* Kontexte zum Ansehen                                                */
/* ------------------------------------------------------------------ */

export interface ContextInfo {
  context: string[];
  total: number;
  kinds: number;
}

/** Alle Kontexte genau dieser Länge, häufigste zuerst (dann erstes Vorkommen). */
export function contexts(m: Model): ContextInfo[] {
  const list = [...m.tables[m.order]!].map(([key, cands]) => ({ context: key ? key.split(' ') : [], total: total(cands), kinds: cands.length }));
  return list.sort((a, b) => b.total - a.total);
}

export interface Hit {
  sentence: number;
  /** Stelle des Folgeworts im Satz (Länge des Satzes = Satzende). */
  at: number;
}

/** Fundstellen eines Kontexts in der Reihenfolge des Textes. */
export function findHits(m: Model, context: readonly string[]): Hit[] {
  const hits: Hit[] = [];
  const o = context.length;
  m.sentences.forEach((words, sentenceIndex) => {
    const seq = [...Array<string>(Math.max(o, 1)).fill(START), ...words, END];
    const lead = Math.max(o, 1);
    for (let i = lead; i < seq.length; i++) if (seq.slice(i - o, i).join(' ') === context.join(' ')) hits.push({ sentence: sentenceIndex, at: i - lead });
  });
  return hits;
}

/** Anzahlen nach den ersten `seen` Fundstellen, in der Reihenfolge der Tabelle. */
export function countsAfter(m: Model, context: readonly string[], hits: readonly Hit[], seen: number): number[] {
  const cands = m.tables[context.length]!.get(context.join(' ')) ?? [];
  return cands.map((c) => hits.slice(0, seen).filter((h) => (m.sentences[h.sentence]![h.at] ?? END) === c.word).length);
}

/* ------------------------------------------------------------------ */
/* Werte aus Links                                                     */
/* ------------------------------------------------------------------ */

export function readInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}
export function readNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}
export const readCorpus = (v: unknown): CorpusId => CORPUS_IDS.find((c) => c === v) ?? 'wetter';
export const readStrategy = (v: unknown): Strategy => STRATEGIES.find((s) => s === v) ?? 'zufall';

/** Freier Satzanfang aus dem Textfeld, sonst der Vorschlag. Höchstens 6 Wörter. */
export function startWords(lang: Lang, corpus: CorpusId, suggestion: unknown, free: unknown): string[] {
  const list = STARTS[corpus][lang];
  const own = String(free ?? '').replace(/[.!?,;:]+/g, ' ').trim().slice(0, 60);
  return tokens(own || list[readInt(suggestion, 1, list.length, 1) - 1]!).slice(0, 6);
}

/** Auf ganze Prozent runden. */
export const percent = (p: number): number => Math.round(p * 100);
export function percentText(p: number, lang: Lang, digits = 0): string {
  const v = p * 100;
  const s = v > 0 && v < 1 && digits === 0 ? v.toFixed(1) : v.toFixed(digits);
  return `${lang === 'de' ? `${s.replace('.', ',')} ` : s}%`;
}
