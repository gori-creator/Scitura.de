/**
 * Auswertung einer Abfrage mit allen Zwischenschritten in der Reihenfolge
 * FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.
 * Vergleiche mit NULL sind weder wahr noch falsch (dreiwertige Logik).
 */
import { parseSql } from './parse';
import { fail, SqlProblem, type ColumnRef, type Condition, type Database, type Operand, type Query, type Relation, type ResultColumn, type ResultRow, type SqlError, type SqlValue, type Table, type TableRef } from './types';

export type StageKind = 'from' | 'join' | 'where' | 'group' | 'having' | 'select' | 'distinct' | 'order' | 'limit';
export interface Stage {
  kind: StageKind;
  /** Eingabe dieses Schritts. */
  before: Relation;
  /** Ergebnis dieses Schritts. */
  after: Relation;
  /** Bei WHERE, HAVING, DISTINCT und LIMIT: Bleibt die Zeile von `before`? */
  keep?: readonly boolean[];
  /** Bei GROUP BY und danach: Zeilen von `before` je Gruppe. */
  groups?: readonly (readonly number[])[];
  /** Bei JOIN: Zahl der verglichenen Paare. */
  pairs?: number;
}
export interface SqlRun {
  query: Query;
  stages: readonly Stage[];
  result: Relation;
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
export const findTable = (db: Database, name: string): Table | undefined => db.find((t) => same(t.name, name));

/** Name einer Ausgabespalte: Kurzname, Spalte oder „COUNT(*)“. */
export function operandName(o: Operand): string {
  return o.kind === 'column' ? o.name : o.kind === 'agg' ? `${o.fn}(${o.arg ? o.arg.name : '*'})` : o.value === null ? 'NULL' : String(o.value);
}

/** Index der Spalte; mehrdeutige und unbekannte Namen sind Fehler. */
export function columnIndex(columns: readonly ResultColumn[], c: ColumnRef): number {
  const hits = columns.flatMap((x, i) => (same(x.name, c.name) && (c.table === null || (x.table !== null && same(x.table, c.table))) ? [i] : []));
  if (!hits.length) fail('column', c.pos, c.table ? `${c.table}.${c.name}` : c.name);
  if (hits.length > 1) fail('ambiguous', c.pos, c.name);
  return hits[0]!;
}

/** Muster für LIKE: % = beliebig viele Zeichen, _ = genau ein Zeichen. */
export function like(text: string, pattern: string): boolean {
  const [s, p] = [[...text], [...pattern]];
  let dp = p.reduce<boolean[]>((row, c) => [...row, row[row.length - 1]! && c === '%'], [true]);
  for (const ch of s) {
    const next = [false];
    p.forEach((c, j) => next.push(c === '%' ? next[j]! || dp[j + 1]! : dp[j]! && (c === '_' || c === ch)));
    dp = next;
  }
  return dp[p.length]!;
}

/** Vergleich zweier Werte; `null` bedeutet „unbekannt“. */
function compare(op: string, a: SqlValue, b: SqlValue, pos: number): boolean | null {
  if (a === null || b === null) return null;
  if (op === 'LIKE') {
    if (typeof a !== 'string' || typeof b !== 'string') fail('type', pos, 'LIKE');
    return like(a as string, b as string);
  }
  if (typeof a !== typeof b) fail('type', pos, op);
  const d = order(a, b);
  return op === '=' ? d === 0 : op === '<>' ? d !== 0 : op === '<' ? d < 0 : op === '<=' ? d <= 0 : op === '>' ? d > 0 : d >= 0;
}

/** Sortierreihenfolge: NULL zuerst, Zahlen nach Größe, Text nach Alphabet. */
export function order(a: SqlValue, b: SqlValue): number {
  if (a === b) return 0;
  if (a === null) return -1;
  if (b === null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const [x, y] = [String(a), String(b)];
  // Gleich nach dem Alphabet heißt nicht gleich: „ada“ und „Ada“ sind verschieden
  return x.localeCompare(y, 'de') || (x < y ? -1 : 1);
}

type Reader = (o: Operand) => SqlValue;

/** Bedingung auswerten: wahr, falsch oder unbekannt (`null`). */
export function truth(c: Condition, read: Reader): boolean | null {
  switch (c.kind) {
    case 'compare':
      return compare(c.op, read(c.left), read(c.right), c.pos);
    case 'null':
      return (read(c.arg) === null) !== c.not;
    case 'not': {
      const x = truth(c.arg, read);
      return x === null ? null : !x;
    }
    case 'and': {
      const [x, y] = [truth(c.left, read), truth(c.right, read)];
      return x === false || y === false ? false : x === null || y === null ? null : true;
    }
    default: {
      const [x, y] = [truth(c.left, read), truth(c.right, read)];
      return x === true || y === true ? true : x === null || y === null ? null : false;
    }
  }
}

/** Alle Werte und Spalten einer Bedingung. */
export function operands(c: Condition | null): Operand[] {
  if (!c) return [];
  if (c.kind === 'compare') return [c.left, c.right];
  if (c.kind === 'null') return [c.arg];
  if (c.kind === 'not') return operands(c.arg);
  return [...operands(c.left), ...operands(c.right)];
}

function aggregate(o: Operand & { kind: 'agg' }, rows: readonly ResultRow[], columns: readonly ResultColumn[]): SqlValue {
  if (!o.arg) return rows.length;
  const i = columnIndex(columns, o.arg);
  const list = rows.map((r) => r.values[i]!).filter((x) => x !== null);
  if (o.fn === 'COUNT') return list.length;
  if (!list.length) return null;
  if (o.fn === 'MIN' || o.fn === 'MAX') return [...list].sort(order)[o.fn === 'MIN' ? 0 : list.length - 1]!;
  if (list.some((x) => typeof x !== 'number')) fail('type', o.pos, o.fn);
  const sum = (list as number[]).reduce((s, x) => s + x, 0);
  return o.fn === 'SUM' ? sum : sum / list.length;
}

const rowReader =
  (columns: readonly ResultColumn[], row: ResultRow): Reader =>
  (o) =>
    o.kind === 'value' ? o.value : o.kind === 'column' ? row.values[columnIndex(columns, o)]! : fail('aggregate', o.pos, o.fn);

const load = (t: Table, alias: string): Relation => ({
  columns: t.columns.map((c) => ({ table: alias, name: c.name })),
  rows: t.rows.map((values, i) => ({ values, source: [i] })),
});

/** Verbund zweier Relationen: alle Paare, von denen die mit wahrer Bedingung bleiben. */
export function joinRelations(a: Relation, b: Relation, on: Condition | null): Relation {
  const columns = [...a.columns, ...b.columns];
  const rows = a.rows.flatMap((x) => b.rows.map((y) => ({ values: [...x.values, ...y.values], source: [...x.source, ...y.source] })));
  return { columns, rows: on ? rows.filter((r) => truth(on, rowReader(columns, r)) === true) : rows };
}

/** Prüft Namen und Typen auch dann, wenn keine Zeile übrig ist. */
function check(c: Condition | null, columns: readonly ResultColumn[], typeOf: (i: number) => string, allowAgg: boolean): void {
  if (!c) return;
  const kindOf = (o: Operand): string | null => {
    if (o.kind === 'value') return o.value === null ? null : typeof o.value === 'number' ? 'number' : 'text';
    if (o.kind === 'column') return typeOf(columnIndex(columns, o));
    if (!allowAgg) fail('aggregate', o.pos, o.fn);
    const t = o.arg ? typeOf(columnIndex(columns, o.arg)) : 'number';
    return o.fn === 'MIN' || o.fn === 'MAX' ? t : 'number';
  };
  if (c.kind === 'compare') {
    const [l, r] = [kindOf(c.left), kindOf(c.right)];
    if (l && r && l !== r) fail('type', c.pos, c.op);
    if (c.op === 'LIKE' && (l === 'number' || r === 'number')) fail('type', c.pos, 'LIKE');
  } else if (c.kind === 'null') kindOf(c.arg);
  else if (c.kind === 'not') check(c.arg, columns, typeOf, allowAgg);
  else {
    check(c.left, columns, typeOf, allowAgg);
    check(c.right, columns, typeOf, allowAgg);
  }
}

function execute(query: Query, db: Database): SqlRun {
  const stages: Stage[] = [];
  const types: string[] = [];
  let now: Relation = { columns: [], rows: [] };
  const add = (kind: StageKind, after: Relation, extra: Partial<Stage> = {}) => {
    stages.push({ kind, before: now, after, ...extra });
    now = after;
  };
  const typeOf = (i: number) => types[i]!;

  const seen: string[] = [];
  query.from.forEach((ref: TableRef, i) => {
    const t = findTable(db, ref.name) ?? fail('table', ref.pos, ref.name);
    if (seen.some((x) => same(x, ref.alias))) fail('duplicate', ref.pos, ref.alias);
    seen.push(ref.alias);
    const rel = load(t, ref.alias);
    types.push(...t.columns.map((c) => c.type));
    if (!i) add('from', rel);
    else {
      check(ref.on, [...now.columns, ...rel.columns], typeOf, false);
      add('join', joinRelations(now, rel, ref.on), { pairs: now.rows.length * rel.rows.length });
    }
  });

  const filter = (kind: StageKind, keep: boolean[], extra: Partial<Stage> = {}) => add(kind, { columns: now.columns, rows: now.rows.filter((_, i) => keep[i]) }, { keep, ...extra });

  if (query.where) {
    const where = query.where;
    check(where, now.columns, typeOf, false);
    const { columns } = now;
    filter(
      'where',
      now.rows.map((r) => truth(where, rowReader(columns, r)) === true),
    );
  }

  const base = now;
  // ORDER BY 2 meint wie in SQL die zweite Ausgabespalte
  const orderBy = query.orderBy.map((x) => {
    if (x.expr.kind !== 'value') return x;
    const n = x.expr.value;
    const item = typeof n === 'number' && Number.isInteger(n) ? query.items[n - 1] : undefined;
    if (!item?.expr || query.items.some((y) => !y.expr)) return fail('column', x.expr.pos, String(n));
    return { ...x, expr: item.expr };
  });
  const outputs = [...query.items.flatMap((x) => (x.expr ? [x.expr] : [])), ...orderBy.map((x) => x.expr), ...operands(query.having)];
  const grouped = query.groupBy.length > 0 || outputs.some((o) => o.kind === 'agg') || query.having !== null;
  let read: (o: Operand, row: ResultRow, i: number) => SqlValue = (o, row) => rowReader(base.columns, row)(o);
  let groups: number[][] = [];

  if (grouped) {
    const keys = query.groupBy.map((c) => columnIndex(base.columns, c));
    // Außerhalb von Aggregaten sind nur Spalten aus GROUP BY erlaubt
    for (const o of outputs) {
      if (o.kind === 'agg' && o.arg) {
        const i = columnIndex(base.columns, o.arg);
        if ((o.fn === 'SUM' || o.fn === 'AVG') && types[i] !== 'number') fail('type', o.pos, o.fn);
      }
      // Neue Namen aus SELECT gelten nur beim Sortieren
      const renamed = o.kind === 'column' && !o.table && orderBy.some((x) => x.expr === o) && !query.items.some((x) => x.expr === o) && query.items.some((x) => x.alias && same(x.alias, o.name));
      if (o.kind === 'column' && !renamed && !keys.includes(columnIndex(base.columns, o))) fail('group', o.pos, o.name);
    }
    if (query.items.some((x) => !x.expr)) fail('group', 0, '*');
    const found = new Map<string, number[]>();
    base.rows.forEach((r, i) => {
      const key = JSON.stringify(keys.map((k) => r.values[k]));
      found.set(key, [...(found.get(key) ?? []), i]);
    });
    groups = [...found.values()];
    // Ohne GROUP BY gibt es genau eine Gruppe, auch wenn sie leer ist
    if (!keys.length) groups = [base.rows.map((_, i) => i)];
    const aggs = outputs.filter((o): o is Operand & { kind: 'agg' } => o.kind === 'agg').filter((o, i, all) => all.findIndex((x) => operandName(x) === operandName(o) && x.arg?.table === o.arg?.table) === i);
    const columns: ResultColumn[] = [...keys.map((k) => base.columns[k]!), ...aggs.map((o) => ({ table: null, name: operandName(o) }))];
    const rows = groups.map((g) => {
      const list = g.map((i) => base.rows[i]!);
      return { values: [...keys.map((k) => list[0]!.values[k]!), ...aggs.map((o) => aggregate(o, list, base.columns))], source: [] };
    });
    add('group', { columns, rows }, { groups });
    read = (o, row) => {
      if (o.kind === 'value') return o.value;
      if (o.kind === 'column') return row.values[keys.indexOf(columnIndex(base.columns, o))]!;
      return row.values[keys.length + aggs.findIndex((x) => operandName(x) === operandName(o) && x.arg?.table === o.arg?.table)]!;
    };
    if (query.having) {
      const having = query.having;
      check(having, base.columns, typeOf, true);
      const keep = now.rows.map((r, i) => truth(having, (o) => read(o, r, i)) === true);
      groups = groups.filter((_, i) => keep[i]);
      filter('having', keep);
    }
  }

  // SELECT: Spalten ausrechnen, dabei die Sortierwerte merken
  const input = now;
  const columns: ResultColumn[] = query.items.flatMap((x) => {
    if (!x.expr) return [...input.columns];
    if (x.expr.kind === 'column' && !grouped) columnIndex(input.columns, x.expr);
    return [{ table: x.expr.kind === 'column' && !x.alias ? x.expr.table : null, name: x.alias ?? operandName(x.expr) }];
  });
  const sortBy = orderBy.map(({ expr }) => {
    const alias = expr.kind === 'column' && !expr.table ? query.items.findIndex((x) => x.alias && same(x.alias, (expr as ColumnRef).name)) : -1;
    const target = alias >= 0 ? query.items[alias]!.expr! : expr;
    if (target.kind === 'column' && !grouped) columnIndex(input.columns, target);
    return target;
  });
  const rows = input.rows.map((r, i) => ({ values: query.items.flatMap((x) => (x.expr ? [read(x.expr, r, i)] : [...r.values])), source: r.source }));
  let sortKeys = input.rows.map((r, i) => sortBy.map((o) => read(o, r, i)));
  add('select', { columns, rows });

  if (query.distinct) {
    const found = new Set<string>();
    const keep = now.rows.map((r) => {
      const key = JSON.stringify(r.values);
      if (found.has(key)) return false;
      found.add(key);
      return true;
    });
    sortKeys = sortKeys.filter((_, i) => keep[i]);
    filter('distinct', keep);
  }
  if (query.orderBy.length) {
    const idx = now.rows.map((_, i) => i);
    idx.sort((a, b) => {
      for (let k = 0; k < query.orderBy.length; k++) {
        const d = order(sortKeys[a]![k]!, sortKeys[b]![k]!);
        if (d) return query.orderBy[k]!.desc ? -d : d;
      }
      return a - b;
    });
    const list = now.rows;
    add('order', { columns: now.columns, rows: idx.map((i) => list[i]!) });
  }
  if (query.limit !== null) {
    const n = query.limit;
    filter(
      'limit',
      now.rows.map((_, i) => i < n),
    );
  }
  return { query, stages, result: now };
}

/** Führt eine Abfrage aus oder liefert den ersten Fehler. */
export function runSql(sql: string, db: Database): SqlRun | { error: SqlError } {
  const query = parseSql(sql);
  if ('error' in query) return query;
  try {
    return execute(query, db);
  } catch (e) {
    if (e instanceof SqlProblem) return { error: e.error };
    throw e;
  }
}

/** Gleiche Ergebnisse? Ohne `ordered` spielt die Reihenfolge der Zeilen keine Rolle; Spaltennamen zählen nicht. */
export function sameResult(a: Relation, b: Relation, ordered = false): boolean {
  const list = (r: Relation) => r.rows.map((x) => JSON.stringify(x.values));
  const [x, y] = [list(a), list(b)];
  if (!ordered) {
    x.sort();
    y.sort();
  }
  return a.columns.length === b.columns.length && x.length === y.length && x.every((s, i) => s === y[i]);
}
