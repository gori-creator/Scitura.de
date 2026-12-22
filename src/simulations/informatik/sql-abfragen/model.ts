/**
 * Modell zu „Datenbanken abfragen mit SQL“: Bedingungen per Klick, Beispiele,
 * Verbund-Paare, Gruppen, Operatorbäume. Rechnen übernimmt der SQL-Baustein;
 * hier ist nichts gezeichnet und nichts zufällig.
 */
import { evalAlgebra, parseSql, runSql, sqlLiteral, type AlgebraNode, type Condition, type Database, type Query, type SqlRun, type SqlValue, type Table } from '../../../sim-core/info';
import { DATABASES, txt, type DbId, type Lang, type Txt } from './data';

/* ------------------------------------------------------------------ */
/* Filtern per Klick                                                   */
/* ------------------------------------------------------------------ */

export const CLICK_TABLES = [
  { id: 'buch', db: 'bib', index: 0 },
  { id: 'leser', db: 'bib', index: 1 },
  { id: 'leihe', db: 'bib', index: 2 },
  { id: 'tier', db: 'zoo', index: 0 },
  { id: 'gehege', db: 'zoo', index: 1 },
] as const;
export type ClickTableId = (typeof CLICK_TABLES)[number]['id'];
export const clickTable = (id: string, lang: Lang): Table => {
  const t = CLICK_TABLES.find((x) => x.id === id) ?? CLICK_TABLES[0];
  return DATABASES[t.db][lang][t.index]!;
};

/** Vergleichszeichen im Link: e = gleich, n = ungleich, k = kleiner, g = größer. */
export const OPS = { e: '=', n: '<>', k: '<', g: '>' } as const;
export type OpCode = keyof typeof OPS;
export interface Cell {
  /** Zeile und Spalte der angetippten Zelle (0-basiert). */
  row: number;
  col: number;
}

/** Angetippte Zellen aus dem Link: je zwei Ziffern „Zeile Spalte“, höchstens zwei Zellen („1325“). */
export function parseCells(s: string, t: Table): Cell[] {
  const list: Cell[] = [];
  for (const m of s.matchAll(/(\d)(\d)/g)) {
    const c = { row: Number(m[1]) - 1, col: Number(m[2]) - 1 };
    const v = t.rows[c.row]?.[c.col];
    if (v !== undefined && v !== null && list.length < 2) list.push(c);
  }
  return list;
}
export const cellsCode = (list: readonly Cell[]): string => list.map((c) => `${c.row + 1}${c.col + 1}`).join('');

/** Zelle antippen: neue Bedingung (höchstens zwei, die zweite wird ersetzt); dieselbe Zelle noch einmal: Bedingung weg. */
export function toggleCell(list: readonly Cell[], row: number, col: number, t: Table): Cell[] {
  const v = t.rows[row]?.[col];
  if (v === null || v === undefined) return [...list];
  const same = list.findIndex((c) => c.col === col && t.rows[c.row]![c.col] === v);
  if (same >= 0) return list.filter((_, i) => i !== same);
  return list.length < 2 ? [...list, { row, col }] : [list[0]!, { row, col }];
}

/** Sichtbare Spalten aus dem Link: Ziffern der ausgeblendeten Spalten; mindestens eine bleibt. */
export function shownColumns(hidden: string, t: Table): number[] {
  const all = t.columns.map((_, i) => i);
  const list = all.filter((i) => !hidden.includes(String(i + 1)));
  return list.length ? list : all;
}
export function toggleColumn(hidden: string, col: number, t: Table): string {
  const show = new Set(shownColumns(hidden, t));
  if (!show.delete(col)) show.add(col);
  if (!show.size) return hidden;
  return t.columns.map((_, i) => (show.has(i) ? '' : String(i + 1))).join('');
}

