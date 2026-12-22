/** Kleine Zahlenkarten in einer Zeile (Durchläufe, Fehler finden, Aufgaben). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';

export interface CardLook {
  /** Farbe des Rahmens; ohne Angabe grau. */
  color?: string;
  strong?: boolean;
  faded?: boolean;
  dashed?: boolean;
  /** Zeichen über der Karte (✓, ✗, a, b …). */
  mark?: string;
}

export function drawCard1(v: View, r: Rect, label: string, o: CardLook = {}): void {
  const g = v.g;
  const col = o.color ?? withAlpha(v.th.text, 0.45);
  g.save();
  if (o.faded) g.globalAlpha = 0.5;
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(6, r.h / 4));
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(o.color ?? v.th.text, o.strong ? (v.th.dark ? 0.42 : 0.28) : o.color ? 0.12 : 0.03);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = o.strong ? 2.4 : 1.3;
  g.setLineDash(o.dashed ? [4, 3] : []);
  g.stroke();
  g.restore();
  text(v, label, r.x + r.w / 2, r.y + r.h / 2 + 0.5, { size: Math.min(r.h * 0.55, r.w * 0.5, 17), weight: 700, mono: true, align: 'center', base: 'middle', color: o.faded ? withAlpha(v.th.text, 0.65) : undefined });
  if (o.mark) text(v, o.mark, r.x + r.w / 2, r.y - 5, { size: 12, weight: 700, align: 'center', color: o.color });
}

/** Rechtecke für n Karten, mittig oder linksbündig in `r`. */
export function cardRects(r: Rect, n: number, maxW = 46, gap = 4, left = false): Rect[] {
  if (!n) return [];
  const w = Math.min(maxW, (r.w - gap * (n - 1)) / n);
  const x0 = left ? r.x : r.x + (r.w - n * w - gap * (n - 1)) / 2;
  return Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + gap), y: r.y, w, h: r.h }));
}
