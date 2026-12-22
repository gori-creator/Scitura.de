/** Abfragen und Bedingungen wieder als Text schreiben. */
import type { Condition, Operand, Query, SqlValue } from './types';

export const sqlLiteral = (v: SqlValue): string => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${v.replace(/'/g, "''")}'`);

export function operandText(o: Operand): string {
  if (o.kind === 'value') return sqlLiteral(o.value);
  if (o.kind === 'column') return o.table ? `${o.table}.${o.name}` : o.name;
  return `${o.fn}(${o.arg ? operandText(o.arg) : '*'})`;
}

/** Bedingung als SQL oder mit den Zeichen der Logik (∧, ∨, ¬). */
export function conditionText(c: Condition, math = false): string {
  const inner = (x: Condition, parent: 'and' | 'not'): string => {
    const s = conditionText(x, math);
    return x.kind === 'or' || (parent === 'not' && x.kind !== 'not') ? `(${s})` : s;
  };
  const sign = { '<>': '≠', '<=': '≤', '>=': '≥' } as Record<string, string>;
  switch (c.kind) {
    case 'compare':
      return `${operandText(c.left)} ${math ? (sign[c.op] ?? c.op) : c.op} ${operandText(c.right)}`;
    case 'null':
      return `${operandText(c.arg)} IS ${c.not ? 'NOT ' : ''}NULL`;
    case 'not':
      return `${math ? '¬' : 'NOT '}${inner(c.arg, 'not')}`;
    case 'and':
      return `${inner(c.left, 'and')} ${math ? '∧' : 'AND'} ${inner(c.right, 'and')}`;
    default:
      return `${conditionText(c.left, math)} ${math ? '∨' : 'OR'} ${conditionText(c.right, math)}`;
  }
}

/** Abfrage in Zeilen, je Klausel eine. */
export function queryLines(q: Query): string[] {
  const lines = [`SELECT ${q.distinct ? 'DISTINCT ' : ''}${q.items.map((x) => (x.expr ? operandText(x.expr) + (x.alias ? ` AS ${x.alias}` : '') : '*')).join(', ')}`];
  q.from.forEach((t, i) => {
    const name = t.name + (t.alias !== t.name ? ` ${t.alias}` : '');
    if (!i) lines.push(`FROM ${name}`);
    else if (t.on) lines.push(`JOIN ${name} ON ${conditionText(t.on)}`);
    else lines[lines.length - 1] += `, ${name}`;
  });
  if (q.where) lines.push(`WHERE ${conditionText(q.where)}`);
  if (q.groupBy.length) lines.push(`GROUP BY ${q.groupBy.map(operandText).join(', ')}`);
  if (q.having) lines.push(`HAVING ${conditionText(q.having)}`);
  if (q.orderBy.length) lines.push(`ORDER BY ${q.orderBy.map((o) => operandText(o.expr) + (o.desc ? ' DESC' : '')).join(', ')}`);
  if (q.limit !== null) lines.push(`LIMIT ${q.limit}`);
  return lines;
}
