/**
 * Beispieltabellen und das Rechnen mit ihnen: Werte anzeigen und vergleichen,
 * Bedingungen prüfen, sortieren, Eindeutigkeit. Alle Inhalte sind erfunden.
 */
import type { Formatter } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import type { Lang } from './common';

export type DataType = 'number' | 'text' | 'bool';
export type Value = number | boolean | Txt;
export interface Column {
  name: Txt;
  type: DataType;
  /** Anteil an der Tabellenbreite. */
  w: number;
}
export interface Table {
  name: Txt;
  /** So heißt eine Karteikarte. */
  one: Txt;
  cols: readonly Column[];
  rows: readonly (readonly Value[])[];
}
const same = (s: string): Txt => txt(s, s);
const col = (de: string, en: string, type: DataType, w = 1): Column => ({ name: txt(de, en), type, w });

export const TABLES = {
  buecher: {
    name: txt('Bücher', 'Books'),
    one: txt('Buch', 'Book'),
    cols: [col('Nr', 'No', 'number', 0.95), col('Titel', 'Title', 'text', 1.9), col('Jahr', 'Year', 'number'), col('Seiten', 'Pages', 'number', 1.1), col('da', 'here', 'bool', 0.95)],
    rows: [
      [12, txt('Nachtzug', 'Night Train'), 2019, 212, true],
      [7, txt('Eisvogel', 'Kingfisher'), 2008, 96, false],
      [31, txt('Das rote Boot', 'The Red Boat'), 2021, 340, true],
      [4, txt('Sturmtage', 'Stormy Days'), 2008, 188, true],
      [25, txt('Kuchen für alle', 'Cake for All'), 2015, 64, false],
      [18, txt('Mondlicht', 'Moonlight'), 2021, 212, true],
      [9, txt('Rätselhaus', 'Puzzle House'), 1999, 152, false],
      [40, txt('Inselwinter', 'Island Winter'), 2015, 1020, true],
    ],
  },
  tiere: {
    name: txt('Tiere', 'Animals'),
    one: txt('Tier', 'Animal'),
    cols: [col('Nr', 'No', 'number', 0.95), col('Name', 'Name', 'text', 1.4), col('Art', 'Species', 'text', 1.8), col('Alter', 'Age', 'number'), col('kg', 'kg', 'number')],
    rows: [
      [1, same('Bella'), txt('Hund', 'dog'), 4, 22],
      [2, same('Momo'), txt('Katze', 'cat'), 2, 4],
      [3, txt('Flocke', 'Flake'), txt('Kaninchen', 'rabbit'), 1, 2],
      [4, same('Rex'), txt('Hund', 'dog'), 9, 31],
      [5, same('Luna'), txt('Katze', 'cat'), 11, 5],
      [6, txt('Krümel', 'Crumb'), txt('Hamster', 'hamster'), 1, 0.1],
      [7, same('Paula'), txt('Hund', 'dog'), 2, 9],
      [8, same('Tiger'), txt('Katze', 'cat'), 7, 6],
    ],
  },
  raeder: {
    name: txt('Leihräder', 'Rental bikes'),
    one: txt('Rad', 'Bike'),
    cols: [col('Nr', 'No', 'number', 0.95), col('Farbe', 'Colour', 'text', 1.6), col('Zoll', 'Inch', 'number'), col('Gänge', 'Gears', 'number', 1.1), col('Licht', 'Light', 'bool', 1.05)],
    rows: [
      [1, txt('rot', 'red'), 24, 7, true],
      [2, txt('blau', 'blue'), 26, 21, true],
      [3, txt('grün', 'green'), 20, 3, false],
      [4, txt('rot', 'red'), 26, 21, false],
      [5, txt('gelb', 'yellow'), 24, 7, true],
      [6, txt('blau', 'blue'), 28, 24, true],
      [7, txt('schwarz', 'black'), 28, 10, false],
      [8, txt('rot', 'red'), 20, 1, false],
    ],
  },
} as const satisfies Record<string, Table>;
export type TableId = keyof typeof TABLES;
export const TABLE_IDS = Object.keys(TABLES) as TableId[];
export const tableId = (s: string): TableId => TABLE_IDS.find((t) => t === s) ?? 'buecher';

/** Schülerliste der Ansicht „Schlüssel“; die letzten beiden kommen später dazu. */
export const PEOPLE: Table = {
  name: txt('Personen', 'People'),
  one: txt('Person', 'Person'),
  cols: [col('Nr', 'No', 'number', 0.95), col('Vorname', 'First', 'text', 1.35), col('Name', 'Last', 'text', 1.15), col('Klasse', 'Class', 'text', 1.05), col('geboren', 'Birthday', 'text', 1.35)],
  rows: [
    [101, same('Mia'), same('Koch'), same('7a'), txt('12.03.', '12 Mar')],
    [102, same('Ben'), same('Koch'), same('7a'), txt('05.06.', '5 Jun')],
    [103, same('Mia'), same('Yilmaz'), same('7b'), txt('12.03.', '12 Mar')],
    [104, same('Lea'), same('Roth'), same('7b'), txt('30.01.', '30 Jan')],
    [105, same('Can'), same('Yilmaz'), same('8a'), txt('17.09.', '17 Sep')],
    [106, same('Mia'), same('Koch'), same('8a'), txt('21.11.', '21 Nov')],
    [107, same('Mia'), same('Koch'), same('7a'), txt('21.11.', '21 Nov')],
    [108, same('Ben'), same('Roth'), same('7b'), txt('30.01.', '30 Jan')],
  ],
};
export const PEOPLE_START = 6;