export interface ClickState {
  table: string;
  cells: string;
  /** Vergleichszeichen der ersten und zweiten Bedingung. */
  ops: readonly [OpCode, OpCode];
  hidden: string;
  link: 'und' | 'oder';
  /** Spalte zum Sortieren, 1-basiert; 0 = nicht sortieren. */
  sort: number;
  desc: boolean;
}
export function cellCondition(c: Cell, op: OpCode, t: Table): string {
  return `${t.columns[c.col]!.name} ${OPS[op]} ${sqlLiteral(t.rows[c.row]![c.col]!)}`;
}
/** Abfrage zu den angetippten Zellen und Spalten, je Klausel eine Zeile. */
export function clickSql(s: ClickState, lang: Lang): string[] {
  const t = clickTable(s.table, lang);
  const cols = shownColumns(s.hidden, t);
  const lines = [`SELECT ${cols.length === t.columns.length ? '*' : cols.map((i) => t.columns[i]!.name).join(', ')}`, `FROM ${t.name}`];
  const conds = parseCells(s.cells, t);
  if (conds.length) lines.push(`WHERE ${conds.map((c, i) => cellCondition(c, s.ops[i]!, t)).join(s.link === 'und' ? ' AND ' : ' OR ')}`);
  const by = t.columns[s.sort - 1];
  if (by) lines.push(`ORDER BY ${by.name}${s.desc ? ' DESC' : ''}`);
  return lines;
}
/** Führt eine Abfrage aus, die immer gültig ist. */
export function mustRun(sql: string, db: Database): SqlRun {
  const r = runSql(sql, db);
  if ('error' in r) throw new Error(`${sql}: ${r.error.code}`);
  return r;
}
export function clickRun(s: ClickState, lang: Lang): SqlRun {
  const spec = CLICK_TABLES.find((x) => x.id === s.table) ?? CLICK_TABLES[0];
  return mustRun(clickSql(s, lang).join(' '), DATABASES[spec.db][lang]);
}

/* ------------------------------------------------------------------ */
/* SQL tippen: Beispiele                                               */
/* ------------------------------------------------------------------ */

export interface Sample {
  id: string;
  db: DbId;
  label: Txt;
  sql: Txt;
}
export const SAMPLES: readonly Sample[] = [
  { id: 's1', db: 'bib', label: txt('Krimis nach 2010', 'Crime books after 2010'), sql: txt("SELECT titel, jahr FROM buch WHERE art = 'Krimi' AND jahr > 2010", "SELECT title, year FROM book WHERE genre = 'Crime' AND year > 2010") },
  { id: 's2', db: 'bib', label: txt('Die drei dicksten Bücher', 'The three thickest books'), sql: txt('SELECT titel, seiten FROM buch ORDER BY seiten DESC LIMIT 3', 'SELECT title, pages FROM book ORDER BY pages DESC LIMIT 3') },
  { id: 's3', db: 'bib', label: txt('Welche Klassen gibt es?', 'Which classes are there?'), sql: txt('SELECT DISTINCT klasse FROM leser ORDER BY klasse', 'SELECT DISTINCT class FROM reader ORDER BY class') },
  { id: 's4', db: 'bib', label: txt('Titel mit „te“ in der Mitte', 'Titles containing “an”'), sql: txt("SELECT titel FROM buch WHERE titel LIKE '%te%'", "SELECT title FROM book WHERE title LIKE '%an%'") },
  {
    id: 's5',
    db: 'bib',
    label: txt('Wer hat was geliehen?', 'Who borrowed what?'),
    sql: txt('SELECT name, titel, tage FROM leihe JOIN buch ON buch_id = buch.id JOIN leser ON leser_id = leser.id', 'SELECT name, title, days FROM loan JOIN book ON book_id = book.id JOIN reader ON reader_id = reader.id'),
  },
  {
    id: 's6',
    db: 'bib',
    label: txt('Bücher je Art, ab drei', 'Books per genre, three or more'),
    sql: txt('SELECT art, COUNT(*) AS anzahl FROM buch GROUP BY art HAVING COUNT(*) >= 3', 'SELECT genre, COUNT(*) AS number FROM book GROUP BY genre HAVING COUNT(*) >= 3'),
  },
  { id: 's7', db: 'zoo', label: txt('Tiere ohne Gehege', 'Animals without an enclosure'), sql: txt('SELECT name, art FROM tier WHERE gehege_id IS NULL', 'SELECT name, species FROM animal WHERE enclosure_id IS NULL') },
  {
    id: 's8',
    db: 'zoo',
    label: txt('Gewicht je Gehege', 'Weight per enclosure'),
    sql: txt(
      'SELECT gehege.name, SUM(gewicht) AS summe FROM tier JOIN gehege ON gehege_id = gehege.id GROUP BY gehege.name ORDER BY summe DESC',
      'SELECT enclosure.name, SUM(weight) AS total FROM animal JOIN enclosure ON enclosure_id = enclosure.id GROUP BY enclosure.name ORDER BY total DESC',
    ),
  },
];
export const sampleOf = (id: string): Sample => SAMPLES.find((s) => s.id === id) ?? SAMPLES[0]!;

