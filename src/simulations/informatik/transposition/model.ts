/**
 * Rechenlogik der Transposition (Skytale, Zeilen und Spalten, Gartenzaun).
 *
 * Jedes Verfahren ist eine reine Umordnung: `order[j]` ist die Stelle im
 * Klartext, deren Zeichen an Stelle j des Geheimtexts steht. Dazu kommt für die
 * Anzeige je Klartextstelle ihr Platz in einer Tabelle (Zeile, Spalte).
 */
import { seededRandom } from '../../../sim-core';
import { factorial, prepareText, type Replacement } from '../../../sim-core/info';

export type Lang = 'de' | 'en';
export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

/** Längster Text (nach dem Vorbereiten) und größte Zahlen der Regler. */
export const MAX_TEXT = 36;
export const STICK_MIN = 2;
export const STICK_MAX = 9;
export const CRACK_MAX = 12;
export const RAIL_MIN = 2;
export const RAIL_MAX = 6;
export const COL_MIN = 2;
export const COL_MAX = 10;
/** Höchstens so viele Spalten lassen sich beim Knacken durchprobieren. */
export const CRACK_COLS = 7;
/** Füllzeichen für eine unvollständige letzte Zeile. */
export const FILLER = 'X';

export const SAMPLE: Txt = txt('Treffen wir uns am alten Tor', 'Meet me at the old stone bridge');
export const DEFAULT_WORD: Txt = txt('ZAUBER', 'PLANET');

export interface Message {
  /** Nur A bis Z und Ziffern. */
  text: string;
  replaced: Replacement[];
  /** Zeichen weggefallen (Leer- und Satzzeichen). */
  dropped: boolean;
  /** Zu lang, hinten abgeschnitten. */
  cut: boolean;
}

/** Text vorbereiten: ersetzen, alles außer Buchstaben und Ziffern entfernen, kürzen. */
export function message(input: string, lang: Lang, fallback: Txt = SAMPLE): Message {
  let src = input.trim() ? input : fallback[lang];
  let prepared = prepareText(src);
  let kept = prepared.text.replace(/[^A-Z0-9]/g, '');
  if (!kept) {
    src = fallback[lang];
    prepared = prepareText(src);
    kept = prepared.text.replace(/[^A-Z0-9]/g, '');
  }
  return {
    text: kept.slice(0, MAX_TEXT),
    replaced: prepared.replaced,
    dropped: kept.length < prepared.text.length,
    cut: kept.length > MAX_TEXT,
  };
}

/** Ganze Zahl im Bereich; unsinnige Werte (auch aus Links) fallen auf `fallback`. */
export function clampInt(value: unknown, lo: number, hi: number, fallback: number): number {
  const x = Number(value);
  if (!Number.isFinite(x)) return fallback;
  return Math.max(lo, Math.min(hi, Math.round(x)));
}

/* ------------------------------------------------------------------ */
/* Umordnungen                                                         */
/* ------------------------------------------------------------------ */

export interface Cell {
  row: number;
  col: number;
}
export interface Arrangement {
  rows: number;
  cols: number;
  /** Platz jeder Klartextstelle in der Tabelle. */
  cells: Cell[];
  /** Klartextstellen in der Reihenfolge des Geheimtexts. */
  order: number[];
}

export function encrypt(plain: string, a: Arrangement): string {
  return a.order.map((i) => plain[i]!).join('');
}

export function decrypt(cipher: string, a: Arrangement): string {
  const out: string[] = new Array(cipher.length).fill('');
  a.order.forEach((i, j) => {
    out[i] = cipher[j]!;
  });
  return out.join('');
}

/**
 * Skytale: u Buchstaben je Umfang, also u Zeilen längs des Stabs. Geschrieben
 * wird zeilenweise, das Band liest Windung für Windung (spaltenweise). Geht die
 * Länge nicht auf, sind die oberen Zeilen um ein Zeichen länger: Das Band endet
 * in der letzten Windung.
 */
export function skytale(n: number, u: number): Arrangement {
  const rows = Math.max(1, Math.round(u));
  const cols = Math.max(1, Math.ceil(n / rows));
  const rest = n % rows;
  const length = (r: number): number => (rest === 0 || r < rest ? cols : cols - 1);
  const cells: Cell[] = [];
  const index: number[][] = [];
  for (let r = 0; r < rows; r++) {
    index.push([]);
    for (let c = 0; c < length(r); c++) {
      index[r]!.push(cells.length);
      cells.push({ row: r, col: c });
    }
  }
  const order: number[] = [];
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if (index[r]![c] !== undefined) order.push(index[r]![c]!);
  return { rows, cols, cells, order };
}

