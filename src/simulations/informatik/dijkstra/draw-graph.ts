/** Graph zeichnen: Kanten (auch Pfeile), Gewichte, Knoten; dazu Tabelle der Abstände und Kästchenreihe. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { edgeName, letter, type Edge, type Graph, type Table } from './graph';
import { mainColor, okColor, warmColor } from './parts';

export interface NodeLook {
  color?: string;
  thick?: boolean;
  faded?: boolean;
  /** Kleine Zahl rechts oben. */
  badge?: string;
  badgeColor?: string;
  /** Kleiner Text unter dem Knoten. */
  note?: string;
  tap?: { id: string; label: string };
}
export interface EdgeLook {
  color?: string;
  thick?: boolean;
  faded?: boolean;
  dashed?: boolean;
  /** Zeichen neben dem Gewicht, z. B. ✓. */
  mark?: string;
  /** Text statt des Gewichts. */
  label?: string;
  tap?: { id: string; label: string };
}
export interface GraphOptions {
  node?: (k: number) => NodeLook;
  edge?: (i: number) => EdgeLook;
  /** Radius der Knoten. */
  rad?: number;
  /** Rand für Beschriftungen unter den Knoten. */
  foot?: number;
}
interface Curve {
  from: { x: number; y: number };
  to: { x: number; y: number };
  ctrl: { x: number; y: number };
}
/** Punkt auf der quadratischen Kurve. */
const along = (c: Curve, t: number) => {
  const u = 1 - t;
  return { x: u * u * c.from.x + 2 * u * t * c.ctrl.x + t * t * c.to.x, y: u * u * c.from.y + 2 * u * t * c.ctrl.y + t * t * c.to.y };
};
/** Abstand der Biegung: Gegenpfeile dürfen nicht aufeinanderliegen. */
function bend(g: Graph, i: number): number {
  const e = g.edges[i]!;
  if (g.directed) return g.edges.some((f) => f.a === e.b && f.b === e.a) ? 26 : 0;
  return 0;
}

export function drawGraph(v: View, r: Rect, graph: Graph, o: GraphOptions = {}): void {
  const g = v.g;
  const rad = o.rad ?? 18;
  const pad = rad + 5;
  const foot = o.foot ?? 0;
  const pos = (k: number) => ({ x: r.x + pad + graph.at[k]!.x * (r.w - 2 * pad), y: r.y + pad + graph.at[k]!.y * (r.h - 2 * pad - foot) });
  const curve = (e: Edge, i: number): Curve => {
    const from = pos(e.a);
    const to = pos(e.b);
    const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    const d = bend(graph, i);
    return { from, to, ctrl: { x: (from.x + to.x) / 2 - ((to.y - from.y) / len) * d, y: (from.y + to.y) / 2 + ((to.x - from.x) / len) * d } };
  };
  graph.edges.forEach((e, i) => {
    const look = o.edge?.(i) ?? {};
    const c = curve(e, i);
    const color = look.color ?? withAlpha(v.th.text, look.faded ? 0.22 : 0.55);
    g.save();
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = look.thick ? 4.5 : 2;
    g.setLineDash(look.dashed ? [6, 5] : []);
    g.beginPath();
    g.moveTo(c.from.x, c.from.y);
    g.quadraticCurveTo(c.ctrl.x, c.ctrl.y, c.to.x, c.to.y);
    g.stroke();
    if (graph.directed) {
      // Spitze am Rand des Zielknotens
      let t = 1;
      while (t > 0.5 && Math.hypot(along(c, t).x - c.to.x, along(c, t).y - c.to.y) < rad + 2) t -= 0.01;
      const tip = along(c, t);
      const back = along(c, t - 0.06);
      const a = Math.atan2(tip.y - back.y, tip.x - back.x);
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(tip.x, tip.y);
      g.lineTo(tip.x - 13 * Math.cos(a - 0.42), tip.y - 13 * Math.sin(a - 0.42));
      g.lineTo(tip.x - 13 * Math.cos(a + 0.42), tip.y - 13 * Math.sin(a + 0.42));
      g.closePath();
      g.fill();
    }
    g.restore();
  });
  // Gewichte über den Kanten, damit keine Linie durch die Zahl läuft
  graph.edges.forEach((e, i) => {
    const look = o.edge?.(i) ?? {};
    const m = along(curve(e, i), 0.5);
    if (graph.weighted) {
      const s = (look.mark ?? '') + (look.label ?? String(e.w).replace('-', '−'));
      const w = 12 + s.length * 9;
      g.save();
      g.beginPath();
      g.rect(m.x - w / 2, m.y - 11, w, 22);
      g.fillStyle = v.th.bg;
      g.fill();
      g.strokeStyle = look.color ?? withAlpha(v.th.text, look.faded ? 0.2 : 0.35);
      g.lineWidth = look.thick ? 2 : 1;
      g.stroke();
      g.restore();
      text(v, s, m.x, m.y + 1, { size: 14, weight: 700, mono: true, align: 'center', base: 'middle', color: look.faded ? v.th.muted : look.color });
    }
    if (look.tap) v.hit(look.tap.id, { x: m.x - 25, y: m.y - 25, w: 50, h: 50 }, look.tap.label);
  });
  for (let k = 0; k < graph.n; k++) {
    const look = o.node?.(k) ?? {};
    const c = pos(k);
    const color = look.faded ? withAlpha(v.th.text, 0.4) : (look.color ?? mainColor(v));
    g.save();
    g.beginPath();
    g.arc(c.x, c.y, rad, 0, Math.PI * 2);
    g.fillStyle = v.th.bg;
    g.fill();
    g.fillStyle = look.faded ? withAlpha(v.th.text, 0.04) : withAlpha(color, v.th.dark ? 0.32 : 0.18);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = look.thick ? 3.4 : 1.7;
    g.setLineDash(look.faded ? [4, 3] : []);
    g.stroke();
    g.restore();
    text(v, letter(k), c.x, c.y + 1, { size: 16, weight: 700, align: 'center', base: 'middle' });
    if (look.note) {
      // Kleiner Untergrund, damit keine Kante durch den Namen läuft
      const nw = measure(v, look.note, 12) + 6;
      g.save();
      g.fillStyle = v.th.bg;
      g.fillRect(c.x - nw / 2, c.y + rad + 3, nw, 13);
      g.restore();
    }
    if (look.note) text(v, look.note, c.x, c.y + rad + 13, { size: 12, align: 'center', color: v.th.muted });
    if (look.badge) {
      const b = { x: c.x + rad * 0.9, y: c.y - rad * 0.9 };
      const bc = look.badgeColor ?? warmColor(v);
      g.save();
      g.beginPath();
      g.arc(b.x, b.y, 10, 0, Math.PI * 2);
      g.fillStyle = v.th.bg;
      g.fill();
      g.strokeStyle = bc;
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
      text(v, look.badge, b.x, b.y + 0.5, { size: 12, weight: 700, align: 'center', base: 'middle', color: bc });
    }
    if (look.tap) v.hit(look.tap.id, { x: c.x - 26, y: c.y - 26, w: 52, h: 52 }, look.tap.label);
  }
}

