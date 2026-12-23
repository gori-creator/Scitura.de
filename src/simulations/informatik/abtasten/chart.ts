/** Achsenkreuz für die Kurven: Beschriftung, Kurve, Stufen, Treppe und Messpunkte. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { frame, mainColor, warmColor } from './parts';
import { curveAt, FINE, SCALES, toScale, type Curve } from './signal';

/** Zeichenfläche der Kurve; für Treffer und Zeichnung gleich. */
export function plotRect(compact: boolean, r: Rect): Rect {
  return compact ? { x: 42, y: 42, w: Math.max(20, r.w - 52), h: 208 } : { x: 46, y: 46, w: Math.max(20, r.w - 316), h: 268 };
}
const PAD = 8;
export const xAt = (p: Rect, t: number): number => p.x + t * p.w;
export const yAt = (p: Rect, u: number): number => p.y + p.h - PAD - u * (p.h - 2 * PAD);
/** Nummer des Messpunkts, der einer Stelle am nächsten liegt. */
export const nearestSample = (p: Rect, px: number, n: number): number => Math.min(n - 1, Math.max(0, Math.round(((px - p.x) / p.w) * n)));

/** Rahmen und Beschriftung beider Achsen. */
export function axes(v: View, p: Rect, curve: Curve): void {
  const { fmt, th } = v;
  const s = SCALES[curve];
  const small = { size: 11.5, color: th.muted } as const;
  for (let i = 0; i <= s.parts; i++) {
    const y = yAt(p, i / s.parts);
    guide(v, p, y, 0.1);
    text(v, fmt.num(toScale(curve, i / s.parts), 1), p.x - 5, y, { ...small, align: 'right', base: 'middle' });
  }
  text(v, s.unit, p.x - 5, p.y - 6, { ...small, align: 'right' });
  for (let t = 0; t <= s.span + 1e-9; t += s.step) {
    // Die letzte Beschriftung trägt die Einheit und bleibt innerhalb des Randes
    const last = t + s.step > s.span + 1e-9;
    text(v, last ? `${fmt.num(t, 1)} ${s.time}` : fmt.num(t, 1), xAt(p, t / s.span), p.y + p.h + 15, { ...small, align: last ? 'right' : 'center' });
  }
  frame(v, p);
}
function guide(v: View, p: Rect, y: number, alpha: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, alpha);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(p.x, y);
  g.lineTo(p.x + p.w, y);
  g.stroke();
  g.restore();
}
/** Waagrechte Linien für die Stufen. */
export function levelLines(v: View, p: Rect, count: number): void {
  for (let k = 0; k < count; k++) guide(v, p, yAt(p, k / Math.max(1, count - 1)), 0.28);
}
/** Beliebige Kurve f(t) als Linie. */
export function drawLine(v: View, p: Rect, f: (t: number) => number, o: { color: string; width?: number; dash?: number[]; alpha?: number }): void {
  const g = v.g;
  g.save();
  g.strokeStyle = o.color;
  g.globalAlpha = o.alpha ?? 1;
  g.lineWidth = o.width ?? 2.5;
  g.lineJoin = 'round';
  g.setLineDash(o.dash ?? []);
  g.beginPath();
  for (let i = 0; i <= FINE; i++) {
    const x = xAt(p, i / FINE);
    const y = yAt(p, f(i / FINE));
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  g.restore();
}
export const analog = (v: View, p: Rect, curve: Curve): void => drawLine(v, p, (t) => curveAt(curve, t), { color: mainColor(v), width: 3, alpha: 0.75 });

/** Treppe: Jeder Wert gilt bis zum nächsten Messpunkt. */
export function stairs(v: View, p: Rect, values: readonly number[]): void {
  const g = v.g;
  const n = values.length;
  g.save();
  g.strokeStyle = warmColor(v);
  g.lineWidth = 2.5;
  g.beginPath();
  values.forEach((u, i) => {
    const y = yAt(p, u);
    if (i) g.lineTo(xAt(p, i / n), y);
    else g.moveTo(p.x, y);
    g.lineTo(xAt(p, (i + 1) / n), y);
  });
  g.stroke();
  g.restore();
}
/** Messpunkte mit Stiel; der ausgewählte ist größer und umrandet. */
export function dots(v: View, p: Rect, values: readonly number[], selected: number, stems = true): void {
  const g = v.g;
  const n = values.length;
  g.save();
  values.forEach((u, i) => {
    const x = xAt(p, i / n);
    const y = yAt(p, u);
    if (stems || i === selected) {
      g.strokeStyle = withAlpha(v.th.text, i === selected ? 0.75 : 0.3);
      g.lineWidth = i === selected ? 2 : 1;
      g.beginPath();
      g.moveTo(x, p.y + p.h);
      g.lineTo(x, y);
      g.stroke();
    }
    g.beginPath();
    g.arc(x, y, i === selected ? 7 : n > 40 ? 3 : 4, 0, Math.PI * 2);
    g.fillStyle = v.th.text;
    g.fill();
    if (i !== selected) return;
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.stroke();
  });
  g.restore();
}
/** Legende: kurze Linie mit Namen; gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, items: readonly { name: string; color: string; dash?: number[] }[]): number {
  const g = v.g;
  items.forEach((it, i) => {
    const yy = y + i * 19 + 9;
    g.save();
    g.strokeStyle = it.color;
    g.lineWidth = 3;
    g.setLineDash(it.dash ?? []);
    g.beginPath();
    g.moveTo(x, yy);
    g.lineTo(x + 24, yy);
    g.stroke();
    g.restore();
    text(v, it.name, x + 31, yy, { size: 12.5, base: 'middle' });
  });
  return items.length * 19;
}
