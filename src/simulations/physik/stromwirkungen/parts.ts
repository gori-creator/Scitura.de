/** Bausteine der Szenen: Leitungen, wandernde Ladungen, Quelle, Messgerät, Erde, Personenfoto. */
import { drawPersonPhoto, roundRect, subText, withAlpha, type Rect } from '../../../sim-core';
import { measure, segment, tag, text, type View } from './common';
import { drawTile } from './tiles';
import type { ImageKey } from './tiles';

export type Pt = [number, number];

export function hash(i: number): number {
  const v = Math.sin(i * 78.233 + 1.7) * 43758.5453;
  return v - Math.floor(v);
}

export function wire(v: View, pts: readonly Pt[], color = v.th.text, width = 2.5, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();
}

/** Punkte, die entlang des Weges wandern; `speed` in Pixeln je Sekunde (0: stehen). */
export function flow(v: View, pts: readonly Pt[], speed: number, color: string, spacing = 34, radius = 3): void {
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i]![0], q[1] - pts[i]![1]));
  const total = segs.reduce((a, b) => a + b, 0);
  if (total < spacing) return;
  const n = Math.max(1, Math.round(total / spacing));
  const g = v.g;
  g.save();
  g.fillStyle = color;
  for (let k = 0; k < n; k++) {
    let d = ((k / n) * total + v.t * speed) % total;
    if (d < 0) d += total;
    let i = 0;
    while (i < segs.length - 1 && d > segs[i]!) d -= segs[i++]!;
    const a = pts[i]!;
    const b = pts[i + 1]!;
    const u = segs[i]! ? d / segs[i]! : 0;
    g.beginPath();
    g.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, radius, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Gleichspannungsquelle im senkrechten Zweig; langer Strich (Pluspol) oben. */
export function source(v: View, x: number, y: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = v.th.bg;
  g.fillRect(x - 3, y - 8, 6, 16);
  g.restore();
  segment(v, x - 15, y - 7, x + 15, y - 7, v.th.text, 2.5);
  segment(v, x - 8, y + 7, x + 8, y + 7, v.th.text, 6);
}

/** Messgerät (Kreis mit A). */
export function meter(v: View, x: number, y: number, letter = 'A', rad = 11): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.8;
  g.stroke();
  g.restore();
  text(v, letter, x, y + 0.5, { size: 12, weight: 700, align: 'center', base: 'middle' });
}

export function ground(v: View, x0: number, x1: number, y: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.12 : 0.06);
  g.fillRect(x0, y, x1 - x0, 10);
  g.restore();
  segment(v, x0, y, x1, y, withAlpha(v.th.text, 0.5), 2);
}

/** Erdungszeichen mit Anschluss bei (x, y). */
export function earthSign(v: View, x: number, y: number, color: string): void {
  segment(v, x, y - 8, x, y, color, 3);
  for (let k = 0; k < 3; k++) segment(v, x - 11 + k * 4, y + k * 5, x + 11 - k * 4, y + k * 5, color, 2.5);
}

export interface Figure {
  hand: Pt;
  shoulder: Pt;
  hip: Pt;
  foot: Pt;
}

/**
 * Person als Foto (Blick nach links). `grip`: Arm nach links gestreckt, die Faust liegt
 * bei `x`; `stand`: die Person steht bei `x`. Ohne Foto ein Widerstand als Ersatzschaltbild
 * des Körpers (keine gezeichnete Figur).
 */
export function person(v: View, pose: 'grip' | 'stand', x: number, footY: number, h: number, label: string): Figure {
  const g = v.g;
  const img = v.image(pose);
  const veil = v.th.dark ? withAlpha(v.th.bg, 0.3) : undefined;
  if (img && img.naturalWidth) {
    // Bildpunkte: Scheitel 25, Sohle 995; greift: Faust 112 | 225, Schulter 455 | 228, Hüfte 450 | 500, Füße 430
    if (pose === 'grip') {
      const map = drawPersonPhoto(g, img, { x: x + (430 - 112) * (h / 970), footY, h, top: 25, bottom: 995, footX: 430, dpr: v.dpr, veil });
      return { hand: map(112, 225), shoulder: map(455, 228), hip: map(450, 500), foot: map(430, 985) };
    }
    const map = drawPersonPhoto(g, img, { x, footY, h, top: 25, bottom: 995, footX: 215, dpr: v.dpr, veil });
    return { hand: map(190, 590), shoulder: map(240, 230), hip: map(230, 510), foot: map(215, 985) };
  }
  const cx = pose === 'grip' ? x + h * 0.32 : x;
  const shoulder: Pt = [cx, footY - h * 0.74];
  const hip: Pt = [cx, footY - h * 0.38];
  const hand: Pt = pose === 'grip' ? [x, shoulder[1]] : [cx - h * 0.1, footY - h * 0.45];
  wire(v, [hand, shoulder, [cx, footY]], v.th.text, 3);
  g.save();
  roundRect(g, cx - h * 0.07, shoulder[1] + 6, h * 0.14, hip[1] - shoulder[1] - 6, 3);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  tag(v, label, cx + h * 0.07 + measure(v, label, 12.5, 700) / 2 + 14, (shoulder[1] + hip[1]) / 2, v.th.muted);
  return { hand, shoulder, hip, foot: [cx, footY] };
}

/** Text mit Tiefstellung über subText, mindestens 12 px. */
export function sub(v: View, s: string, x: number, y: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign } = {}): void {
  subText(v.g, s, x, y, { size: o.size ?? 12.5, family: v.th.font, weight: o.weight ?? 700, color: o.color ?? v.th.text, align: o.align ?? 'center', halo: v.th.bg });
}

/** Fotokachel nur, wenn genug Platz ist. */
export function sideTile(v: View, r: Rect, key: ImageKey): void {
  if (r.w >= 56 && r.h >= 56) drawTile(v, r, key);
}
