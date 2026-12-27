/** Gemeinsame Teile der Ansichten: Farben, Meldung, Kopfzeile, Zähler, Flussdiagramm. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, measure, paragraph, text, wrap, type View } from './common';
import type { Loop } from './model';

export type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;
export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}
/** „=“, oder „≈“, wenn die gerundeten Zahlen einer Rechnung nicht genau aufgehen. */
export function equals(parts: readonly number[], sum: number, digits: number): string {
  const round = (x: number) => Math.round(x * 10 ** digits);
  return parts.reduce((n, x) => n + Math.sign(x) * round(Math.abs(x)), 0) === round(sum) ? '=' : '≈';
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

/* ---------------- Flussdiagramm ---------------- */
export interface Pipe {
  name: string;
  formula: string;
  loop: Loop;
}
export interface Diagram {
  stock: string;
  value: string;
  inn: Pipe | null;
  out: Pipe | null;
}
/** Zeichen einer Rückkopplung: verstärkend +, ausgleichend −. */
export const loopSign = (l: Loop): string => (l === 'plus' ? '+' : l === 'minus' ? '−' : l === 'beide' ? '±' : '');
/** Bestand als Kasten, Flüsse als Rohre mit Ventil, Rückkopplung als gestrichelter Bogen. */
export function drawModel(v: View, r: Rect, d: Diagram): void {
  const g = v.g;
  panel(v, r);
  const bw = Math.min(130, r.w * 0.3);
  const box: Rect = { x: r.x + (r.w - bw) / 2, y: r.y + r.h / 2 - 22, w: bw, h: 48 };
  const mid = box.y + box.h / 2;
  const side = (r.w - bw) / 2;
  const pipe = (p: Pipe, x1: number, x2: number, color: string) => {
    const vx = (x1 + x2) / 2;
    g.save();
    // Wolke: Quelle oder Ziel außerhalb des Modells
    const cloud = x1 < box.x ? x1 : x2;
    g.fillStyle = withAlpha(v.th.text, 0.14);
    for (const [dx, dy, s] of [
      [-5, 2, 7],
      [4, 3, 7],
      [0, -4, 8],
    ] as const) {
      g.beginPath();
      g.arc(cloud + dx, mid + dy, s, 0, Math.PI * 2);
      g.fill();
    }
    const from = x1 < box.x ? x1 + 13 : x1;
    const to = x1 < box.x ? x2 : x2 - 13;
    g.strokeStyle = withAlpha(color, 0.55);
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(from, mid);
    g.lineTo(to - 9, mid);
    g.stroke();
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(to, mid);
    g.lineTo(to - 11, mid - 9);
    g.lineTo(to - 11, mid + 9);
    g.closePath();
    g.fill();
    // Ventil
    g.beginPath();
    g.moveTo(vx - 9, mid - 9);
    g.lineTo(vx + 9, mid + 9);
    g.lineTo(vx + 9, mid - 9);
    g.lineTo(vx - 9, mid + 9);
    g.closePath();
    g.fillStyle = v.th.bg;
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.stroke();
    // Rückkopplung vom Bestand zum Ventil
    if (p.loop !== 'keine') {
      const bx = x1 < box.x ? box.x + 16 : box.x + box.w - 16;
      const top = r.y + 14;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(bx, box.y - 2);
      g.bezierCurveTo(bx, top - 6, vx, top - 6, vx, mid - 16);
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(vx, mid - 11);
      g.lineTo(vx - 5, mid - 20);
      g.lineTo(vx + 5, mid - 20);
      g.closePath();
      g.fillStyle = color;
      g.fill();
      const sx = (bx + vx) / 2;
      g.beginPath();
      g.arc(sx, top + 2, 10, 0, Math.PI * 2);
      g.fillStyle = v.th.bg;
      g.fill();
      g.stroke();
      text(v, loopSign(p.loop), sx, top + 3, { size: 15, weight: 700, align: 'center', base: 'middle', color });
    }
    g.restore();
    const lines = wrap(v, p.formula, side - 10, 11.5).slice(0, 3);
    text(v, p.name, vx, mid + 25, { size: 12, weight: 700, align: 'center', color });
    lines.forEach((l, i) => text(v, l, vx, mid + 39 + i * 14, { size: 11.5, align: 'center', color: v.th.muted }));
  };
  if (d.inn) pipe(d.inn, r.x + 18, box.x, okColor(v));
  if (d.out) pipe(d.out, box.x + box.w, r.x + r.w - 18, badColor(v));
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 6);
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.28 : 0.14);
  g.fill();
  g.strokeStyle = mainColor(v);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  let size = 12;
  while (size > 11 && measure(v, d.stock, size, 600) > bw - 8) size -= 0.5;
  text(v, d.stock, box.x + bw / 2, box.y + 17, { size, weight: 600, align: 'center' });
  text(v, d.value, box.x + bw / 2, box.y + 38, { size: 15, weight: 700, align: 'center' });
}