/* ------------------------------------------------------------------ */
/* Verbund                                                             */
/* ------------------------------------------------------------------ */

export const JOINS = [
  { id: 'zoo', db: 'zoo', left: 0, right: 1, leftCol: 4, rightCol: 0, show: { left: [1, 4], right: [0, 1] } },
  { id: 'leser', db: 'bib', left: 2, right: 1, leftCol: 1, rightCol: 0, show: { left: [0, 1, 2], right: [0, 1] } },
  { id: 'buch', db: 'bib', left: 2, right: 0, leftCol: 0, rightCol: 0, show: { left: [0, 1, 2], right: [0, 1] } },
] as const;
export type JoinId = (typeof JOINS)[number]['id'];
export interface JoinData {
  left: Table;
  right: Table;
  spec: (typeof JOINS)[number];
  /** Passende Paare in der Reihenfolge des Vergleichs. */
  matches: { l: number; r: number }[];
  sql: string[];
}
export function joinData(id: string, cross: boolean, lang: Lang): JoinData {
  const spec = JOINS.find((x) => x.id === id) ?? JOINS[0];
  const db = DATABASES[spec.db][lang];
  const [left, right] = [db[spec.left]!, db[spec.right]!];
  const pairs = left.rows.flatMap((_, l) => right.rows.map((__, r) => ({ l, r })));
  const matches = cross ? pairs : pairs.filter(({ l, r }) => left.rows[l]![spec.leftCol] !== null && left.rows[l]![spec.leftCol] === right.rows[r]![spec.rightCol]);
  const on = `${left.columns[spec.leftCol]!.name} = ${right.name}.${right.columns[spec.rightCol]!.name}`;
  return { left, right, spec, matches, sql: cross ? ['SELECT *', `FROM ${left.name}, ${right.name}`] : ['SELECT *', `FROM ${left.name}`, `JOIN ${right.name} ON ${on}`] };
}

/* ------------------------------------------------------------------ */
/* Gruppieren                                                          */
/* ------------------------------------------------------------------ */

export const GROUPINGS = [
  { id: 'art', table: 'buch', by: 2, value: 3 },
  { id: 'jahr', table: 'buch', by: 4, value: 3 },
  { id: 'leser', table: 'leihe', by: 1, value: 2 },
  { id: 'tierart', table: 'tier', by: 2, value: 3 },
  { id: 'gehege', table: 'tier', by: 4, value: 3 },
] as const;
export type GroupingId = (typeof GROUPINGS)[number]['id'];
export type AggId = 'count' | 'sum' | 'avg' | 'min' | 'max';
export function groupSql(id: string, fn: AggId, having: number, lang: Lang): string[] {
  const g = GROUPINGS.find((x) => x.id === id) ?? GROUPINGS[0];
  const t = clickTable(g.table, lang);
  const agg = fn === 'count' ? 'COUNT(*)' : `${fn.toUpperCase()}(${t.columns[g.value]!.name})`;
  const by = t.columns[g.by]!.name;
  return [`SELECT ${by}, ${agg}`, `FROM ${t.name}`, `GROUP BY ${by}`, ...(having > 0 ? [`HAVING COUNT(*) >= ${having}`] : [])];
}
export function groupRun(id: string, fn: AggId, having: number, lang: Lang): SqlRun {
  const g = GROUPINGS.find((x) => x.id === id) ?? GROUPINGS[0];
  return mustRun(groupSql(id, fn, having, lang).join(' '), DATABASES[CLICK_TABLES.find((x) => x.id === g.table)!.db][lang]);
}

