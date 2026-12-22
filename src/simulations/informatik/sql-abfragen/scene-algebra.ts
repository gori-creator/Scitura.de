/** Ansicht „Relationenalgebra“: Operatorbaum mit Zeilenzahlen und Zwischenergebnissen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { algebraLabel, algebraText, conditionOperands, evalAlgebra, type AlgebraNode, type ColumnRef } from '../../../sim-core/info';
import { heading, measure, paragraph, text, type View } from './common';
import { DATABASES } from './data';
import { algebraCase, algebraTree, nodesOf, pairCount } from './model';
import { banner, grid, mainColor, titleRow, type Tone, type Tv } from './scene-parts';
import { drawTile } from './tiles';

export interface AlgebraState {
  id: string;
  /** Erst filtern, dann verbinden. */
  early: boolean;
  /** Pfad des gewählten Knotens ab der Wurzel. */
  path: string;
  hidden: boolean;
}

/** Gewählter Knoten; ein unbekannter Pfad fällt auf die Wurzel zurück. */
export function chosenNode(s: AlgebraState, lang: Tv['lang']): { path: string; node: AlgebraNode } {
  const all = nodesOf(algebraTree(algebraCase(s.id), s.early, lang));
  return all.find((n) => n.path === s.path) ?? all[0]!;
}

export function algebraMessage(v: Tv, s: AlgebraState): { text: string; tone: Tone } {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const c = algebraCase(s.id);
  const db = DATABASES[c.db][v.lang];
  const { node } = chosenNode(s, v.lang);
  const n = evalAlgebra(node, db).rows.length;
  const count = (x: AlgebraNode) => evalAlgebra(x, db).rows.length;
  if (node.op === 'table') return { text: v.tr('aTable', { t: node.name, n }), tone: 'info' };
  if (node.op === 'select') return { text: v.tr(n === 1 ? 'aSelectOne' : 'aSelect', { a: count(node.input), n }), tone: 'info' };
  if (node.op === 'project') return { text: v.tr('aProject', { n, c: node.columns.map((x) => x.name).join(', ') }), tone: 'info' };
  return { text: v.tr('aJoin', { a: count(node.left), b: count(node.right), p: count(node.left) * count(node.right), n }), tone: 'info' };
}

/** Vergleich der beiden Reihenfolgen: Zahl der Paare. */
export function algebraCompare(v: Tv, s: AlgebraState): string | null {
  const c = algebraCase(s.id);
  if (!c.early) return null;
  const db = DATABASES[c.db][v.lang];
  return v.tr('aCompare', { a: pairCount(c.late[v.lang], db), b: pairCount(c.early[v.lang], db) });
}

/** Alle Spalten, die im Baum genannt werden. */
function usedNames(tree: AlgebraNode): ColumnRef[] {
  return nodesOf(tree).flatMap(({ node }) => (node.op === 'project' ? [...node.columns] : conditionOperands(node.op === 'select' ? node.where : node.op === 'join' ? node.on : null).flatMap((o) => (o.kind === 'column' ? [o] : []))));
}

interface Placed {
  path: string;
  node: AlgebraNode;
  x: number;
  y: number;
}
/** Waagrechte Lage: Blätter gleichmäßig, Elternknoten in der Mitte darüber. */
function place(tree: AlgebraNode, r: Rect, rowH: number): Placed[] {
  const leaves = nodesOf(tree).filter((n) => n.node.op === 'table');
  const list: Placed[] = [];
  const go = (node: AlgebraNode, path: string, depth: number): number => {
    const inputs = node.op === 'table' ? [] : node.op === 'join' ? [node.left, node.right] : [node.input];
    const xs = inputs.map((n, i) => go(n, path + i, depth + 1));
    const x = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : r.x + ((leaves.findIndex((l) => l.path === path) + 0.5) * r.w) / leaves.length;
    list.push({ path, node, x, y: r.y + depth * rowH });
    return x;
  };
  go(tree, '', 0);
  return list;
}

