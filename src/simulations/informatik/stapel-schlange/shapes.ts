/** Bausteine der Zeichnungen: Stapel, Schlange, Feldplätze, Knoten, Pfeile. */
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

/** Ein Wert in Stapel oder Schlange. */
export interface Item {
  label: string;
  color?: string;
  thick?: boolean;
  tap?: { id: string; label: string };
}
function block(v: View, b: Rect, it: Item, size: number): void {
  const g = v.g;
  const col = it.color ?? mainColor(v);
  g.save();
  roundRect(g, b.x, b.y, b.w, b.h, 6);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.3 : 0.16);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = it.thick ? 2.8 : 1.4;
  g.stroke();
  g.restore();
  text(v, it.label, b.x + b.w / 2, b.y + b.h / 2 + 1, { size, weight: 700, align: 'center', base: 'middle', mono: true });
}
/** Offener Behälter: Stapel (oben offen) oder Schlange (links und rechts offen). */
function walls(v: View, r: Rect, vertical: boolean): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 2.4;
  g.lineJoin = 'round';
  g.beginPath();
  if (vertical) {
    g.moveTo(r.x, r.y);
    g.lineTo(r.x, r.y + r.h);
    g.lineTo(r.x + r.w, r.y + r.h);
    g.lineTo(r.x + r.w, r.y);
  } else {
    g.moveTo(r.x, r.y);
    g.lineTo(r.x + r.w, r.y);
    g.moveTo(r.x, r.y + r.h);
    g.lineTo(r.x + r.w, r.y + r.h);
  }
  g.stroke();
  g.fillStyle = withAlpha(v.th.text, 0.025);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
}
/** Stapel; der letzte Eintrag liegt oben. Gibt das Rechteck des obersten Werts zurück. */
export function drawStack(v: View, r: Rect, items: readonly Item[], cap: number): Rect {
  walls(v, r, true);
  const h = (r.h - 4) / Math.max(cap, items.length);
  let top: Rect = { x: r.x, y: r.y + r.h, w: r.w, h: 0 };
  items.forEach((it, i) => {
    const b: Rect = { x: r.x + 5, y: r.y + r.h - 3 - (i + 1) * h + 1, w: r.w - 10, h: h - 2.5 };
    block(v, b, it, Math.max(11, Math.min(17, h * 0.55)));
    if (it.tap) v.hit(it.tap.id, { x: r.x, y: b.y - 1, w: r.w, h }, it.tap.label);
    top = b;
  });
  return top;
}
/** Schlange; der erste Eintrag steht vorn, also links. */
export function drawQueue(v: View, r: Rect, items: readonly Item[], cap: number): void {
  walls(v, r, false);
  const w = r.w / Math.max(cap, items.length);
  items.forEach((it, i) => {
    const b: Rect = { x: r.x + i * w + 1.5, y: r.y + 5, w: w - 3, h: r.h - 10 };
    block(v, b, it, Math.max(11, Math.min(17, w * 0.36)));
    if (it.tap) v.hit(it.tap.id, { x: r.x + i * w, y: r.y, w, h: r.h }, it.tap.label);
  });
}
/** Eine der vier Formen des Bilds: Kreis, Quadrat, Dreieck, Raute. */
export function drawShape(v: View, id: string, x: number, y: number, s: number, faded = false): void {
  const g = v.g;
  const i = 'abcd'.indexOf(id);
  const col = v.th.series[i] ?? v.th.text;
  g.save();
  if (faded) g.globalAlpha = 0.45;
  g.fillStyle = withAlpha(col, 0.45);
  g.strokeStyle = col;
  g.lineWidth = 2;
  g.beginPath();
  if (i === 0) g.arc(x, y, s, 0, Math.PI * 2);
  else if (i === 1) g.rect(x - s * 0.9, y - s * 0.9, s * 1.8, s * 1.8);
  else if (i === 2) {
    g.moveTo(x, y - s);
    g.lineTo(x + s, y + s * 0.85);
    g.lineTo(x - s, y + s * 0.85);
    g.closePath();
  } else {
    g.moveTo(x, y - s * 1.1);
    g.lineTo(x + s * 0.85, y);
    g.lineTo(x, y + s * 1.1);
    g.lineTo(x - s * 0.85, y);
    g.closePath();
  }
  g.fill();
  g.stroke();
  g.restore();
}
