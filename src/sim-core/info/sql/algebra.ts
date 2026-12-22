/** Relationenalgebra: Selektion σ, Projektion π, Verbund ⋈ und Kreuzprodukt × als Baum. */
import { conditionText } from './text';
import { columnIndex, findTable, joinRelations, truth } from './run';
import { fail, type ColumnRef, type Condition, type Database, type Relation, type ResultRow } from './types';

export type AlgebraNode =
  { op: 'table'; name: string } | { op: 'select'; where: Condition; input: AlgebraNode } | { op: 'project'; columns: readonly ColumnRef[]; input: AlgebraNode } | { op: 'join'; on: Condition | null; left: AlgebraNode; right: AlgebraNode };

/** Wertet den Baum aus; wie in der Mengenlehre gibt es keine doppelten Zeilen. */
export function evalAlgebra(n: AlgebraNode, db: Database): Relation {
  switch (n.op) {
    case 'table': {
      const t = findTable(db, n.name) ?? fail('table', 0, n.name);
      return { columns: t.columns.map((c) => ({ table: t.name, name: c.name })), rows: t.rows.map((values, i) => ({ values, source: [i] })) };
    }
    case 'select': {
      const r = evalAlgebra(n.input, db);
      return { columns: r.columns, rows: r.rows.filter((row) => truth(n.where, (o) => (o.kind === 'value' ? o.value : o.kind === 'column' ? row.values[columnIndex(r.columns, o)]! : fail('aggregate', o.pos))) === true) };
    }
    case 'project': {
      const r = evalAlgebra(n.input, db);
      const idx = n.columns.map((c) => columnIndex(r.columns, c));
      const seen = new Set<string>();
      const rows: ResultRow[] = [];
      for (const row of r.rows) {
        const values = idx.map((i) => row.values[i]!);
        const key = JSON.stringify(values);
        if (seen.has(key)) continue;
        seen.add(key);
        rows.push({ values, source: row.source });
      }
      return { columns: idx.map((i) => r.columns[i]!), rows };
    }
    default:
      return joinRelations(evalAlgebra(n.left, db), evalAlgebra(n.right, db), n.on);
  }
}

const refText = (c: ColumnRef) => (c.table ? `${c.table}.${c.name}` : c.name);

/** Beschriftung eines Knotens: Zeichen und tiefgestellter Teil. */
export function algebraLabel(n: AlgebraNode): { symbol: string; sub: string } {
  if (n.op === 'table') return { symbol: n.name, sub: '' };
  if (n.op === 'select') return { symbol: 'σ', sub: conditionText(n.where, true) };
  if (n.op === 'project') return { symbol: 'π', sub: n.columns.map(refText).join(', ') };
  return n.on ? { symbol: '⋈', sub: conditionText(n.on, true) } : { symbol: '×', sub: '' };
}

/** Ausdruck in einer Zeile; der Index steht in eckigen Klammern. */
export function algebraText(n: AlgebraNode): string {
  const { symbol, sub } = algebraLabel(n);
  if (n.op === 'table') return symbol;
  if (n.op === 'join') {
    const side = (x: AlgebraNode) => (x.op === 'join' ? `(${algebraText(x)})` : algebraText(x));
    return `${side(n.left)} ${symbol}${sub ? `[${sub}]` : ''} ${side(n.right)}`;
  }
  return `${symbol}[${sub}](${algebraText(n.input)})`;
}

export const algebraInputs = (n: AlgebraNode): AlgebraNode[] => (n.op === 'table' ? [] : n.op === 'join' ? [n.left, n.right] : [n.input]);
