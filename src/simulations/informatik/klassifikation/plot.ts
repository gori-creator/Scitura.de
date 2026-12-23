/**
 * Streudiagramm, Zeichen der Klassen, Legende und Konfusionsmatrix. Beschriftungen
 * stehen immer außerhalb der Zeichenfläche, nie auf Punkten oder Linien.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, measure, text, type View } from './common';
import type { Features, Matrix, Point } from './model';

/** Form je Klasse: Kreis (A) und Quadrat (B), Raute für Mittelpunkte. */
export type Shape = 'circle' | 'square';
export const shapeOf = (cls: number): Shape => (cls === 0 ? 'circle' : 'square');

export interface MarkOptions {
  shape: Shape;
  color: string;
  size?: number;
  /** Nur Umriss (Testbeispiel bzw. noch nicht im Training). */
  hollow?: boolean;
  /** Falsch eingeordnet: Kreuz darüber. */
  wrong?: boolean;
  selected?: boolean;
}

export function mark(v: View, x: number, y: number, o: MarkOptions): void {
  const g = v.g;
  const s = o.size ?? 5;
  g.save();
  g.lineWidth = 1.8;
  g.strokeStyle = o.color;
  g.fillStyle = o.hollow ? withAlpha(o.color, 0.08) : o.color;
  g.beginPath();
  if (o.shape === 'circle') g.arc(x, y, s, 0, Math.PI * 2);
  else g.rect(x - s * 0.9, y - s * 0.9, s * 1.8, s * 1.8);
  g.fill();
  g.stroke();
  if (o.wrong) {
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.2;
    const k = s + 2.5;
    g.beginPath();
    g.moveTo(x - k, y - k);
    g.lineTo(x + k, y + k);
    g.moveTo(x + k, y - k);
    g.lineTo(x - k, y + k);
    g.stroke();
  }
  if (o.selected) {
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y, s + 6, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

/** Mittelpunkt einer Klasse: große Raute in der Klassenfarbe mit Rand. */
export function diamond(v: View, x: number, y: number, color: string, shape: Shape, s = 10): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(x, y - s);
  g.lineTo(x + s, y);
  g.lineTo(x, y + s);
  g.lineTo(x - s, y);
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.lineWidth = s / 4;
  g.strokeStyle = v.th.text;
  g.stroke();
  g.restore();
  mark(v, x, y, { shape, color: v.th.bg, size: s * 0.3 });
}

export interface LegendItem {
  label: string;
  draw: (v: View, x: number, y: number) => void;
}

/** Legende mit Zeilenumbruch; gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, items: readonly LegendItem[], o: { paint?: boolean } = {}): number {
  let cx = x;
  let cy = y;
  const rowH = 18;
  for (const it of items) {
    const width = 18 + measure(v, it.label, 12) + 14;
    if (cx > x && cx + width - 14 > x + w) {
      cx = x;
      cy += rowH;
    }
    if (o.paint !== false) {
      it.draw(v, cx + 7, cy + rowH / 2);
      text(v, it.label, cx + 18, cy + rowH / 2, { size: 12, base: 'middle', color: v.th.muted });
    }
    cx += width;
  }
  return items.length ? cy - y + rowH : 0;
}

export interface Scale {
  px: (x: number) => number;
  py: (y: number) => number;
  area: Rect;
}

/** Schrittweite für etwa `count` Teilstriche. */
export function tickStep(span: number, count: number): number {
  const raw = span / Math.max(1, count);
  const p = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 5, 10]) if (m * p >= raw) return m * p;
  return 10 * p;
}

export interface Frame {
  xName: string;
  yName: string;
  x: readonly [number, number];
  y: readonly [number, number];
}

export const frameOf = (f: Features, lang: 'de' | 'en'): Frame => ({
  xName: `${f.ax.name[lang]} in ${f.ax.unit[lang]}`,
  yName: `${f.ay.name[lang]} in ${f.ay.unit[lang]}`,
  x: [f.ax.min, f.ax.max],
  y: [f.ay.min, f.ay.max],
});

