/**
 * Bäume zeichnen. Breite Bühne: Wurzel oben; schmale Bühne: Wurzel links und
 * Blätter untereinander, damit jede Beschriftung Platz hat. Beschriftungen
 * stehen nur in den Knoten, nie auf den Kanten.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';

export interface DrawNode {
  id: string;
  label: string;
  /** Umrandung und Füllung. */
  color?: string;
  thick?: boolean;
  dashed?: boolean;
  faded?: boolean;
  /** Kante vom Elternknoten gestrichelt und blass (abgeschnitten). */
  cut?: boolean;
  tap?: { id: string; label: string };
  children: DrawNode[];
}
export interface Placed {
  node: DrawNode;
  parent: Placed | null;
  depth: number;
  /** Lage quer zur Wachstumsrichtung in Blattbreiten. */
  slot: number;
}
/** Plätze verteilen: Blätter nebeneinander, Eltern mittig darüber. */
export function layoutTree(root: DrawNode): { items: Placed[]; leaves: number; depth: number } {
  const items: Placed[] = [];
  let next = 0;
  let deepest = 0;
  const go = (node: DrawNode, depth: number, parent: Placed | null): Placed => {
    const p: Placed = { node, parent, depth, slot: 0 };
    items.push(p);
    deepest = Math.max(deepest, depth);
    if (!node.children.length) p.slot = next++;
    else {
      const kids = node.children.map((c) => go(c, depth + 1, p));
      p.slot = (kids[0]!.slot + kids[kids.length - 1]!.slot) / 2;
    }
    return p;
  };
  go(root, 0, null);
  return { items, leaves: next, depth: deepest };
}

export interface TreeBoxes {
  /** Kasten je Knoten. */
  boxes: Map<string, Rect>;
  across: boolean;
}
/** Lage aller Kästen im Rechteck (ohne zu zeichnen). */
export function treeBoxes(root: DrawNode, r: Rect, across: boolean, levels = 0): TreeBoxes {
  const lay = layoutTree(root);
  const depth = Math.max(lay.depth, levels) + 1;
  const main = across ? r.w : r.h;
  const cross = across ? r.h : r.w;
  const step = Math.min(across ? 92 : 96, main / depth);
  const slot = Math.min(across ? 44 : 72, cross / lay.leaves);
  const w = Math.max(20, Math.min(34, (across ? step : slot) - 4));
  // Bei vielen Blättern rücken die Kästen eng, dürfen sich aber nie berühren
  const h = Math.min(28, Math.max(14, (across ? slot : step) - 4), (across ? slot : step) - 1);
  const start = (cross - slot * lay.leaves) / 2;
  const boxes = new Map<string, Rect>();
  for (const p of lay.items) {
    const a = (p.depth + 0.5) * step;
    const b = start + (p.slot + 0.5) * slot;
    const cx = r.x + (across ? a : b);
    const cy = r.y + (across ? b : a);
    boxes.set(p.node.id, { x: cx - w / 2, y: cy - h / 2, w, h });
  }
  return { boxes, across };
}

export function drawTree(v: View, r: Rect, root: DrawNode, o: { across?: boolean; levels?: number } = {}): TreeBoxes {
  const g = v.g;
  const th = v.th;
  const result = treeBoxes(root, r, o.across ?? v.compact, o.levels);
  const { boxes, across } = result;
  const { items } = layoutTree(root);
  for (const p of items) {
    if (!p.parent) continue;
    const a = boxes.get(p.parent.node.id)!;
    const b = boxes.get(p.node.id)!;
    g.save();
    g.strokeStyle = withAlpha(th.text, p.node.cut ? 0.25 : 0.5);
    g.lineWidth = 1.5;
    g.setLineDash(p.node.cut ? [3, 4] : []);
    g.beginPath();
    if (across) {
      g.moveTo(a.x + a.w, a.y + a.h / 2);
      g.lineTo(b.x, b.y + b.h / 2);
    } else {
      g.moveTo(a.x + a.w / 2, a.y + a.h);
      g.lineTo(b.x + b.w / 2, b.y);
    }
    g.stroke();
    g.restore();
  }
  for (const { node } of items) {
    const b = boxes.get(node.id)!;
    const color = node.color ?? withAlpha(th.text, 0.55);
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, Math.min(8, b.h / 2));
    g.fillStyle = th.bg;
    g.fill();
    if (node.color && !node.faded) {
      g.fillStyle = withAlpha(color, th.dark ? 0.32 : 0.17);
      g.fill();
    }
    g.strokeStyle = node.faded ? withAlpha(th.text, 0.3) : color;
    g.lineWidth = node.thick ? 3 : 1.5;
    g.setLineDash(node.dashed ? [4, 3] : []);
    g.stroke();
    g.restore();
    text(v, node.label, b.x + b.w / 2, b.y + b.h / 2 + 0.5, { size: b.w < 26 ? 12 : 13.5, weight: 700, align: 'center', base: 'middle', color: node.faded ? th.muted : undefined });
    if (node.tap) v.hit(node.tap.id, { x: b.x - 4, y: b.y - 3, w: b.w + 8, h: b.h + 6 }, node.tap.label);
  }
  return result;
}