/* ---------------- Werte ---------------- */
export const isTxt = (x: Value): x is Txt => typeof x === 'object';
/** So steht ein Wert im Feld; Jahreszahlen bekommen keinen Tausenderpunkt. */
export function show(x: Value, lang: Lang, fmt: Formatter): string {
  if (typeof x === 'boolean') return lang === 'de' ? (x ? 'ja' : 'nein') : x ? 'yes' : 'no';
  if (isTxt(x)) return x[lang];
  return x >= 1000 ? String(x) : fmt.num(x, 1);
}
/** Vergleicht zwei Werte gleicher Art: negativ, 0 oder positiv. */
export function compare(a: Value, b: Value, lang: Lang): number {
  if (isTxt(a) && isTxt(b)) return compareText(a[lang], b[lang], lang);
  return Number(a) - Number(b);
}
export const compareText = (a: string, b: string, lang: Lang): number => a.localeCompare(b, lang, { sensitivity: 'accent' });
/** Zeichen für Zeichen, so wie ein Computer Zahlen vergleicht, die als Text gespeichert sind. */
export const compareAsText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/* ---------------- Bedingungen ---------------- */
export const OPS = ['eq', 'ne', 'lt', 'gt', 'has'] as const;
export type Op = (typeof OPS)[number];
export interface Condition {
  /** Nummer der Spalte ab 0. */
  col: number;
  op: Op;
  /** Eingabe, wie sie getippt wurde. */
  input: string;
}
/** Liest die Eingabe passend zum Datentyp; `null`: passt nicht. */
export function readInput(input: string, type: DataType): number | boolean | string | null {
  const s = input.trim().replace(/^−/, '-');
  if (type === 'text') return s;
  if (type === 'bool') return /^(ja|yes|j|y|1)$/i.test(s) ? true : /^(nein|no|n|0)$/i.test(s) ? false : null;
  // Volle Dreiergruppen sind Tausender: „1.020“ Seiten; so genaue Kommazahlen gibt es in den Tabellen nicht
  if (/^-?[1-9]\d{0,2}([.,\s])\d{3}(\1\d{3})*$/.test(s)) return Number(s.replace(/[.,\s]/g, ''));
  return /^-?\d+([.,]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : null;
}
export type Problem = 'number' | 'bool' | 'empty';
export function problemOf(t: Table, c: Condition): Problem | null {
  if (!c.input.trim()) return 'empty';
  if (c.op === 'has') return null;
  const type = t.cols[c.col]!.type;
  return readInput(c.input, type) === null ? (type === 'bool' ? 'bool' : 'number') : null;
}
/** Gilt die Bedingung für diesen Wert? */
export function holds(x: Value, c: Condition, type: DataType, lang: Lang, fmt: Formatter): boolean {
  const input = c.input.trim();
  if (c.op === 'has') return show(x, lang, fmt).toLowerCase().includes(input.toLowerCase());
  const want = readInput(input, type);
  if (want === null) return false;
  const d = isTxt(x) ? compareText(x[lang], String(want), lang) : Number(x) - Number(want);
  return { eq: d === 0, ne: d !== 0, lt: d < 0, gt: d > 0 }[c.op];
}

/* ---------------- Sortieren ---------------- */
export interface SortKey {
  col: number;
  down: boolean;
}
/** Neue Reihenfolge der Zeilennummern (ab 0); gleiche Werte behalten ihre Reihenfolge. */
export function sortRows(t: Table, keys: readonly SortKey[], lang: Lang, asText = false): number[] {
  const order = t.rows.map((_, i) => i);
  return order.sort((a, b) => {
    for (const k of keys) {
      const [x, y] = [t.rows[a]![k.col]!, t.rows[b]![k.col]!];
      const d = asText && typeof x === 'number' ? compareAsText(String(x), String(y)) : compare(x, y, lang);
      if (d !== 0) return k.down ? -d : d;
    }
    return a - b;
  });
}

/* ---------------- Eindeutigkeit ---------------- */
/** Gruppen von Zeilen (ab 0), die in allen gewählten Spalten übereinstimmen. */
export function twins(rows: Table['rows'], cols: readonly number[]): number[][] {
  const groups = new Map<string, number[]>();
  rows.forEach((r, i) => {
    const key = cols.map((c) => (isTxt(r[c]!) ? (r[c] as Txt).de : String(r[c]))).join('¦');
    groups.set(key, [...(groups.get(key) ?? []), i]);
  });
  return [...groups.values()].filter((g) => g.length > 1);
}
/** Spaltenliste „23“ aus dem Link: gültige Nummern ab 1, ohne Doppelte, sortiert. */
export const readCols = (code: string, n: number): number[] => [...new Set([...code].map((c) => Number(c) - 1).filter((c) => Number.isInteger(c) && c >= 0 && c < n))].sort((a, b) => a - b);
/** Spalte (ab 0) an- oder abwählen. */
export const toggleCol = (code: string, c: number, n: number): string => {
  const list = readCols(code, n);
  return (list.includes(c) ? list.filter((x) => x !== c) : [...list, c].sort((a, b) => a - b)).map((x) => x + 1).join('');
};
