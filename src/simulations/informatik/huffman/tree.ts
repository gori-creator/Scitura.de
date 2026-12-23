/** Zeichnet Codebäume: wachsende Bäume der Warteschlange und fertige Codes. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { showSymbol, type Code, type Node } from './huffman';
import { deepColor, mainColor, warmColor } from './parts';

/** Knoten zum Zeichnen; anders als beim Huffman-Baum darf ein Kind fehlen oder ein innerer Knoten ein Zeichen tragen. */
export interface Shape {
  id: number;
  /** Anzahl; `null` wird nicht angezeigt. */
  n: number | null;
  s?: string;
  left?: Shape;
  right?: Shape;
}
/** Baum zu einem beliebigen Code: Jedes Zeichen sitzt am Ende seines Weges. */
export function codeTree(code: Code): Shape {
  let id = 0;
  const root: Shape = { id: id++, n: null };
  for (const [s, bits] of code) {
    let at = root;
    for (const b of bits) at = b === '0' ? (at.left ??= { id: id++, n: null }) : (at.right ??= { id: id++, n: null });
    at.s = s;
  }
  return root;
}
const kids = (x: Shape): Shape[] => [x.left, x.right].filter((k) => k !== undefined);
export const height = (x: Shape): number => Math.max(0, ...kids(x).map((k) => height(k) + 1));
const width = (x: Shape): number =>
  Math.max(
    1,
    kids(x).reduce((sum, k) => sum + width(k), 0),
  );

export interface TreeOptions {
  /** Ebenen, für die Platz bleibt (damit nichts springt). */
  levels: number;
  /** `true`: Blätter unten in einer Reihe, sonst Wurzel oben. */
  fromBelow: boolean;
  /** Hervorgehobener Weg von der Wurzel, zum Beispiel „01“. */
  path?: string;
  selected?: number | null;
  /** Wurzeln lassen sich antippen. */
  tappable?: boolean;
}
interface Placed {
  node: Shape;
  x: number;
  y: number;
}
export function drawTrees(v: View, r: Rect, trees: readonly Shape[], o: TreeOptions): void {
  if (r.w < 60 || r.h < 60) return;
  const total = trees.reduce((sum, t) => sum + width(t), 0);
  const slot = r.w / Math.max(total, 1);
  const bw = Math.max(16, Math.min(40, slot - 5));
  const bh = o.fromBelow ? 40 : 26;
  const rad = Math.max(8, Math.min(15, slot * 0.42));
  const top = r.y + Math.max(rad, bh / 2) + 1;
  const base = r.y + r.h - bh / 2 - 1;
  const step = Math.min(64, (base - top) / Math.max(1, o.levels));
  let used = 0;
  // Erst alle Kanten, dann die Knoten darüber
  const nodes: (() => void)[] = [];
  /** Setzt erst die Kinder, dann den Knoten darüber. */
  const draw = (node: Shape, depth: number, way: string): Placed => {
    const from = used;
    const lit = o.path !== undefined && o.path.startsWith(way);
    const parts = kids(node).map((k) => draw(k, depth + 1, way + (k === node.left ? '0' : '1')));
    if (!parts.length) used++;
    const x = parts.length === 2 ? (parts[0]!.x + parts[1]!.x) / 2 : r.x + ((from + used) / 2) * slot;
    const y = o.fromBelow ? base - height(node) * step : top + depth * step;
    for (const p of parts) {
      const bit = p.node === node.left ? 0 : 1;
      drawEdge(v, { x, y }, p, bit, lit && o.path![way.length] === String(bit));
    }
    nodes.push(() => drawNode(v, node, x, y, node.s !== undefined ? { w: bw, h: bh } : null, rad, lit && o.path!.length >= way.length, o.selected === node.id));
    return { node, x, y };
  };
  for (const tree of trees) {
    const from = used;
    const at = draw(tree, 0, '');
    const w = (used - from) * slot;
    // Die ganze Breite des Baumes gehört zur Tippfläche
    if (o.tappable) v.hit(`n${tree.id}`, { x: r.x + from * slot, y: at.y - 26, w, h: Math.max(52, base + bh / 2 - at.y + 26) }, v.tr('treeLabel', { s: symbolsOf(tree).map(showSymbol).join(' '), n: tree.n ?? 0 }));
  }
  nodes.forEach((f) => f());
}
export const symbolsOf = (x: Shape | Node): string[] => [...(x.s === undefined ? [] : [x.s]), ...[x.left, x.right].flatMap((k) => (k ? symbolsOf(k) : []))];

function drawEdge(v: View, a: { x: number; y: number }, b: { x: number; y: number }, bit: number, lit: boolean): void {
  const g = v.g;
  g.save();
  g.strokeStyle = lit ? warmColor(v) : withAlpha(bit ? deepColor(v) : mainColor(v), 0.75);
  g.lineWidth = lit ? 5 : 2;
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(b.x, b.y);
  g.stroke();
  const [mx, my] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
  // Untergrund, damit die Ziffer auf der Kante lesbar bleibt
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.arc(mx, my, 7.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  text(v, String(bit), mx, my + 0.5, { size: 13, weight: 700, align: 'center', base: 'middle', color: lit ? warmColor(v) : bit ? deepColor(v) : mainColor(v) });
}

function drawNode(v: View, node: Shape, x: number, y: number, box: { w: number; h: number } | null, rad: number, lit: boolean, selected: boolean): void {
  const g = v.g;
  g.save();
  if (box) roundRect(g, x - box.w / 2, y - box.h / 2, box.w, box.h, 7);
  else {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
  }
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(selected || lit ? warmColor(v) : mainColor(v), v.th.dark ? 0.3 : 0.14);
  g.fill();
  g.strokeStyle = selected || lit ? warmColor(v) : withAlpha(v.th.text, 0.45);
  g.lineWidth = selected ? 3.5 : lit ? 2.5 : 1.3;
  g.stroke();
  g.restore();
  const small = (box?.w ?? 40) < 24;
  if (!box) {
    if (node.n !== null) text(v, String(node.n), x, y + 0.5, { size: rad < 12 ? 11 : 13, weight: 700, align: 'center', base: 'middle' });
  } else if (node.n === null) text(v, showSymbol(node.s!), x, y + 0.5, { size: small ? 13 : 15, weight: 700, align: 'center', base: 'middle' });
  else {
    text(v, showSymbol(node.s!), x, y - 8, { size: small ? 13 : 16, weight: 700, align: 'center', base: 'middle' });
    text(v, String(node.n), x, y + 10, { size: 12.5, align: 'center', base: 'middle' });
  }
}
