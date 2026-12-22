/** Zerteiler (Lexer und Parser) der kleinen SQL-Teilmenge; nur lesende Abfragen. */
import { fail, SqlProblem, type Aggregate, type ColumnRef, type Compare, type Condition, type Operand, type OrderItem, type Query, type SelectItem, type SqlError, type TableRef } from './types';

export type TokenKind = 'keyword' | 'name' | 'number' | 'text' | 'symbol' | 'end';
export interface Token {
  kind: TokenKind;
  /** Schlüsselwörter in Großbuchstaben, Text ohne Anführungszeichen. */
  value: string;
  pos: number;
  length: number;
}

export const SQL_KEYWORDS = [
  'SELECT',
  'DISTINCT',
  'FROM',
  'INNER',
  'JOIN',
  'ON',
  'AS',
  'WHERE',
  'AND',
  'OR',
  'NOT',
  'LIKE',
  'IS',
  'NULL',
  'GROUP',
  'BY',
  'HAVING',
  'ORDER',
  'ASC',
  'DESC',
  'LIMIT',
  'COUNT',
  'SUM',
  'AVG',
  'MIN',
  'MAX',
] as const;
const KEYWORDS = new Set<string>(SQL_KEYWORDS);
const AGGREGATES = new Set<string>(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX']);
/** Schreibende Befehle bekommen eine eigene Meldung. */
/** SQL-Wörter, die es hier nicht gibt; ohne eigene Meldung gälten sie als Kurzname einer Tabelle (`tier LEFT JOIN …`). */
const UNSUPPORTED = new Set(['LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'NATURAL', 'USING', 'UNION', 'INTERSECT', 'EXCEPT', 'OFFSET', 'BETWEEN', 'IN', 'EXISTS', 'CASE']);
const WRITING = new Set(['INSERT', 'UPDATE', 'DELETE', 'DROP', 'CREATE', 'ALTER', 'TRUNCATE']);

/** Zerlegt den Text; unbekannte Zeichen und offene Anführungszeichen sind Fehler. */
export function tokenize(sql: string): Token[] {
  const list: Token[] = [];
  let i = 0;
  while (i < sql.length) {
    const c = sql[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const pos = i;
    if (/[\p{L}_]/u.test(c)) {
      while (i < sql.length && /[\p{L}\p{N}_]/u.test(sql[i]!)) i++;
      const word = sql.slice(pos, i);
      const up = word.toUpperCase();
      list.push(KEYWORDS.has(up) ? { kind: 'keyword', value: up, pos, length: i - pos } : { kind: 'name', value: word, pos, length: i - pos });
    } else if (/\d/.test(c) || (c === '-' && /\d/.test(sql[i + 1] ?? ''))) {
      i++;
      while (i < sql.length && /[\d.]/.test(sql[i]!)) i++;
      const s = sql.slice(pos, i);
      if (!/^-?\d+(\.\d+)?$/.test(s)) fail('char', pos, s);
      list.push({ kind: 'number', value: s, pos, length: i - pos });
    } else if (c === "'" || c === '’' || c === '‘') {
      // Handy-Tastaturen setzen oft typografische Anführungszeichen
      let s = '';
      i++;
      for (;;) {
        if (i >= sql.length) fail('quote', pos);
        const d = sql[i]!;
        if (d === "'" || d === '’') {
          if (sql[i + 1] === "'") {
            s += "'";
            i += 2;
            continue;
          }
          i++;
          break;
        }
        s += d;
        i++;
      }
      list.push({ kind: 'text', value: s, pos, length: i - pos });
    } else {
      const two = sql.slice(i, i + 2);
      if (['<>', '<=', '>=', '!='].includes(two)) {
        list.push({ kind: 'symbol', value: two === '!=' ? '<>' : two, pos, length: 2 });
        i += 2;
      } else if ('=<>(),.*;'.includes(c)) {
        list.push({ kind: 'symbol', value: c, pos, length: 1 });
        i++;
      } else fail('char', pos, c);
    }
  }
  list.push({ kind: 'end', value: '', pos: sql.length, length: 0 });
  return list;
}

/** Zerteilt eine Abfrage oder liefert den ersten Fehler mit seiner Stelle. */
export function parseSql(sql: string): Query | { error: SqlError } {
  try {
    return parse(sql);
  } catch (e) {
    if (e instanceof SqlProblem) return { error: e.error };
    throw e;
  }
}

function parse(sql: string): Query {
  if (!sql.trim()) fail('empty', 0);
  const toks = tokenize(sql);
  let k = 0;
  const peek = () => toks[k]!;
  const is = (value: string, kind?: TokenKind) => peek().value === value && (kind ? peek().kind === kind : peek().kind === 'keyword' || peek().kind === 'symbol');
  const accept = (value: string): boolean => {
    if (!is(value)) return false;
    k++;
    return true;
  };
  const shown = (t: Token) => sql.slice(t.pos, t.pos + t.length);
  const expect = (value: string) => {
    if (!accept(value)) fail('expect', peek().pos, shown(peek()), value);
  };
  const name = (want: string): Token => {
    const t = peek();
    if (t.kind !== 'name') fail('expect', t.pos, shown(t), want);
    k++;
    return t;
  };

  function column(): ColumnRef {
    const a = name('#column');
    if (accept('.')) return { kind: 'column', table: a.value, name: name('#column').value, pos: a.pos };
    return { kind: 'column', table: null, name: a.value, pos: a.pos };
  }
  function operand(): Operand {
    const t = peek();
    if (t.kind === 'number') {
      k++;
      return { kind: 'value', value: Number(t.value), pos: t.pos };
    }
    if (accept('NULL')) return { kind: 'value', value: null, pos: t.pos };
    if (t.kind === 'text') {
      k++;
      return { kind: 'value', value: t.value, pos: t.pos };
    }
    if (t.kind === 'keyword' && AGGREGATES.has(t.value)) {
      k++;
      expect('(');
      const star = is('*') && t.value === 'COUNT';
      const arg = star ? null : column();
      if (star) k++;
      expect(')');
      return { kind: 'agg', fn: t.value as Aggregate, arg, pos: t.pos };
    }
    if (t.kind === 'name') return column();
    return fail('expect', t.pos, shown(t), '#value');
  }
  function basic(): Condition {
    if (accept('NOT')) return { kind: 'not', arg: basic() };
    if (accept('(')) {
      const c = or();
      expect(')');
      return c;
    }
    const left = operand();
    const t = peek();
    if (accept('IS')) {
      const not = accept('NOT');
      expect('NULL');
      return { kind: 'null', arg: left, not, pos: t.pos };
    }
    const not = accept('NOT');
    if (not && !is('LIKE')) fail('expect', peek().pos, shown(peek()), 'LIKE');
    const op = peek();
    rejectUnsupported();
    if (!(op.kind === 'symbol' && ['=', '<>', '<', '<=', '>', '>='].includes(op.value)) && !is('LIKE')) fail('expect', op.pos, shown(op), '#compare');
    k++;
    const cmp: Condition = { kind: 'compare', op: op.value as Compare, left, right: operand(), pos: op.pos };
    return not ? { kind: 'not', arg: cmp } : cmp;
  }
  function and(): Condition {
    let c = basic();
    while (accept('AND')) c = { kind: 'and', left: c, right: basic() };
    return c;
  }
  function or(): Condition {
    let c = and();
    while (accept('OR')) c = { kind: 'or', left: c, right: and() };
    return c;
  }
  function item(): SelectItem {
    if (accept('*')) return { expr: null, alias: null };
    const expr = operand();
    if (accept('AS')) return { expr, alias: name('#name').value };
    return { expr, alias: null };
  }
  /** Nach Tabelle oder Bedingung: Wörter, die es in SQL gibt, hier aber nicht. */
  function rejectUnsupported(): void {
    const t = peek();
    if (t.kind === 'name' && UNSUPPORTED.has(t.value.toUpperCase())) fail('unsupported', t.pos, t.value.toUpperCase());
  }
  function tableRef(on: Condition | null): TableRef {
    const t = name('#table');
    if (accept('AS')) return { name: t.value, alias: name('#name').value, pos: t.pos, on };
    rejectUnsupported();
    if (peek().kind === 'name') return { name: t.value, alias: name('#name').value, pos: t.pos, on };
    return { name: t.value, alias: t.value, pos: t.pos, on };
  }

  const first = peek();
  if (first.kind === 'name' && WRITING.has(first.value.toUpperCase())) fail('readonly', first.pos, first.value.toUpperCase());
  expect('SELECT');
  const distinct = accept('DISTINCT');
  const items = [item()];
  while (accept(',')) items.push(item());
  expect('FROM');
  const from = [tableRef(null)];
  for (;;) {
    if (accept(',')) from.push(tableRef(null));
    else if (is('INNER') || is('JOIN')) {
      if (accept('INNER')) expect('JOIN');
      else k++;
      const t = tableRef(null);
      expect('ON');
      from.push({ ...t, on: or() });
    } else break;
  }
  const where = accept('WHERE') ? or() : null;
  const groupBy: ColumnRef[] = [];
  if (accept('GROUP')) {
    expect('BY');
    do groupBy.push(column());
    while (accept(','));
  }
  const having = accept('HAVING') ? or() : null;
  const orderBy: OrderItem[] = [];
  if (accept('ORDER')) {
    expect('BY');
    do {
      const expr = operand();
      const desc = accept('DESC');
      if (!desc) accept('ASC');
      orderBy.push({ expr, desc });
    } while (accept(','));
  }
  let limit: number | null = null;
  if (accept('LIMIT')) {
    const t = peek();
    if (t.kind !== 'number' || !/^\d+$/.test(t.value)) fail('expect', t.pos, shown(t), '#number');
    k++;
    limit = Number(t.value);
  }
  rejectUnsupported();
  accept(';');
  if (peek().kind !== 'end') fail('extra', peek().pos, shown(peek()));
  return { distinct, items, from, where, groupBy, having, orderBy, limit };
}