/* ------------------------------------------------------------------ */
/* Relationenalgebra                                                   */
/* ------------------------------------------------------------------ */

const parts = (sql: string): Query => {
  const q = parseSql(sql);
  if ('error' in q) throw new Error(sql);
  return q;
};
const cond = (s: string): Condition => parts(`SELECT * FROM x WHERE ${s}`).where!;
const cols = (s: string) => parts(`SELECT ${s} FROM x`).items.flatMap((i) => (i.expr?.kind === 'column' ? [i.expr] : []));

export interface AlgebraCase {
  id: string;
  db: DbId;
  label: Txt;
  question: Txt;
  sql: Txt;
  /** Zwei gleichwertige Bäume; bei nur einem Baum ist der zweite `null`. */
  late: Record<Lang, AlgebraNode>;
  early: Record<Lang, AlgebraNode> | null;
}
const table = (name: string): AlgebraNode => ({ op: 'table', name });
const both = (f: (l: (de: string, en: string) => string) => AlgebraNode): Record<Lang, AlgebraNode> => ({ de: f((de) => de), en: f((_, en) => en) });

export const ALGEBRA: readonly AlgebraCase[] = [
  {
    id: 'a1',
    db: 'bib',
    label: txt('Titel der Krimis', 'Titles of the crime books'),
    question: txt('Erst Zeilen, dann Spalten auswählen', 'First choose rows, then columns'),
    sql: txt("SELECT DISTINCT titel FROM buch WHERE art = 'Krimi'", "SELECT DISTINCT title FROM book WHERE genre = 'Crime'"),
    late: both((l) => ({ op: 'project', columns: cols(l('titel', 'title')), input: { op: 'select', where: cond(l("art = 'Krimi'", "genre = 'Crime'")), input: table(l('buch', 'book')) } })),
    early: null,
  },
  {
    id: 'a2',
    db: 'zoo',
    label: txt('Pinguine und ihr Gehege', 'Penguins and their enclosure'),
    question: txt('Filtern nach oder vor dem Verbund?', 'Filter after or before the join?'),
    sql: txt(
      "SELECT DISTINCT tier.name, flaeche FROM tier JOIN gehege ON gehege_id = gehege.id WHERE art = 'Pinguin'",
      "SELECT DISTINCT animal.name, area FROM animal JOIN enclosure ON enclosure_id = enclosure.id WHERE species = 'Penguin'",
    ),
    late: both((l) => ({
      op: 'project',
      columns: cols(l('tier.name, flaeche', 'animal.name, area')),
      input: {
        op: 'select',
        where: cond(l("art = 'Pinguin'", "species = 'Penguin'")),
        input: { op: 'join', on: cond(l('gehege_id = gehege.id', 'enclosure_id = enclosure.id')), left: table(l('tier', 'animal')), right: table(l('gehege', 'enclosure')) },
      },
    })),
    early: both((l) => ({
      op: 'project',
      columns: cols(l('tier.name, flaeche', 'animal.name, area')),
      input: {
        op: 'join',
        on: cond(l('gehege_id = gehege.id', 'enclosure_id = enclosure.id')),
        left: { op: 'select', where: cond(l("art = 'Pinguin'", "species = 'Penguin'")), input: table(l('tier', 'animal')) },
        right: table(l('gehege', 'enclosure')),
      },
    })),
  },
  {
    id: 'a3',
    db: 'bib',
    label: txt('Was hat Ada geliehen?', 'What did Ada borrow?'),
    question: txt('Filtern nach oder vor dem Verbund?', 'Filter after or before the join?'),
    sql: txt("SELECT DISTINCT buch_id, tage FROM leihe JOIN leser ON leser_id = leser.id WHERE name = 'Ada'", "SELECT DISTINCT book_id, days FROM loan JOIN reader ON reader_id = reader.id WHERE name = 'Ada'"),
    late: both((l) => ({
      op: 'project',
      columns: cols(l('buch_id, tage', 'book_id, days')),
      input: { op: 'select', where: cond("name = 'Ada'"), input: { op: 'join', on: cond(l('leser_id = leser.id', 'reader_id = reader.id')), left: table(l('leihe', 'loan')), right: table(l('leser', 'reader')) } },
    })),
    early: both((l) => ({
      op: 'project',
      columns: cols(l('buch_id, tage', 'book_id, days')),
      input: { op: 'join', on: cond(l('leser_id = leser.id', 'reader_id = reader.id')), left: table(l('leihe', 'loan')), right: { op: 'select', where: cond("name = 'Ada'"), input: table(l('leser', 'reader')) } },
    })),
  },
];
export const algebraCase = (id: string): AlgebraCase => ALGEBRA.find((c) => c.id === id) ?? ALGEBRA[0]!;
export const algebraTree = (c: AlgebraCase, early: boolean, lang: Lang): AlgebraNode => (early && c.early ? c.early : c.late)[lang];

