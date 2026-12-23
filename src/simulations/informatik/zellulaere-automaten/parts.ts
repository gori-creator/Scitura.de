/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile, Zähler, Zellgitter. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, measure, paragraph, text, wrap, type View } from './common';
import type { Grid } from './model';

export type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;
export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}
type HasTheme = Pick<View, 'th'>;
export const mainColor = (v: HasTheme): string => v.th.series[0]!;
export const badColor = (v: HasTheme): string => v.th.series[1]!;
export const okColor = (v: HasTheme): string => v.th.series[2]!;
export const warmColor = (v: HasTheme): string => v.th.series[3]!;

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message, minH = 0): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  let size = v.compact ? 13 : 14;
  if (wrap(v, label, w - 20, size, 600).length * size * 1.4 > minH && v.compact) size = 12;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 10);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}
export function titleRow(v: View, s: string, w: number, right = ''): void {
  let size = v.compact ? 14 : 16;
  while (size > 11 && measure(v, s, size, 700) > w - 16) size -= 0.5;
  text(v, s, 8, 21, { size, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}
/** Heller Kasten als Untergrund. */
export function panel(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  g.fill();
  g.restore();
}
/** Höhe der Meldung am unteren Rand (fester Platz, damit nichts springt). */
export const bannerH = (v: View): number => (v.compact ? 62 : 46);
/** Meldung am unteren Rand; gibt die Unterkante des freien Platzes zurück. */
export function footer(v: View, r: Rect, m: Message): number {
  const h = bannerH(v);
  banner(v, 8, r.h - h - 8, r.w - 16, m, h);
  return r.h - h - 18;
}

/** Feld mit − und +: kleine Beschriftung, Wert in der Mitte. Die Tippflächen reichen über die ganze Höhe. */
export function stepper(v: View, r: Rect, label: string, value: string, id: string, color?: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = color ?? withAlpha(v.th.text, 0.22);
  g.lineWidth = color ? 1.8 : 1;
  g.stroke();
  g.restore();
  const cx = r.x + r.w / 2;
  text(v, label, cx, r.y + r.h / 2 - 9, { size: 11.5, align: 'center', base: 'middle', color: v.th.muted });
  text(v, value, cx, r.y + r.h / 2 + 8, { size: 14, weight: 700, align: 'center', base: 'middle' });
  const bw = Math.min(46, r.w * 0.32);
  for (const [sign, x, key] of [
    ['−', r.x, '-'],
    ['+', r.x + r.w - bw, '+'],
  ] as const) {
    text(v, sign, x + bw / 2, r.y + r.h / 2, { size: 20, weight: 700, align: 'center', base: 'middle', color: mainColor(v) });
    v.hit(id + key, { x, y: r.y, w: bw, h: r.h }, `${label} ${sign}`);
  }
}
/** Reihe gleich breiter Knöpfe; `cols` je Zeile. Gibt die Höhe zurück. */
export function chips(v: View, x: number, y: number, w: number, list: readonly { id: string; label: string; active: boolean }[], cols: number, size?: number): number {
  const cw = (w - 6 * (cols - 1)) / cols;
  list.forEach((c, i) => {
    const q: Rect = { x: x + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * 49, w: cw, h: 44 };
    let s = size ?? (v.compact ? 12.5 : 13);
    while (s > 11 && measure(v, c.label, s, 600) > cw - 6) s -= 0.5;
    chip(v, q, c.label, { active: c.active, size: s });
    v.hit(c.id, q, c.label);
  });
  return Math.ceil(list.length / cols) * 49 - 5;
}

/* ---------------- Zellgitter ---------------- */
/** Gitter mit quadratischen Zellen in ein Rechteck einpassen (oben links). */
export function fitGrid(r: Rect, w: number, h: number): { r: Rect; c: number } {
  const c = Math.max(1, Math.min(r.w / w, r.h / h));
  return { r: { x: r.x, y: r.y, w: c * w, h: c * h }, c };
}
/** Lebende Zellen farbig, dahinter ein feines Netz; gibt Rahmen und Zellgröße zurück. */
export function drawCells(v: View, area: Rect, grid: Grid, o: { color?: string; lines?: boolean } = {}): { r: Rect; c: number } {
  const g = v.g;
  const { r, c } = fitGrid(area, grid.w, grid.h);
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.03);
  g.fillRect(r.x, r.y, r.w, r.h);
  if (o.lines !== false && c >= 6) {
    g.strokeStyle = withAlpha(v.th.text, 0.12);
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 1; x < grid.w; x++) {
      g.moveTo(r.x + x * c, r.y);
      g.lineTo(r.x + x * c, r.y + r.h);
    }
    for (let y = 1; y < grid.h; y++) {
      g.moveTo(r.x, r.y + y * c);
      g.lineTo(r.x + r.w, r.y + y * c);
    }
    g.stroke();
  }
  g.fillStyle = o.color ?? mainColor(v);
  const gap = c >= 9 ? 1 : c >= 6 ? 0.5 : 0;
  grid.cells.forEach((on, i) => {
    if (on) g.fillRect(r.x + (i % grid.w) * c + gap, r.y + Math.floor(i / grid.w) * c + gap, c - 2 * gap, c - 2 * gap);
  });
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.restore();
  return { r, c };
}