/** Achsenkreuz mit Gitter; gibt die Umrechnung zurück. */
export function axes(v: View, r: Rect, f: Frame): Scale {
  const g = v.g;
  const th = v.th;
  const left = 34;
  const top = 20;
  const bottom = 34;
  const area: Rect = { x: r.x + left, y: r.y + top, w: r.w - left - 10, h: r.h - top - bottom };
  const px = (x: number) => area.x + ((x - f.x[0]) / (f.x[1] - f.x[0])) * area.w;
  const py = (y: number) => area.y + area.h - ((y - f.y[0]) / (f.y[1] - f.y[0])) * area.h;
  text(v, f.yName, r.x + 2, r.y + 13, { size: 12, color: th.muted, weight: 600, max: r.w - 4 });
  g.save();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.04 : 0.02);
  g.fillRect(area.x, area.y, area.w, area.h);
  g.strokeStyle = th.grid;
  g.lineWidth = 1;
  const xs = tickStep(f.x[1] - f.x[0], Math.max(3, Math.floor(area.w / 56)));
  for (let t = Math.ceil(f.x[0] / xs) * xs; t <= f.x[1] + 1e-9; t += xs) {
    g.beginPath();
    g.moveTo(px(t), area.y);
    g.lineTo(px(t), area.y + area.h);
    g.stroke();
    text(v, v.fmt.num(t), px(t), area.y + area.h + 14, { size: 12, align: 'center', color: th.muted });
  }
  const ys = tickStep(f.y[1] - f.y[0], Math.max(3, Math.floor(area.h / 40)));
  for (let t = Math.ceil(f.y[0] / ys) * ys; t <= f.y[1] + 1e-9; t += ys) {
    g.beginPath();
    g.moveTo(area.x, py(t));
    g.lineTo(area.x + area.w, py(t));
    g.stroke();
    text(v, v.fmt.num(t), area.x - 6, py(t), { size: 12, align: 'right', base: 'middle', color: th.muted });
  }
  g.strokeStyle = th.axis;
  g.strokeRect(area.x, area.y, area.w, area.h);
  g.restore();
  text(v, f.xName, area.x + area.w, area.y + area.h + 29, { size: 12, align: 'right', color: th.muted, weight: 600, max: area.w });
  return { px, py, area };
}

/** Gerade durch zwei Messpunkte, auf die Zeichenfläche beschnitten. */
export function line(v: View, s: Scale, ends: readonly [Point, Point], color: string, dash: boolean): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(s.area.x, s.area.y, s.area.w, s.area.h);
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = 2;
  if (dash) g.setLineDash([7, 5]);
  g.beginPath();
  g.moveTo(s.px(ends[0].x), s.py(ends[0].y));
  g.lineTo(s.px(ends[1].x), s.py(ends[1].y));
  g.stroke();
  g.restore();
}

export interface MatrixText {
  /** Namen der Spalten: vom Modell als positiv / negativ eingeordnet. */
  said: readonly [string, string];
  /** Namen der Zeilen: wirklich positiv / negativ. */
  real: readonly [string, string];
}

/** Höhe einer Konfusionsmatrix. */
export const matrixHeight = (v: View): number => 34 + 2 * (v.compact ? 44 : 50);

/**
 * Konfusionsmatrix 2×2: Zeilen „ist“, Spalten „Modell sagt“. Richtige Felder mit
 * Haken, falsche mit Kreuz. `hidden` zeigt Fragezeichen.
 */
export function confusion(v: View, r: Rect, m: Matrix, t: MatrixText, hidden = false): number {
  const rowH = v.compact ? 44 : 50;
  const lw = Math.min(150, r.w * 0.34);
  const cw = (r.w - lw) / 2;
  text(v, v.tr('matrixReal'), r.x + 2, r.y + 12, { size: 12, weight: 700, color: v.th.muted, max: lw - 4 });
  text(v, v.tr('matrixSays'), r.x + lw + cw, r.y + 12, { size: 12, weight: 700, color: v.th.muted, align: 'center', max: 2 * cw - 4 });
  t.said.forEach((s, k) => text(v, s, r.x + lw + cw * k + cw / 2, r.y + 29, { size: 12.5, weight: 600, align: 'center', max: cw - 6 }));
  const cells = [
    [
      { n: m.tp, ok: true, key: 'cellTp' },
      { n: m.fn, ok: false, key: 'cellFn' },
    ],
    [
      { n: m.fp, ok: false, key: 'cellFp' },
      { n: m.tn, ok: true, key: 'cellTn' },
    ],
  ] as const;
  cells.forEach((row, i) => {
    const y = r.y + 34 + i * rowH;
    text(v, t.real[i as 0 | 1], r.x + 2, y + rowH / 2, { size: 12.5, weight: 600, base: 'middle', max: lw - 6 });
    row.forEach((c, k) => {
      const cr: Rect = { x: r.x + lw + cw * k + 2, y: y + 2, w: cw - 4, h: rowH - 4 };
      const color = c.ok ? v.th.series[2]! : v.th.series[1]!;
      box(v, cr, color, { alpha: v.th.dark ? 0.18 : 0.1, dash: !c.ok });
      text(v, hidden ? '?' : `${c.ok ? '✓' : '✗'} ${v.fmt.num(c.n)}`, cr.x + cr.w / 2, cr.y + cr.h / 2 - 7, { size: v.compact ? 16 : 19, weight: 700, align: 'center', base: 'middle' });
      text(v, v.tr(c.key), cr.x + cr.w / 2, cr.y + cr.h - 9, { size: 12, color: v.th.muted, align: 'center', base: 'middle', max: cr.w - 4 });
    });
  });
  return 34 + 2 * rowH;
}
