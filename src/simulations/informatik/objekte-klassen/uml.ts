/**
 * Karten wie in der UML: Klassen mit eckigen Ecken und drei Feldern, Objekte
 * mit runden Ecken und unterstrichenem Namen. Dazu Linien mit Raute und Dreieck.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { mainColor, warmColor } from './parts';

type Point = readonly [number, number];
/** Größte Schrift, bei der `s` in die Breite passt (nie unter 11 px). */
export function fit(v: View, s: string, w: number, size: number, weight: number | string = 400, mono = true): number {
  let z = size;
  while (z > 11 && measure(v, s, z, weight, mono) > w) z -= 0.5;
  return z;
}
export const LINE = 18;
/** Höhe einer Klassenkarte mit so vielen Zeilen. */
export const classH = (attrs: number, methods: number, line = LINE): number => 26 + Math.max(1, attrs) * line + 8 + Math.max(1, methods) * line + 8;
export const objectH = (rows: number, line = LINE): number => 26 + rows * line + 8;

export interface ClassCard {
  name: string;
  attrs: readonly string[];
  methods: readonly string[];
  /** Hervorgehobene Methode, sonst -1. */
  method?: number;
  active?: boolean;
  dim?: boolean;
  line?: number;
}
/** Zeichnet die Klassenkarte und gibt die Flächen der Methodenzeilen zurück. */
export function drawClass(v: View, r: Rect, c: ClassCard): Rect[] {
  const g = v.g;
  const line = c.line ?? LINE;
  const ink = withAlpha(v.th.text, c.dim ? 0.35 : 0.75);
  const color = c.dim ? v.th.muted : v.th.text;
  g.save();
  g.fillStyle = c.active ? withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.12) : withAlpha(v.th.text, v.th.dark ? 0.04 : 0.02);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.26 : 0.14);
  g.fillRect(r.x, r.y, r.w, 25);
  g.strokeStyle = c.active ? mainColor(v) : ink;
  g.lineWidth = c.active ? 2.4 : 1.4;
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.lineWidth = 1.2;
  const mid = r.y + 26 + Math.max(1, c.attrs.length) * line + 5;
  g.beginPath();
  g.moveTo(r.x, r.y + 25);
  g.lineTo(r.x + r.w, r.y + 25);
  g.moveTo(r.x, mid);
  g.lineTo(r.x + r.w, mid);
  g.stroke();
  g.restore();
  text(v, c.name, r.x + r.w / 2, r.y + 13, { size: fit(v, c.name, r.w - 10, 14, 700), weight: 700, mono: true, align: 'center', base: 'middle', color });
  const row = (s: string, y: number, bold = false) => text(v, s, r.x + 7, y, { size: fit(v, s, r.w - 14, 13, bold ? 700 : 400), weight: bold ? 700 : 400, mono: true, base: 'middle', color });
  c.attrs.forEach((s, i) => row(s, r.y + 27 + (i + 0.5) * line));
  if (!c.attrs.length) row('–', r.y + 27 + line / 2);
  const rows = c.methods.map((s, i) => {
    const y = mid + 2 + i * line;
    if (i === c.method) {
      g.save();
      g.fillStyle = withAlpha(warmColor(v), v.th.dark ? 0.34 : 0.22);
      g.fillRect(r.x + 1.5, y, r.w - 3, line);
      g.restore();
    }
    row(s, y + line / 2, i === c.method);
    return { x: r.x, y, w: r.w, h: line };
  });
  if (!c.methods.length) row('–', mid + 2 + line / 2);
  return rows;
}

/** Klasse nur mit Namen (Attribute und Methoden ausgeblendet). */
export function drawNameBox(v: View, r: Rect, name: string, size: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.26 : 0.14);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.strokeStyle = withAlpha(v.th.text, 0.75);
  g.lineWidth = 1.6;
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.restore();
  text(v, name, r.x + r.w / 2, r.y + r.h / 2, { size: fit(v, name, r.w - 8, size, 700), weight: 700, mono: true, align: 'center', base: 'middle' });
}