/**
 * Zeilen und Spalten: zeilenweise in `colOrder.length` Spalten schreiben, die
 * Spalten in der Reihenfolge `colOrder` lesen.
 */
export function columnar(n: number, colOrder: readonly number[]): Arrangement {
  const w = colOrder.length;
  const cells = Array.from({ length: n }, (_, i) => ({ row: Math.floor(i / w), col: i % w }));
  const order: number[] = [];
  for (const c of colOrder) for (let i = c; i < n; i += w) order.push(i);
  return { rows: Math.max(1, Math.ceil(n / w)), cols: w, cells, order };
}

/** Zeile im Zickzack mit r Zeilen. */
export function railRow(i: number, rails: number): number {
  if (rails < 2) return 0;
  const p = 2 * rails - 2;
  const m = i % p;
  return m < rails ? m : p - m;
}

/** Gartenzaun (Rail Fence). */
export function railFence(n: number, rails: number): Arrangement {
  const r = Math.max(2, Math.round(rails));
  const cells = Array.from({ length: n }, (_, i) => ({ row: railRow(i, r), col: i }));
  const order: number[] = [];
  for (let row = 0; row < r; row++) for (let i = 0; i < n; i++) if (cells[i]!.row === row) order.push(i);
  return { rows: r, cols: Math.max(1, n), cells, order };
}

/* ------------------------------------------------------------------ */
/* Schlüsselwort                                                       */
/* ------------------------------------------------------------------ */

/** Schlüsselwort: 2 bis 10 Buchstaben, sonst das Beispielwort. */
export function keyword(input: string, lang: Lang): string {
  const w = prepareText(input).text.replace(/[^A-Z]/g, '').slice(0, COL_MAX);
  return w.length >= COL_MIN ? w : DEFAULT_WORD[lang];
}

/** Reihenfolge der Spalten: alphabetisch, bei gleichen Buchstaben von links. */
export function columnOrder(word: string): number[] {
  return [...word].map((c, i) => [c, i] as const).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])).map((x) => x[1]);
}

/** Lesenummer je Spalte (1 = zuerst). */
export function columnNumbers(word: string): number[] {
  const order = columnOrder(word);
  const out: number[] = new Array(order.length).fill(0);
  order.forEach((c, k) => {
    out[c] = k + 1;
  });
  return out;
}

export function pad(text: string, width: number): string {
  const rest = text.length % width;
  return rest === 0 ? text : text + FILLER.repeat(width - rest);
}

/**
 * Was ein Empfänger liest, der fälschlich annimmt, alle Spalten seien gleich
 * lang (aufgefüllt): Er schneidet der Reihe nach gleich lange Stücke ab.
 */
export function decryptAssumingFull(cipher: string, colOrder: readonly number[]): string {
  const w = colOrder.length;
  const h = Math.ceil(cipher.length / w);
  const grid: string[] = new Array(w * h).fill('');
  let pos = 0;
  for (const c of colOrder) {
    for (let r = 0; r < h && pos < cipher.length; r++) grid[r * w + c] = cipher[pos++]!;
  }
  return grid.join('');
}

/* ------------------------------------------------------------------ */
/* Schlüsselraum und Reihenfolgen                                      */
/* ------------------------------------------------------------------ */

/** Brauchbare Stabdicken: ab 2 und kleiner als die Länge. */
export const skytaleKeys = (n: number): number => Math.max(0, n - 2);
/** Spaltenreihenfolgen bei n Spalten: n! */
export const columnKeys = (n: number): number => Number(factorial(n));
/** Stabdicken bzw. Zaunhöhen, die beim Knacken gezeigt werden. */
export function crackKeys(n: number, max = CRACK_MAX): number[] {
  const top = Math.min(max, Math.max(2, n - 1));
  return Array.from({ length: top - 1 }, (_, i) => i + 2);
}

/** `po` aus dem Link lesen; ungültig: 0, 1, 2, …. */
export function permutation(po: string, n: number): number[] {
  const p = [...String(po)].map(Number);
  if (p.length === n && p.every((x) => Number.isInteger(x) && x >= 0 && x < n) && new Set(p).size === n) return p;
  return Array.from({ length: n }, (_, i) => i);
}

/** Nächste Reihenfolge in lexikografischer Ordnung (nach der letzten die erste). */
export function nextPermutation(p: readonly number[]): number[] {
  const a = [...p];
  let i = a.length - 2;
  while (i >= 0 && a[i]! >= a[i + 1]!) i--;
  if (i < 0) return a.sort((x, y) => x - y);
  let j = a.length - 1;
  while (a[j]! <= a[i]!) j--;
  [a[i], a[j]] = [a[j]!, a[i]!];
  return [...a.slice(0, i + 1), ...a.slice(i + 1).reverse()];
}

