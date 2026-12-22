/**
 * Von der Wahrheitstafel zur Schaltung: disjunktive Normalform, Vereinfachung
 * (Quine und McCluskey), Blöcke im KV-Diagramm, Umbau in NAND-Gatter und
 * automatische Anordnung.
 */
import { GRID_H, GRID_W, INPUT_NAMES, inputsOf, nodeSize, outputsOf, type Circuit, type CircuitNode, type NodeType } from './logic';

/**
 * UND-Term: je Eingang 1 (nicht verneint), 0 (verneint) oder `null` (kommt
 * nicht vor). Ein Term ohne Eingänge ist immer 1.
 */
export type Term = (0 | 1 | null)[];

export const termSize = (t: Term): number => t.filter((v) => v !== null).length;

/** Zeilen (Nummern), in denen der Term 1 ist. */
export function termRows(t: Term): number[] {
  const n = t.length;
  return Array.from({ length: 1 << n }, (_, k) => k).filter((k) => t.every((v, i) => v === null || v === ((k >> (n - 1 - i)) & 1)));
}

export function termText(t: Term, and = ' ∧ '): string {
  const parts = t.flatMap((v, i) => (v === null ? [] : [v === 1 ? INPUT_NAMES[i]! : `¬${INPUT_NAMES[i]}`]));
  return parts.length ? parts.join(and) : '1';
}

/** Terme mit ODER verbunden; mehrteilige Terme in Klammern. */
export function termsText(terms: readonly Term[]): string {
  if (!terms.length) return '0';
  return terms.map((t) => (terms.length > 1 && termSize(t) > 1 ? `(${termText(t)})` : termText(t))).join(' ∨ ');
}

/** Ergebnisspalte einer Liste von Termen. */
export function termsTable(terms: readonly Term[], n: number): (0 | 1)[] {
  const out: (0 | 1)[] = Array.from({ length: 1 << n }, () => 0);
  for (const t of terms) for (const k of termRows(t)) out[k] = 1;
  return out;
}

/** Zahl der Eingänge zu einer Ergebnisspalte. */
export const varsOf = (table: readonly unknown[]): number => Math.round(Math.log2(table.length));

/** Disjunktive Normalform: ein vollständiger Term je Zeile mit 1. */
export function dnf(table: readonly (0 | 1)[]): Term[] {
  const n = varsOf(table);
  return table.flatMap((v, k) => (v ? [Array.from({ length: n }, (_, i) => ((k >> (n - 1 - i)) & 1) as 0 | 1)] : []));
}

const key = (t: Term) => t.map((v) => (v === null ? '-' : v)).join('');

/** Alle Primterme (größte Blöcke, die nur Einsen enthalten). */
export function primeTerms(table: readonly (0 | 1)[]): Term[] {
  let layer = new Map(dnf(table).map((t) => [key(t), t]));
  const primes = new Map<string, Term>();
  while (layer.size) {
    const next = new Map<string, Term>();
    const used = new Set<string>();
    const list = [...layer.values()];
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i]!;
        const b = list[j]!;
        const diff = a.flatMap((v, k) => (v !== b[k] ? [k] : []));
        if (diff.length !== 1 || a[diff[0]!] === null || b[diff[0]!] === null) continue;
        const t = a.map((v, k) => (k === diff[0] ? null : v)) as Term;
        next.set(key(t), t);
        used.add(key(a)).add(key(b));
      }
    for (const [k, t] of layer) if (!used.has(k)) primes.set(k, t);
    layer = next;
  }
  return [...primes.values()].sort((a, b) => termSize(a) - termSize(b) || termRows(a)[0]! - termRows(b)[0]!);
}

/**
 * Kleinste Überdeckung: möglichst wenige Terme, bei Gleichstand möglichst
 * wenige Eingänge. Vollständige Suche (höchstens 4 Eingänge).
 */