/** Abstand als Text; noch unbekannt ist ∞. */
export const distText = (d: number): string => (d === Infinity ? '∞' : String(d).replace('-', '−'));
export interface TableLook {
  /** Knoten, dessen Abstand gerade geprüft wird. */
  focus?: number | null;
  active?: number | null;
  hidden?: boolean;
  /** Vorgänger-Zellen zum Antippen. */
  mark?: number | null;
}
/** Tabelle mit Abstand und Vorgänger: breit eine Zeile je Knoten, schmal eine Spalte je Knoten. Gibt die Höhe zurück. */
export function drawTable(v: View, x: number, y: number, w: number, t: Table, o: TableLook = {}): number {
  const g = v.g;
  const n = t.dist.length;
  const tall = !v.compact;
  const heads = [v.tr('cNode'), v.tr('cDist'), v.tr('cPrev'), v.tr('cDone')];
  const headW = tall ? 0 : 66;
  const headH = tall ? 24 : 0;
  // Breit: Spalten nach Länge der Überschrift („Vorgänger“ braucht mehr als „Knoten“)
  const share = [0.2, 0.29, 0.33, 0.18];
  const colW = (k: number) => (tall ? w * share[k]! : (w - headW) / n);
  const colX = (k: number) => share.slice(0, k).reduce((a, b) => a + b, 0) * w;
  const ch = tall ? 23 : 25;
  heads.forEach((s, k) => (tall ? text(v, s, x + colX(k) + colW(k) / 2, y + 15, { size: 12, weight: 600, align: 'center', color: v.th.muted }) : text(v, s, x, y + k * ch + ch / 2, { size: 11.5, weight: 600, base: 'middle', color: v.th.muted })));
  for (let k = 0; k < n; k++) {
    const known = !o.hidden;
    const color = !known ? undefined : o.active === k ? warmColor(v) : o.focus === k ? mainColor(v) : t.done[k] ? okColor(v) : undefined;
    const prev = t.prev[k];
    const cells = [letter(k), known ? distText(t.dist[k]!) : '?', !known ? '?' : prev === null || prev === undefined ? '–' : letter(prev), known && t.done[k] ? '✓' : ''];
    cells.forEach((s, c) => {
      const cw = colW(tall ? c : k);
      const cx = tall ? x + colX(c) : x + headW + k * cw;
      const cy = tall ? y + headH + k * ch : y + c * ch;
      const strong = o.mark === k && c === 2;
      g.save();
      g.beginPath();
      g.rect(cx + 1, cy + 1, cw - 2, ch - 2);
      g.fillStyle = color ? withAlpha(color, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, 0.03);
      g.fill();
      g.strokeStyle = strong ? warmColor(v) : (color ?? withAlpha(v.th.text, 0.18));
      g.lineWidth = strong ? 2.6 : 1;
      g.stroke();
      g.restore();
      text(v, s, cx + cw / 2, cy + ch / 2 + 1, { size: 14, weight: c === 0 || strong ? 700 : 500, mono: c > 0, align: 'center', base: 'middle' });
    });
  }
  return tall ? headH + n * ch : 4 * ch;
}
/** Kästchen nebeneinander (Schlange, Stapel, Reihenfolge). */
export function boxes(v: View, x: number, y: number, w: number, items: readonly { label: string; sub?: string; color?: string; thick?: boolean }[], places: number, max = 38): void {
  const g = v.g;
  const bw = Math.min(max, w / Math.max(1, places));
  for (let i = 0; i < places; i++) {
    const it = items[i];
    g.save();
    g.beginPath();
    g.rect(x + i * bw + 1.5, y, bw - 3, 30);
    g.fillStyle = it ? withAlpha(it.color ?? mainColor(v), v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, 0.02);
    g.fill();
    g.strokeStyle = it ? (it.color ?? mainColor(v)) : withAlpha(v.th.text, 0.2);
    g.setLineDash(it ? [] : [3, 3]);
    g.lineWidth = it?.thick ? 2.8 : 1.2;
    g.stroke();
    g.restore();
    if (it?.sub) text(v, it.sub, x + i * bw + bw / 2, y + 42, { size: 12, mono: true, align: 'center', color: v.th.muted });
    if (it) text(v, it.label, x + i * bw + bw / 2, y + 16, { size: 15, weight: 700, mono: true, align: 'center', base: 'middle' });
  }
}
export { edgeName };
