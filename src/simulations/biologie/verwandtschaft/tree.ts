/** Zeichnet einen liegenden Stammbaum mit Zeitachse: Zeit läuft nach rechts, Blätter enden bei heute. */
import { withAlpha } from '../../../sim-core';
import type { BioView } from '../../../sim-core/bio';
import { isLeaf, type Node } from './model';

export interface Point {
  x: number;
  y: number;
}

/** Orte aller Knoten: Blätter bekommen `leafY`, innere Knoten die Mitte ihrer Kinder */
export function layoutTree(root: Node, leafY: (id: string) => number, xOf: (age: number) => number): Map<string, Point> {
  const map = new Map<string, Point>();
  const walk = (n: Node): number => {
    const y = isLeaf(n) ? leafY(n.id) : n.children!.map(walk).reduce((a, b) => a + b, 0) / n.children!.length;
    map.set(n.id, { x: xOf(n.age), y });
    return y;
  };
  walk(root);
  return map;
}

/** Weg eines Astes: senkrecht vom Vorfahren, mit rundem Knick, waagerecht zum Kind */
export function branchPath(g: CanvasRenderingContext2D, p: Point, c: Point, radius = 16): void {
  const dy = c.y - p.y;
  const r = Math.min(radius, Math.abs(dy), Math.max(0, c.x - p.x));
  g.moveTo(p.x, p.y);
  if (r > 0.5) {
    g.lineTo(p.x, c.y - Math.sign(dy) * r);
    g.quadraticCurveTo(p.x, c.y, p.x + r, c.y);
  } else g.lineTo(p.x, c.y);
  g.lineTo(c.x, c.y);
}

export interface TreeStyle {
  /** Kinder mit leuchtendem Ast (Ast vom Vorfahren zu diesem Kind) */
  glow?: ReadonlySet<string>;
  glowColor?: string;
  color?: string;
  width?: number;
  /** Länge des Stamms links der Wurzel */
  stem?: number;
}

export function drawBranches(v: BioView, root: Node, pos: Map<string, Point>, o: TreeStyle = {}): void {
  const g = v.g;
  const color = o.color ?? withAlpha(v.th.text, v.th.dark ? 0.55 : 0.5);
  const width = o.width ?? 4;
  const glow = o.glowColor ?? v.th.series[3]!;
  const edges: [Point, Point, boolean][] = [];
  const walk = (n: Node): void => {
    for (const c of n.children ?? []) {
      edges.push([pos.get(n.id)!, pos.get(c.id)!, !!o.glow?.has(c.id)]);
      walk(c);
    }
  };
  walk(root);
  const top = pos.get(root.id)!;
  const stem = { x: top.x - (o.stem ?? 18), y: top.y };
  edges.unshift([stem, top, !!o.glow?.has(root.id)]);
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const lit of [false, true])
    for (const [p, c, on] of edges) {
      if (on !== lit) continue;
      g.beginPath();
      branchPath(g, p, c);
      if (on) {
        g.strokeStyle = withAlpha(glow, v.th.dark ? 0.35 : 0.28);
        g.lineWidth = width + 8;
        g.stroke();
        g.strokeStyle = glow;
        g.lineWidth = width + 1;
      } else {
        g.strokeStyle = color;
        g.lineWidth = width;
      }
      g.stroke();
    }
  g.restore();
}

/** Punkt auf dem Weg p → c (0 = Vorfahr, 1 = Kind), nach Länge gemessen */
export function alongBranch(p: Point, c: Point, t: number): Point {
  const a = Math.abs(c.y - p.y);
  const b = Math.abs(c.x - p.x);
  const s = t * (a + b);
  return s <= a ? { x: p.x, y: p.y + Math.sign(c.y - p.y) * s } : { x: p.x + (s - a), y: c.y };
}

export function nodeDot(v: BioView, p: Point, r: number, color: string, ring = false): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(p.x, p.y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#141b26' : '#ffffff';
  g.fill();
  g.lineWidth = 2.4;
  g.strokeStyle = color;
  g.stroke();
  if (ring) {
    g.beginPath();
    g.arc(p.x, p.y, r + 5, 0, Math.PI * 2);
    g.lineWidth = 2;
    g.strokeStyle = withAlpha(color, 0.45);
    g.stroke();
  }
  g.restore();
}