export function minimize(table: readonly (0 | 1)[]): Term[] {
  const ones = table.flatMap((v, k) => (v ? [k] : []));
  if (!ones.length) return [];
  const primes = primeTerms(table).map((t) => ({ t, rows: new Set(termRows(t)) }));
  let best: Term[] | null = null;
  let bestCost = Infinity;
  const cost = (ts: Term[]) => ts.length * 100 + ts.reduce((a, t) => a + termSize(t), 0);
  const go = (chosen: Term[], open: number[]): void => {
    if (best && cost(chosen) >= bestCost) return;
    if (!open.length) {
      best = chosen;
      bestCost = cost(chosen);
      return;
    }
    // die Eins mit den wenigsten passenden Blöcken zuerst
    let pick = open[0]!;
    let few = Infinity;
    for (const o of open) {
      const c = primes.filter((p) => p.rows.has(o)).length;
      if (c < few) {
        few = c;
        pick = o;
      }
    }
    for (const p of primes)
      if (p.rows.has(pick))
        go(
          [...chosen, p.t],
          open.filter((o) => !p.rows.has(o)),
        );
  };
  go([], ones);
  // Reihenfolge wie von Hand: nach A, B, C, D, erst ohne, dann mit Verneinung
  const rank = (t: Term) => t.map((v) => (v === 1 ? 0 : v === 0 ? 1 : 2)).join('');
  return (best ?? []).slice().sort((a, b) => (rank(a) < rank(b) ? -1 : 1));
}

/* --------------------------- KV-Diagramm ------------------------------ */

const GRAY1 = [0, 1];
const GRAY2 = [0, 1, 3, 2];

/** Aufbau des KV-Diagramms: Zeile und Spalte in der Reihenfolge 00, 01, 11, 10. */
export function kvLayout(n: number): { rows: number; cols: number; rowVars: string; colVars: string; rowCodes: string[]; colCodes: string[]; cell(r: number, c: number): number } {
  const rowBits = n >= 4 ? 2 : 1;
  const colBits = n - rowBits;
  const rg = rowBits === 2 ? GRAY2 : GRAY1;
  const cg = colBits === 2 ? GRAY2 : GRAY1;
  const names = INPUT_NAMES.slice(0, n);
  return {
    rows: rg.length,
    cols: cg.length,
    rowVars: names.slice(0, rowBits).join(''),
    colVars: names.slice(rowBits).join(''),
    rowCodes: rg.map((v) => v.toString(2).padStart(rowBits, '0')),
    colCodes: cg.map((v) => v.toString(2).padStart(colBits, '0')),
    cell: (r, c) => (rg[r]! << colBits) | cg[c]!,
  };
}

/** Block eines Terms im KV-Diagramm als Rechtecke (am Rand umlaufende Blöcke werden geteilt). */
export function kvBlocks(t: Term): { r: number; c: number; h: number; w: number; open: { l: boolean; r: boolean; t: boolean; b: boolean } }[] {
  const kv = kvLayout(t.length);
  const rows = new Set(termRows(t));
  const rs = Array.from({ length: kv.rows }, (_, r) => r).filter((r) => Array.from({ length: kv.cols }, (_, c) => c).some((c) => rows.has(kv.cell(r, c))));
  const cs = Array.from({ length: kv.cols }, (_, c) => c).filter((c) => rows.has(kv.cell(rs[0]!, c)));
  const runs = (list: number[], size: number) => {
    const wrap = list.length === 2 && size === 4 && list[0] === 0 && list[1] === 3;
    return wrap
      ? [
          { at: 0, len: 1, before: true, after: false },
          { at: 3, len: 1, before: false, after: true },
        ]
      : [{ at: list[0]!, len: list.length, before: false, after: false }];
  };
  return runs(rs, kv.rows).flatMap((a) => runs(cs, kv.cols).map((b) => ({ r: a.at, c: b.at, h: a.len, w: b.len, open: { t: a.before, b: a.after, l: b.before, r: b.after } })));
}

/* ------------------------- Schaltung erzeugen ------------------------- */

/**
 * Schaltung zu Termen: Schalter, NICHT-Gatter, UND-Gatter, ODER-Gatter, Lampe.
 * Terme mit nur einem Eingang brauchen kein UND, ein einzelner Term kein
 * ODER; mehr als vier Terme laufen über zwei ODER-Stufen. Bei konstantem
 * Ergebnis (immer 0 oder immer 1) bleibt die Lampe unverbunden.
 * Die Höhe richtet sich nach dem Inhalt und kann größer sein als `GRID_H`.
 */