/** Knoten von der Wurzel aus mit Pfad („“, „0“, „00“, „01“ …). */
export function nodesOf(n: AlgebraNode, path = ''): { path: string; node: AlgebraNode }[] {
  const inputs = n.op === 'table' ? [] : n.op === 'join' ? [n.left, n.right] : [n.input];
  return [{ path, node: n }, ...inputs.flatMap((x, i) => nodesOf(x, path + i))];
}
/** Vergleiche beim Verbund: Zeilen links mal Zeilen rechts. */
export function pairCount(n: AlgebraNode, db: Database): number {
  return nodesOf(n).reduce((s, { node }) => (node.op === 'join' ? s + evalAlgebra(node.left, db).rows.length * evalAlgebra(node.right, db).rows.length : s), 0);
}

/** Wert zum Anzeigen; Durchschnitte höchstens mit einer Nachkommastelle. */
export const showValue = (v: SqlValue, num: (x: number) => string): string => (v === null ? 'NULL' : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : num(v)) : v);

/* ------------------------------------------------------------------ */
/* Eigene Abfragen                                                     */
/* ------------------------------------------------------------------ */

/** Datenbank zu einer Abfrage: Der erste bekannte Tabellenname entscheidet. */
export function databaseOf(sql: string, fallback: DbId): DbId {
  const words = sql.toLowerCase().match(/[\p{L}_]+/gu) ?? [];
  for (const w of words) for (const which of ['bib', 'zoo'] as const) for (const lang of ['de', 'en'] as const) if (DATABASES[which][lang].some((t) => t.name === w)) return which;
  return fallback;
}

/** Zeile von `queryLines`, die zu Schritt `i` der Auswertung gehört. */
export function lineOfStage(run: SqlRun, i: number, lines: readonly string[]): number {
  const kind = run.stages[i]!.kind;
  const at = (word: string) => lines.findIndex((l) => l.startsWith(word));
  if (kind === 'join') {
    // k-te Tabelle: JOIN hat eine eigene Zeile, das Komma steht in der Zeile davor
    const k = run.stages.slice(0, i).filter((s) => s.kind === 'join').length + 1;
    const own = run.query.from.slice(1, k + 1).filter((t) => t.on).length;
    return at('FROM') + own;
  }
  const word = { from: 'FROM', where: 'WHERE', group: 'GROUP', having: 'HAVING', select: 'SELECT', distinct: 'SELECT', order: 'ORDER', limit: 'LIMIT' }[kind];
  const line = at(word);
  return line < 0 ? at('SELECT') : line;
}
