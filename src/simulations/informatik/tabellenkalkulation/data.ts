/** Beispieltabellen (alle Daten erfunden), Änderungen daran und die Ausgabe von Werten. */
import type { Formatter } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { calculate, errorText, failed, formulaText, isFormula, parse, type Content, type Lang, type Sheet, type Style, type Value } from './formula';

/** Zahl, Text oder Formel; Formeln stehen in der Schreibweise für Adressen (englische Namen, Semikolon, Punkt). */
export type Source = number | string | Txt;
export type Format = 'eur' | 'plain';
export interface Table {
  cols: number;
  rows: number;
  cells: Readonly<Record<string, Source>>;
  /** Spalten mit Geldbeträgen. */
  money?: string;
}

/** Zeilenweise eingeben: Jede Zeile beginnt bei Spalte A, `null` lässt die Zelle leer. */
function table(rows: readonly (readonly (Source | null)[])[], money = ''): Table {
  const cells: Record<string, Source> = {};
  rows.forEach((row, r) =>
    row.forEach((s, c) => {
      if (s !== null) cells[`${String.fromCharCode(65 + c)}${r + 1}`] = s;
    }),
  );
  return { cols: Math.max(...rows.map((r) => r.length)), rows: rows.length, cells, money };
}

export const TABLES = {
  kiosk: table(
    [
      [txt('Ware', 'Item'), txt('Preis', 'Price'), txt('Anzahl', 'Number'), txt('Betrag', 'Amount')],
      [txt('Brezel', 'Pretzel'), 1.5, 4, '=B2*C2'],
      [txt('Apfel', 'Apple'), 0.8, 10, '=B3*C3'],
      [txt('Saft', 'Juice'), 2, 3, '=B4*C4'],
      [txt('Keks', 'Cookie'), 0.5, 12, '=B5*C5'],
      [txt('Summe', 'Total'), null, '=SUM(C2:C5)', '=SUM(D2:D5)'],
    ],
    'BD',
  ),
  sport: table([
    [txt('Name', 'Name'), txt('1. Sprung', 'Jump 1'), txt('2. Sprung', 'Jump 2'), txt('3. Sprung', 'Jump 3'), txt('Bester', 'Best'), txt('Mittel', 'Mean')],
    ['Mira', 3.2, 3.5, 3.05, '=MAX(B2:D2)', '=AVERAGE(B2:D2)'],
    ['Jonas', 2.9, 3.1, 3.3, '=MAX(B3:D3)', '=AVERAGE(B3:D3)'],
    ['Lea', 3.6, null, 3.4, '=MAX(B4:D4)', '=AVERAGE(B4:D4)'],
    ['Can', 3, 3.25, 2.75, '=MAX(B5:D5)', '=AVERAGE(B5:D5)'],
  ]),
  wetter: table([
    [txt('Tag', 'Day'), '°C', null, txt('Mittel', 'Mean'), '=AVERAGE(B2:B6)'],
    [txt('Mo', 'Mon'), 14, null, txt('Höchster', 'Highest'), '=MAX(B2:B6)'],
    [txt('Di', 'Tue'), 17, null, txt('Kleinster', 'Lowest'), '=MIN(B2:B6)'],
    [txt('Mi', 'Wed'), 21, null, txt('Anzahl', 'Count'), '=COUNT(B2:B6)'],
    [txt('Do', 'Thu'), 19, null, txt('Spanne', 'Range'), '=E2-E3'],
    [txt('Fr', 'Fri'), 12],
  ]),
} satisfies Record<string, Table>;
export type TableId = keyof typeof TABLES;
export const TABLE_IDS = Object.keys(TABLES) as TableId[];
export const tableOf = (id: string): Table => TABLES[TABLE_IDS.find((t) => t === id) ?? 'kiosk'];

/* Tabellen der anderen Ansichten: Die gesuchten Formeln setzt die Ansicht selbst ein. */
export const COPY_TABLES = {
  kiosk: table(
    [
      [txt('Ware', 'Item'), txt('Preis', 'Price'), txt('Anzahl', 'Number'), txt('Betrag', 'Amount'), null],
      [txt('Brezel', 'Pretzel'), 1.5, 4],
      [txt('Apfel', 'Apple'), 0.8, 10],
      [txt('Saft', 'Juice'), 2, 3],
      [txt('Keks', 'Cookie'), 0.5, 12],
    ],
    'BD',
  ),
  rabatt: table(
    [
      [txt('Ware', 'Item'), txt('Preis', 'Price'), txt('neu', 'new'), txt('Faktor', 'Factor'), 0.8],
      [txt('Hose', 'Jeans'), 40],
      [txt('Jacke', 'Jacket'), 65],
      [txt('Schal', 'Scarf'), 15],
      [txt('Mütze', 'Hat'), 20],
    ],
    'BC',
  ),
  reihe: table([[txt('mal', 'times'), 2, 3, 4, 5], [3], [4], [6], [7]]),
};
export const WRITE_TABLE = table([
  [txt('Ware', 'Item'), txt('Preis', 'Price'), txt('Anzahl', 'Number'), txt('bezahlt', 'paid'), 50],
  [txt('Heft', 'Notebook'), 3, 4],
  [txt('Mappe', 'Folder'), 5, 1, txt('Auftrag', 'Task')],
  [txt('Stift', 'Pen'), 2, 6],
]);
export const FLOW_TABLE = table([
  [txt('Ware', 'Item'), txt('Preis', 'Price'), txt('Anzahl', 'Number')],
  [txt('Stifte', 'Pens'), 12, 1],
  [txt('Heft', 'Notebook'), 5, 3],
  [txt('Kleber', 'Glue'), 8, 2],
]);

