/** Baum zeichnen: Knoten nach Inorder nebeneinander, Ebenen untereinander, freie Plätze gestrichelt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { mainColor, okColor, warmColor } from './parts';
import { at, freeSlots, height, size, traverse, type Path, type Tree } from './tree';

export interface NodeLook {
  color?: string;
  thick?: boolean;
  faded?: boolean;
  /** Kleine Zahl rechts oben (Nummer des Besuchs). */
  badge?: string;
  tap?: { id: string; label?: string };
}
export interface TreeOptions {
  look?: (path: Path) => NodeLook;
  /** Freie Plätze zeigen; Rückgabe `null` lässt den Platz weg. */
  slot?: (path: Path) => { color?: string; label?: string; thick?: boolean; tap?: { id: string; label?: string } } | null;
  /** Hervorgehobener Weg von der Wurzel zu diesem Platz. */
  way?: Path;
  /** Platz für so viele Ebenen lassen, damit der Baum nicht springt. */
  levels?: number;
  /** Platz für so viele Werte lassen. */
  room?: number;
  /** Beschriftung der Ebenen am linken Rand. */
  ruler?: (level: number) => string;
}

/** Zeichnet den Baum in das Rechteck. */
export function drawTree(v: View, r: Rect, t: Tree, o: TreeOptions = {}): void {
  const g = v.g;
  const left = o.ruler ? 26 : 0;
  const n = size(t);
  const depth = Math.max(o.levels ?? 0, height(t) + (o.slot ? 1 : 0), 1);
  const cols = 2 * Math.max(n, o.room ?? 0, 1) + 1;
  const dx = Math.min(38, (r.w - left) / cols);
  const rowH = Math.min(70, r.h / depth);
  const rad = Math.max(11, Math.min(21, rowH * 0.4, dx * 1.05));
  const x0 = r.x + left + (r.w - left - dx * (2 * n + 1)) / 2;
  /** Spalte jedes Knotens und jedes freien Platzes. */
  const col = new Map<Path, number>();
  traverse(t, 'in').forEach((p, i) => col.set(p, 2 * i + 1));
  freeSlots(t).forEach((p, i) => col.set(p, 2 * i));
  const pos = (p: Path) => ({ x: x0 + (col.get(p)! + 0.5) * dx, y: r.y + (p.length + 0.5) * rowH });

  if (o.ruler)
    // Leerer Baum: die Ebenen schon zeigen, damit klar ist, wo gleich etwas wächst
    for (let i = 0; i < (height(t) || depth); i++) {
      const y = r.y + (i + 0.5) * rowH;
      text(v, o.ruler(i + 1), r.x + 8, y, { size: 12, weight: 700, base: 'middle', color: v.th.muted });
      g.save();
      g.strokeStyle = withAlpha(v.th.text, 0.12);
      g.setLineDash([3, 4]);
      g.beginPath();
      g.moveTo(r.x + left, y);
      g.lineTo(r.x + r.w, y);
      g.stroke();
      g.restore();
    }

  const edge = (p: Path, color: string, width: number, dash: number[]) => {
    const a = pos(p.slice(0, -1));
    const b = pos(p);
    g.save();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.restore();
  };
  const onWay = (p: Path) => o.way !== undefined && p.length > 0 && o.way.startsWith(p);
  const nodes = traverse(t, 'pre');
  const slots = o.slot ? freeSlots(t).flatMap((p) => (o.slot!(p) ? [{ p, s: o.slot!(p)! }] : [])) : [];
  for (const { p } of slots) if (p) edge(p, onWay(p) ? warmColor(v) : withAlpha(v.th.text, 0.25), onWay(p) ? 3 : 1.2, [4, 4]);
  for (const p of nodes) if (p) edge(p, onWay(p) ? warmColor(v) : withAlpha(v.th.text, o.look?.(p).faded ? 0.2 : 0.5), onWay(p) ? 3.4 : 1.8, []);

  const touch = (p: Path, tap?: { id: string; label?: string }) => {
    if (!tap) return;
    const c = pos(p);
    // Größer als der Kreis; bei Überlappung entscheidet die nächste Mitte
    const s = Math.max(50, 2 * rad + 6);
    v.hit(tap.id, { x: c.x - s / 2, y: c.y - s / 2, w: s, h: s }, tap.label);
  };
  const disc = (p: Path, radius: number, color: string, thick: boolean, dash: number[], fill: string) => {
    const c = pos(p);
    g.save();
    g.beginPath();
    g.arc(c.x, c.y, radius, 0, Math.PI * 2);
    // Erst deckend, damit die Kanten nicht durchscheinen
    g.fillStyle = v.th.bg;
    g.fill();
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = thick ? 3 : 1.6;
    g.setLineDash(dash);
    g.stroke();
    g.restore();
    return c;
  };
  for (const { p, s } of slots) {
    const c = disc(p, Math.max(9, rad * 0.72), s.color ?? withAlpha(v.th.text, 0.4), s.thick ?? false, s.thick ? [] : [4, 3], withAlpha(s.color ?? v.th.text, s.color ? 0.2 : 0.03));
    text(v, s.label ?? '+', c.x, c.y + 1, { size: 14, weight: 700, align: 'center', base: 'middle', color: s.color ?? v.th.muted });
    touch(p, s.tap);
  }
  for (const p of nodes) {
    const look = o.look?.(p) ?? {};
    const faded = look.faded ?? false;
    const color = faded ? withAlpha(v.th.text, 0.3) : (look.color ?? mainColor(v));
    const c = disc(p, rad, color, look.thick ?? false, faded ? [4, 3] : [], faded ? withAlpha(v.th.text, 0.04) : withAlpha(color, v.th.dark ? 0.32 : 0.16));
    text(v, at(t, p)!.label, c.x, c.y + 1, { size: rad < 15 ? 12.5 : 16, weight: 700, align: 'center', base: 'middle', mono: true, color: faded ? v.th.muted : undefined });
    if (look.badge) {
      const b = { x: c.x + rad * 0.85, y: c.y - rad * 0.85 };
      g.save();
      g.beginPath();
      g.arc(b.x, b.y, 9, 0, Math.PI * 2);
      g.fillStyle = v.th.bg;
      g.fill();
      g.strokeStyle = okColor(v);
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
      text(v, look.badge, b.x, b.y + 0.5, { size: 11, weight: 700, align: 'center', base: 'middle', color: okColor(v) });
    }
    touch(p, look.tap);
  }
}
/** Werte in Kästchen nebeneinander (Zahlenfolge, Ausgabe). Gibt die Höhe zurück. */
export function valueRow(v: View, r: { x: number; y: number; w: number }, items: readonly { label: string; color?: string; thick?: boolean; open?: boolean }[], max = 38): number {
  const g = v.g;
  const w = Math.min(max, r.w / Math.max(1, items.length));
  items.forEach((it, i) => {
    const x = r.x + i * w;
    const color = it.color ?? withAlpha(v.th.text, 0.35);
    g.save();
    g.beginPath();
    g.rect(x + 1.5, r.y, w - 3, 28);
    g.fillStyle = it.color ? withAlpha(it.color, 0.16) : withAlpha(v.th.text, 0.03);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = it.thick ? 2.6 : 1.1;
    g.setLineDash(it.open ? [3, 3] : []);
    g.stroke();
    g.restore();
    text(v, it.label, x + w / 2, r.y + 15, { size: w < 30 ? 12 : 14, weight: 700, align: 'center', base: 'middle', mono: true, color: it.open ? v.th.muted : undefined });
  });
  return 28;
}