/** Nummer einer Reihenfolge (0 bis n! − 1). */
export function rankPermutation(p: readonly number[]): number {
  let rank = 0;
  for (let i = 0; i < p.length; i++) {
    const smaller = p.slice(i + 1).filter((x) => x < p[i]!).length;
    rank += smaller * Number(factorial(p.length - 1 - i));
  }
  return rank;
}

/** Die Spalten tauschen ihre Plätze: die Reihenfolge `order` wird mitgetauscht. */
export function swapColumns(order: readonly number[], a: number, b: number): number[] {
  return order.map((c) => (c === a ? b : c === b ? a : c));
}

/* ------------------------------------------------------------------ */
/* Zweimal verschlüsseln und Häufigkeiten                              */
/* ------------------------------------------------------------------ */

export function twice(plain: string, u: number, v: number): { first: string; second: string; back: boolean } {
  const first = encrypt(plain, skytale(plain.length, u));
  const second = encrypt(first, skytale(first.length, v));
  return { first, second, back: second === plain };
}

/** Anzahl je Buchstabe A bis Z. */
export function counts(text: string): number[] {
  const out = new Array<number>(26).fill(0);
  for (const c of text) {
    const i = c.charCodeAt(0) - 65;
    if (i >= 0 && i < 26) out[i]!++;
  }
  return out;
}

export const sameCounts = (a: string, b: string): boolean => counts(a).join() === counts(b).join();

/* ------------------------------------------------------------------ */
/* Rätsel zum Knacken                                                  */
/* ------------------------------------------------------------------ */

export type Method = 'skytale' | 'zaun' | 'spalten';

/** Selbst geschriebene Sätze (höchstens 30 Buchstaben). */
export const RIDDLE_TEXTS: Record<Lang, readonly string[]> = {
  de: [
    'Heute Abend kommt der Besuch',
    'Der Schatz liegt unter der Treppe',
    'Morgen gibt es Kuchen im Garten',
    'Wir treffen uns an der Bruecke',
    'Die Katze schlaeft auf dem Dach',
    'Bring bitte das blaue Heft mit',
    'Nach dem Regen kommt die Sonne',
    'Der Zug nach Norden ist zu spaet',
    'Alle Freunde sind eingeladen',
    'Unter dem Baum steht eine Bank',
    'Am Sonntag fahren wir ans Meer',
    'Das Fenster im Flur ist offen',
  ],
  en: [
    'The treasure is under the stairs',
    'We meet at the old bridge today',
    'The cat is sleeping on the roof',
    'Bring the blue notebook with you',
    'After the rain the sun comes out',
    'The train to the north is late',
    'All friends are invited tonight',
    'There is a bench under the tree',
    'On Sunday we drive to the sea',
    'The window in the hall is open',
    'Tomorrow we bake a big cake',
    'Guests arrive late this evening',
  ],
};
export const RIDDLES = 99;

export interface Riddle {
  plain: string;
  cipher: string;
  /** Stabdicke, Zaunhöhe oder Zahl der Spalten. */
  key: number;
  /** Nur bei Spalten: die richtige Reihenfolge. */
  order: number[];
}

/** Rätsel Nr. 1 bis 99 (reproduzierbar). Spalten: mit X aufgefüllt. */
export function riddle(nr: number, method: Method, lang: Lang, columns = 5): Riddle {
  const n = clampInt(nr, 1, RIDDLES, 1);
  const list = RIDDLE_TEXTS[lang];
  const rand = seededRandom(n * 191 + (method === 'skytale' ? 7 : method === 'zaun' ? 11 : 13));
  rand();
  const plain = message(list[(n - 1) % list.length]!, lang).text;
  if (method === 'spalten') {
    const w = clampInt(columns, COL_MIN, CRACK_COLS, 5);
    let order = Array.from({ length: w }, (_, i) => i);
    for (let i = w - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    if (order.every((c, i) => c === i)) order = [...order.slice(1), order[0]!];
    const full = pad(plain, w);
    return { plain: full, cipher: encrypt(full, columnar(full.length, order)), key: w, order };
  }
  const top = method === 'skytale' ? 8 : 5;
  const key = 2 + ((n + Math.floor(rand() * 3)) % (top - 1));
  const a = method === 'skytale' ? skytale(plain.length, key) : railFence(plain.length, key);
  return { plain, cipher: encrypt(plain, a), key, order: [] };
}