/** Eingetippten Text deuten: Formel, Zahl oder Text. Unlesbare Formeln bleiben als Text mit „=“ stehen. */
export function readContent(raw: string, lang: Lang): Content | null {
  const s = raw.trim();
  if (!s) return null;
  if (s.startsWith('=')) {
    const p = parse(s, lang);
    return p.ok ? p.expr : s;
  }
  const n = s.replace('−', '-');
  if (/^-?\d{1,9}([.,]\d{1,6})?$/.test(n)) return Number(n.replace(',', '.'));
  return s;
}
/** Inhalt so, wie man ihn eintippen würde. */
export function contentText(c: Content | null | undefined, style: Style): string {
  if (c === undefined || c === null) return '';
  if (isFormula(c)) return formulaText(c, style);
  return typeof c === 'number' && style === 'de' ? String(c).replace('.', ',') : String(c);
}

/** Tabelle mit Änderungen; Reihenfolge und Doppelte spielen keine Rolle. */
export function sheetOf(t: Table, lang: Lang, edits: ReadonlyMap<string, string> = new Map()): Sheet {
  const out = new Map<string, Content>();
  for (const [key, source] of Object.entries(t.cells)) {
    const s = typeof source === 'object' ? source[lang] : source;
    // Vorgaben sind geprüft; der deutsche Leser versteht Punkt und Semikolon
    out.set(key, typeof s === 'number' ? s : (readContent(s, 'de') ?? ''));
  }
  for (const [key, raw] of edits) {
    const c = readContent(raw, 'de');
    if (c === null) out.delete(key);
    else out.set(key, c);
  }
  return out;
}

/** Änderungen als Text in der Adresse: „C2=5~D3==B3*C3“. */
const SEPARATOR = '~';
export const EDITS_MAX = 160;
export function readEdits(code: string, t: Table): Map<string, string> {
  const out = new Map<string, string>();
  for (const part of code.split(SEPARATOR)) {
    const m = /^([A-F][1-8])=(.*)$/.exec(part);
    if (m && m[1]!.charCodeAt(0) - 65 < t.cols && Number(m[1]![1]) <= t.rows) out.set(m[1]!, m[2]!);
  }
  return out;
}
export function writeEdit(code: string, t: Table, key: string, raw: string, lang: Lang): string {
  const edits = readEdits(code, t);
  const c = readContent(raw.replaceAll(SEPARATOR, ''), lang);
  const before = sheetOf(t, lang).get(key);
  const now = contentText(c, 'link');
  if (now === contentText(before, 'link')) edits.delete(key);
  else edits.set(key, now);
  const next = [...edits].map(([k, s]) => `${k}=${s}`).join(SEPARATOR);
  return next.length > EDITS_MAX ? code : next;
}

/** Alle Zellen, deren Wert sich ändern kann, wenn sich `key` ändert. */
export function dependents(sheet: Sheet, key: string, used: (c: Content) => string[]): string[] {
  const out = new Set<string>();
  const todo = [key];
  while (todo.length) {
    const k = todo.pop()!;
    for (const [other, c] of sheet)
      if (!out.has(other) && other !== key && used(c).includes(k)) {
        out.add(other);
        todo.push(other);
      }
  }
  return [...out].sort((a, b) => a[0]!.localeCompare(b[0]!) || Number(a[1]) - Number(b[1]));
}

/* ---------------- Ausgabe ---------------- */
export function valueText(v: Value, fmt: Formatter, lang: Lang, format: Format = 'plain'): string {
  if (v === null) return '';
  if (failed(v)) return errorText(v.error, lang);
  if (typeof v === 'boolean') return lang === 'de' ? (v ? 'WAHR' : 'FALSCH') : v ? 'TRUE' : 'FALSE';
  if (typeof v === 'string') return v;
  if (format === 'eur') return lang === 'de' ? `${fmt.fixed(v, 2)} €` : `€${fmt.fixed(v, 2)}`;
  return fmt.num(v, 2);
}
export const formatOf = (t: Table, key: string): Format => (t.money?.includes(key[0]!) ? 'eur' : 'plain');
export { calculate };