export function drawAlgebra(v: View, r: Rect, s: AlgebraState): void {
  const c = algebraCase(s.id);
  const db = DATABASES[c.db][v.lang];
  const tree = algebraTree(c, s.early, v.lang);
  titleRow(v, c.label[v.lang], r.w);
  const g = v.g;
  const pad = 8;
  const full = r.w - 2 * pad;
  const chosen = chosenNode(s, v.lang);
  const boxH = 46;
  const depth = Math.max(...nodesOf(tree).map((n) => n.path.length));
  let y = 32;
  y += paragraph(v, algebraText(tree), pad + 2, y, full - 4, { size: v.compact ? 12.5 : 14.5, weight: 600, maxLines: 3 }) + 8;
  const area: Rect = v.compact ? { x: pad, y, w: full, h: 0 } : { x: pad, y: y + 6, w: 364, h: 0 };
  const rowH = v.compact ? boxH + 17 : Math.min(100, (r.h - y - 60) / (depth + 1));
  const nodes = place(tree, area, rowH);
  const at = (p: string) => nodes.find((n) => n.path === p)!;
  // Kanten mit der Zahl der Zeilen, die nach oben gehen
  for (const n of nodes) {
    if (!n.path) continue;
    const up = at(n.path.slice(0, -1));
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(n.x, n.y);
    g.lineTo(up.x, up.y + boxH);
    g.stroke();
    g.restore();
  }
  const widest = v.compact ? full / 2 - 6 : area.w / 2 - 8;
  for (const n of nodes) {
    const { symbol, sub } = algebraLabel(n.node);
    const count = evalAlgebra(n.node, db).rows.length;
    const rows = s.hidden ? '?' : v.tr(count === 1 ? 'aRowsOne' : 'aRows', { n: count });
    const on = n.path === chosen.path && !s.hidden;
    const table = n.node.op === 'table';
    const small = 12;
    const max = nodes.filter((q) => q.path.length === n.path.length).length > 1 ? widest : full * (v.compact ? 1 : 0.55);
    const w = Math.min(max, Math.max(96, measure(v, symbol, table ? 14 : 19, 700) + (sub ? measure(v, sub, small) + 6 : 0) + 22));
    const rr: Rect = { x: Math.max(area.x, Math.min(area.x + area.w - w, n.x - w / 2)), y: n.y, w, h: boxH };
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
    g.fillStyle = v.th.bg;
    g.fill();
    g.fillStyle = withAlpha(on ? mainColor(v) : table ? v.th.text : v.th.series[4]!, v.th.dark ? 0.25 : table ? 0.06 : 0.12);
    g.fill();
    g.strokeStyle = on ? mainColor(v) : withAlpha(v.th.text, 0.3);
    g.lineWidth = on ? 2.4 : 1;
    g.stroke();
    g.restore();
    const sw = measure(v, symbol, table ? 14 : 19, 700);
    const tw = sw + (sub ? 4 + Math.min(w - sw - 20, measure(v, sub, small)) : 0);
    const tx = rr.x + (w - tw) / 2;
    text(v, symbol, tx, rr.y + 17, { size: table ? 14 : 19, weight: 700, base: 'middle' });
    if (sub) {
      let label = sub;
      while (label.length > 3 && measure(v, label, small) > w - sw - 20) label = `${label.slice(0, -2)}…`;
      text(v, label, tx + sw + 4, rr.y + 21, { size: small, base: 'middle' });
    }
    text(v, rows, rr.x + w / 2, rr.y + 36, { size: 12, align: 'center', base: 'middle', color: v.th.muted });
    v.hit(`node-${n.path}`, rr, v.tr('aPick', { n: `${symbol} ${sub}`.trim() }));
  }
  const m = algebraMessage(v, s);
  const compare = s.hidden ? null : algebraCompare(v, s);
  const treeEnd = area.y + depth * rowH + boxH;
  const x = v.compact ? pad : pad + area.w + 20;
  const w = r.w - x - pad;
  let top = v.compact ? treeEnd + 8 : area.y;
  top += banner(v, x, top, w, m.text, m.tone, 40) + 8;
  if (s.hidden) {
    const room = r.h - top - 8;
    if (room > 60) drawTile(v, { x, y: top, w, h: Math.min(200, room) }, 'trichter', v.tr('aTile'));
    return;
  }
  const rel = evalAlgebra(chosen.node, db);
  // Nach dem Verbund wird es breit: nur Spalten zeigen, die im Baum vorkommen
  const used = usedNames(tree);
  const all = rel.columns.map((_, i) => i);
  const some = all.filter((i) => used.some((u) => u.name === rel.columns[i]!.name && (!u.table || u.table === rel.columns[i]!.table)));
  const pick = rel.columns.length > 5 && some.length ? some : all;
  const more = all.length - pick.length;
  heading(v, v.tr('aResult') + (more ? ` · ${v.tr(more === 1 ? 'tMoreColsOne' : 'tMoreCols', { n: more })}` : ''), x + 2, top + 12);
  top += 18;
  const twice = (n: string) => rel.columns.filter((q) => q.name === n).length > 1;
  const foot = compare ? (v.compact ? 40 : 44) : 6;
  top +=
    grid(
      v,
      x,
      top,
      w,
      pick.map((i) => rel.columns[i]!).map((q) => ({ name: twice(q.name) && q.table ? `${q.table}.${q.name}` : q.name })),
      rel.rows.map((q) => pick.map((i) => q.values[i]!)),
      { rowH: v.compact ? 18 : 21, size: v.compact ? 11.5 : 12, maxH: r.h - top - foot - 4 },
    ).h + 8;
  if (compare) top += paragraph(v, compare, x + 2, top, w - 4, { size: 12.5, weight: 600, maxLines: 2 }) + 6;
  const room = r.h - top - 8;
  if (room > 80) drawTile(v, { x, y: top, w, h: Math.min(180, room) }, 'trichter', room > 110 ? v.tr('aTile') : '');
}
