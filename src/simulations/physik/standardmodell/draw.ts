/** Zeichenbausteine der Teilchenbilder: Wellenlinie (Boson), Federlinie (Gluon), Teilchenkugel. */
import { subText, withAlpha } from '../../../sim-core';
import type { View } from './common';
import type { Cls } from './model';

export type Pt = readonly [number, number];

/** Farbe je Teilchenklasse. */
export const classColor = (v: Pick<View, 'th'>, cls: Cls): string => v.th.series[cls === 'quark' ? 0 : cls === 'lepton' ? 2 : cls === 'boson' ? 3 : 1]!;

/** Linie zwischen zwei Punkten, wahlweise gestrichelt. */
export function seg(v: View, a: Pt, b: Pt, color: string, width = 2, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.restore();
}

/** Pfeilspitze in der Mitte (oder bei `at`) einer Strecke; `back` dreht sie um (Antiteilchen). */
export function midArrow(v: View, a: Pt, b: Pt, color: string, back = false, at = 0.55): void {
  const g = v.g;
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]) + (back ? Math.PI : 0);
  const x = a[0] + (b[0] - a[0]) * at;
  const y = a[1] + (b[1] - a[1]) * at;
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x + 7 * Math.cos(an), y + 7 * Math.sin(an));
  g.lineTo(x + 7 * Math.cos(an + 2.5), y + 7 * Math.sin(an + 2.5));
  g.lineTo(x + 7 * Math.cos(an - 2.5), y + 7 * Math.sin(an - 2.5));
  g.closePath();
  g.fill();
  g.restore();
}

/** Wellenlinie (Photon, W, Z) mit Verschiebung `phase` für die Bewegung. */
export function wavy(v: View, a: Pt, b: Pt, color: string, phase = 0, amp = 5): void {
  const g = v.g;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  for (let s = 0; s <= len; s += 1.5) {
    const w = amp * Math.sin((s / 14 - phase) * Math.PI * 2);
    const x = a[0] + ux * s - uy * w;
    const y = a[1] + uy * s + ux * w;
    if (s === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.restore();
}

/** Federlinie (Gluon). */
export function curly(v: View, a: Pt, b: Pt, color: string, phase = 0, amp = 6): void {
  const g = v.g;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  const loops = Math.max(3, Math.round(len / 13));
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= loops * 14; i++) {
    const t = i / (loops * 14);
    const w = (t * loops + phase) * Math.PI * 2;
    const s = t * len + amp * 0.9 * (Math.cos(w) - Math.cos(phase * Math.PI * 2));
    const o = amp * Math.sin(w);
    const x = a[0] + ux * s - uy * o;
    const y = a[1] + uy * s + ux * o;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.restore();
}

/** Teilchen als Kugel mit Symbol; `anti` mit doppeltem Rand. */
export function ball(v: View, x: number, y: number, r: number, color: string, sym: string, o: { anti?: boolean; dashed?: boolean; size?: number } = {}): void {
  const g = v.g;
  g.save();
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  if (!o.dashed) {
    g.fillStyle = withAlpha(color, v.th.dark ? 0.34 : 0.22);
    g.fill();
  }
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.setLineDash(o.dashed ? [4, 4] : []);
  g.stroke();
  if (o.anti) {
    g.beginPath();
    g.arc(x, y, r - 4, 0, Math.PI * 2);
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();
  subText(g, sym, x, y + 1, { size: o.size ?? Math.max(13, r * 0.85), family: v.th.mathFont, weight: 700, color: v.th.text, align: 'center', baseline: 'middle' });
}

/** Zeitpfeil „Zeit →“ am unteren Rand eines Diagramms. */
export function timeArrow(v: View, x: number, y: number, w: number, label: string): void {
  seg(v, [x, y], [x + w, y], v.th.muted, 1.5);
  midArrow(v, [x, y], [x + w, y], v.th.muted, false, 1);
  subText(v.g, label, x + w / 2, y + 14, { size: 12, family: v.th.font, weight: 600, color: v.th.muted, align: 'center', baseline: 'middle' });
}