export function circuitFromTerms(terms: readonly Term[], n: number): Circuit {
  const nodes: CircuitNode[] = [];
  const add = (type: NodeType, x: number, y: number, src: (number | null)[]) => nodes.push({ type, x, y, src }) - 1;
  const constant = !terms.length || terms.some((t) => termSize(t) === 0);
  const hs = terms.map((t) => (termSize(t) > 1 ? Math.max(3, termSize(t)) : 2));
  const total = constant ? 0 : hs.reduce((a, h) => a + h + 1, -1);
  const height = Math.max(n * 3 + (n - 1), total, 6);
  const inStep = Math.max(3, Math.floor((height - 2) / Math.max(1, n)));
  const inTop = Math.round((height - (inStep * (n - 1) + 2)) / 2);
  const inY = Array.from({ length: n }, (_, i) => inTop + i * inStep);
  const ins = inY.map((y) => add('in', 0, y, []));
  if (constant) {
    add('out', GRID_W - 2, Math.round(height / 2 - 1), [null]);
    return { nodes };
  }
  const neg = ins.map((s, i) => (terms.some((t) => t[i] === 0) ? add('not', 4, Math.min(height - 2, inY[i]! + 1), [s]) : null));
  let y = Math.round((height - total) / 2);
  const mids: number[] = [];
  const outs = terms.map((t, k) => {
    const src = t.flatMap((v, i) => (v === null ? [] : [v === 1 ? ins[i]! : neg[i]!]));
    const at = y;
    y += hs[k]! + 1;
    mids.push(at + hs[k]! / 2);
    return src.length === 1 ? src[0]! : add('and', 10, at, src);
  });
  const mean = (a: number[]) => a.reduce((x, v) => x + v, 0) / a.length;
  let last: number;
  let mid: number;
  if (outs.length <= 4) {
    mid = mean(mids);
    last = outs.length === 1 ? outs[0]! : add('or', 16, Math.max(0, Math.round(mid - Math.max(3, outs.length) / 2)), outs);
  } else {
    const firsts: number[] = [];
    const fm: number[] = [];
    for (let i = 0; i < outs.length; i += 4) {
      const gr = outs.slice(i, i + 4);
      const m = mean(mids.slice(i, i + 4));
      firsts.push(gr.length === 1 ? gr[0]! : add('or', 15, Math.round(m - Math.max(3, gr.length) / 2), gr));
      fm.push(m);
    }
    mid = mean(fm);
    last = add('or', 19, Math.round(mid - Math.max(3, firsts.length) / 2), firsts);
  }
  const m = nodes[last]!;
  add('out', GRID_W - 2, Math.round((m.type === 'in' ? mid : m.y + nodeSize(m).h / 2) - 1), [last]);
  return { nodes };
}

/** Passt die Schaltung auf die Arbeitsfläche des Editors? */
export function fitsGrid(c: Circuit): boolean {
  return c.nodes.every((n) => n.x >= 0 && n.y >= 0 && n.x + nodeSize(n).w <= GRID_W && n.y + nodeSize(n).h <= GRID_H);
}

/** Zahl der Gatter einer Term-Schaltung (NICHT, UND, ODER) ohne sie zu bauen. */
export function termGateCount(terms: readonly Term[], n: number): { not: number; and: number; or: number; total: number } {
  const constant = !terms.length || terms.some((t) => termSize(t) === 0);
  if (constant) return { not: 0, and: 0, or: 0, total: 0 };
  // Ein Gatter mit mehreren Eingängen zählt als eines
  const not = Array.from({ length: n }, (_, i) => terms.some((t) => t[i] === 0)).filter(Boolean).length;
  const and = terms.filter((t) => termSize(t) > 1).length;
  const or = terms.length > 1 ? 1 : 0;
  return { not, and, or, total: not + and + or };
}

/** Enthält die Schaltung nur NAND-Gatter? */
export function onlyNand(c: Circuit): boolean {
  return c.nodes.every((n) => n.type === 'in' || n.type === 'out' || n.type === 'nand');
}

/** Stimmt die Ergebnisspalte des ersten Ausgangs? Liefert die falschen Zeilen, `null` = noch kein Vergleich möglich. */
export function compareTable(c: Circuit, table: readonly (0 | 1)[], column: readonly (0 | 1 | null)[] | null): number[] | null {
  if (!column || !outputsOf(c).length || 1 << inputsOf(c).length !== table.length) return null;
  return table.flatMap((v, k) => (column[k] === v ? [] : [k]));
}