export interface ObjectCard {
  /** Name und Klasse, zum Beispiel `sonne: Kreis`. */
  title: string;
  rows: readonly { name: string; value: string; old?: string; fresh?: boolean; note?: string }[];
  active?: boolean;
  dim?: boolean;
  dashed?: boolean;
  line?: number;
  /** Attribute in Spalten (spart Höhe auf dem Handy). */
  cols?: number;
  /** Ohne Unterstrich (kein Objekt, sondern ein Knopf). */
  plain?: boolean;
  /** Zweite Zeile unter dem Namen (nur ohne Attribute). */
  sub?: { text: string; color?: string };
}
export function drawObject(v: View, r: Rect, o: ObjectCard): void {
  const g = v.g;
  const line = o.line ?? LINE;
  g.save();
  g.globalAlpha = o.dim ? 0.55 : 1;
  roundRect(g, r.x, r.y, r.w, r.h, 11);
  g.fillStyle = o.active ? withAlpha(mainColor(v), v.th.dark ? 0.24 : 0.11) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  g.fill();
  g.strokeStyle = o.active ? mainColor(v) : withAlpha(v.th.text, 0.5);
  g.lineWidth = o.active ? 2.4 : 1.3;
  g.setLineDash(o.dashed ? [5, 4] : []);
  g.stroke();
  g.setLineDash([]);
  if (o.rows.length) {
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(r.x, r.y + 25);
    g.lineTo(r.x + r.w, r.y + 25);
    g.stroke();
  }
  const headY = o.rows.length ? r.y + 13 : r.y + r.h / 2 - (o.sub ? 9 : 0);
  const size = fit(v, o.title, r.w - 14, 13.5, 700);
  text(v, o.title, r.x + r.w / 2, headY, { size, weight: 700, mono: true, align: 'center', base: 'middle' });
  const tw = measure(v, o.title, size, 700, true);
  g.beginPath();
  g.moveTo(r.x + (r.w - tw) / 2, headY + 8);
  g.lineTo(r.x + (r.w + tw) / 2, headY + 8);
  g.lineWidth = 1.2;
  g.strokeStyle = v.th.text;
  if (!o.plain) g.stroke();
  if (o.sub) text(v, o.sub.text, r.x + r.w / 2, r.y + r.h - 12, { size: fit(v, o.sub.text, r.w - 8, 12, 600, false), weight: 600, align: 'center', base: 'middle', color: o.sub.color });
  const cols = o.cols ?? 1;
  const cw = r.w / cols;
  o.rows.forEach((q, i) => {
    const y = r.y + 27 + (Math.floor(i / cols) + 0.5) * line;
    const label = `${q.name} = `;
    const mark = q.fresh ? '• ' : '';
    // Reicht der Platz nicht für „alt → neu“, steht nur der neue Wert da
    const both = `${q.old} → ${q.value}`;
    const now = q.fresh && q.old !== undefined && measure(v, mark + label + both, 11, 700, true) <= cw - 16 ? both : q.value;
    const s = fit(v, mark + label + now + (q.note ? `  ${q.note}` : ''), cw - 16, 13);
    let x = r.x + (i % cols) * cw + 8;
    const put = (part: string, bold: boolean, color?: string) => {
      text(v, part, x, y, { size: s, mono: true, weight: bold ? 700 : 400, base: 'middle', color });
      x += measure(v, part, s, bold ? 700 : 400, true);
    };
    put(mark + label, false);
    put(now, !!q.fresh, q.fresh ? warmColor(v) : undefined);
    if (q.note) text(v, q.note, r.x + r.w - 8, y, { size: Math.min(s, 11.5), base: 'middle', align: 'right', color: v.th.muted });
  });
  g.restore();
}

/* ---------------- Linien ---------------- */
export interface LineStyle {
  color?: string;
  width?: number;
  dashed?: boolean;
  /** Zeichen am Ende. */
  end?: 'none' | 'arrow' | 'triangle';
  /** Zeichen am Anfang. */
  start?: 'none' | 'open' | 'filled';
}
export function drawLine(v: View, pts: readonly Point[], o: LineStyle = {}): void {
  const g = v.g;
  const color = o.color ?? withAlpha(v.th.text, 0.7);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = o.width ?? 1.6;
  g.lineJoin = 'round';
  g.setLineDash(o.dashed ? [5, 4] : []);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.setLineDash([]);
  const tip = (p: Point, q: Point, shape: 'arrow' | 'triangle' | 'open' | 'filled') => {
    const a = Math.atan2(p[1] - q[1], p[0] - q[0]);
    g.save();
    g.translate(p[0], p[1]);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, 0);
    if (shape === 'arrow') {
      g.lineTo(-9, -4.5);
      g.lineTo(-9, 4.5);
    } else if (shape === 'triangle') {
      g.lineTo(-13, -8);
      g.lineTo(-13, 8);
    } else {
      g.lineTo(-10, -6);
      g.lineTo(-20, 0);
      g.lineTo(-10, 6);
    }
    g.closePath();
    // Hohle Zeichen decken die Linie darunter ab
    g.fillStyle = shape === 'triangle' || shape === 'open' ? v.th.bg : color;
    g.fill();
    g.stroke();
    g.restore();
  };
  if (o.end === 'arrow' || o.end === 'triangle') tip(pts[pts.length - 1]!, pts[pts.length - 2]!, o.end);
  if (o.start === 'open' || o.start === 'filled') tip(pts[0]!, pts[1]!, o.start);
  g.restore();
}
