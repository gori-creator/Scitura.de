/** Bausteine der Zeichnungen: Reihe von Feldplätzen, Knoten der Liste, Pfeile. */
import { drawArrowHead, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { mainColor } from './parts';

export interface CellLook {
  /** Inhalt; leer = nicht belegt. */
  value: string;
  color?: string;
  /** Inhalt zählt nicht mehr (alte Kopie, hinter dem Ende). */
  stale?: boolean;
  thick?: boolean;
  tap?: { id: string; label: string };
}

/** Reihe von Plätzen mit Index darunter. Gibt die Rechtecke der Plätze zurück. */
export function cellRow(v: View, r: Rect, cells: readonly CellLook[], o: { max?: number } = {}): Rect[] {
  const g = v.g;
  const w = Math.min(o.max ?? 62, r.w / Math.max(1, cells.length));
  const x0 = r.x + (r.w - w * cells.length) / 2;
  const h = r.h - 20;
  return cells.map((c, i) => {
    const box: Rect = { x: x0 + i * w, y: r.y, w, h };
    const col = c.color ?? withAlpha(v.th.text, 0.35);
    g.save();
    roundRect(g, box.x + 1.5, box.y, w - 3, h, 6);
    g.fillStyle = c.color ? withAlpha(c.color, v.th.dark ? 0.3 : 0.17) : withAlpha(v.th.text, c.value && !c.stale ? 0.06 : 0.02);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = c.thick ? 2.6 : 1.2;
    g.setLineDash(c.stale || !c.value ? [4, 3] : []);
    g.stroke();
    g.restore();
    text(v, c.value, box.x + w / 2, box.y + h / 2 + 1, { size: w < 40 ? 14 : 17, weight: 700, align: 'center', base: 'middle', mono: true, color: c.stale ? v.th.muted : undefined });
    text(v, String(i), box.x + w / 2, box.y + h + 15, { size: 12, align: 'center', color: v.th.muted });
    if (c.tap) v.hit(c.tap.id, { x: box.x, y: box.y - 6, w, h: h + 26 }, c.tap.label);
    return box;
  });
}

/** Beschrifteter Zeiger von oben auf einen Platz. */
export function marker(v: View, x: number, y: number, label: string, color = mainColor(v)): void {
  text(v, label, x, y - 17, { size: 13, weight: 700, align: 'center', color, mono: true });
  line(v, [x, y - 13], [x, y - 1], color);
}

type Pt = readonly [number, number];
export function line(v: View, a: Pt, b: Pt, color: string, width = 2): void {
  const g = v.g;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0] - Math.cos(ang) * 5, b[1] - Math.sin(ang) * 5);
  g.stroke();
  g.restore();
  drawArrowHead(g, b[0], b[1], ang, 9, color);
}
/** Gebogener Pfeil über zwei Stützpunkte. */
export function curve(v: View, a: Pt, c1: Pt, c2: Pt, b: Pt, color: string, width = 2, dash: number[] = []): void {
  const g = v.g;
  const ang = Math.atan2(b[1] - c2[1], b[0] - c2[0]);
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], b[0] - Math.cos(ang) * 5, b[1] - Math.sin(ang) * 5);
  g.stroke();
  g.restore();
  drawArrowHead(g, b[0], b[1], ang, 9, color);
}

/** Knoten: links der Wert, rechts der Zeiger. Gibt die Mitte des Zeigerteils zurück. */
export function nodeBox(v: View, r: Rect, value: string, o: { color: string; none: boolean; faded: boolean }): Pt {
  const g = v.g;
  const split = r.x + r.w * 0.6;
  const mid: Pt = [(split + r.x + r.w) / 2, r.y + r.h / 2];
  g.save();
  if (o.faded) g.globalAlpha = 0.55;
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  g.fillStyle = withAlpha(o.color, v.th.dark ? 0.28 : 0.15);
  g.fill();
  g.strokeStyle = o.color;
  g.lineWidth = 1.8;
  g.setLineDash(o.faded ? [5, 4] : []);
  g.stroke();
  g.beginPath();
  g.moveTo(split, r.y);
  g.lineTo(split, r.y + r.h);
  if (o.none) {
    // Schrägstrich: Zeiger auf keinen Knoten (None)
    g.moveTo(split, r.y + r.h);
    g.lineTo(r.x + r.w, r.y);
  }
  g.stroke();
  if (!o.none) {
    g.setLineDash([]);
    g.fillStyle = v.th.text;
    g.beginPath();
    g.arc(mid[0], mid[1], 3, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  text(v, value, (r.x + split) / 2, r.y + r.h / 2 + 1, { size: r.w < 60 ? 14 : 17, weight: 700, align: 'center', base: 'middle', mono: true, color: o.faded ? v.th.muted : undefined });
  return mid;
}
