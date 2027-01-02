/** Kleine Bausteine der Ansichten: Zeitleiste, Textblöcke. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, paragraph, wrap, type PanelView } from '../../../sim-core/bio';

/** Text mit Umbruch an `y`; gibt die neue y-Position zurück. Zeichnet nur, was bis `bottom` passt. */
export function block(v: PanelView, s: string, x: number, y: number, w: number, bottom: number, o: { size?: number; color?: string; weight?: number; gap?: number } = {}): number {
  const max = bottom - y;
  if (max < (o.size ?? 13.5)) return y;
  return y + paragraph(v, s, x, y, w, { size: o.size ?? 13.5, color: o.color, weight: o.weight, maxH: max }) + (o.gap ?? 8);
}

/** Höhe eines Textes ohne zu zeichnen */
export const height = (v: PanelView, s: string, w: number, size = 13.5, weight = 400): number => wrap(v, s, w, size, weight).length * Math.round(size * 1.38);

/** Marke mit farbigem Grund; gibt die Breite zurück */
export function badge(v: PanelView, x: number, y: number, text: string, color: string, size = 13): number {
  const g = v.g;
  const w = measure(v, text, size, 650) + 20;
  roundRect(g, x, y, w, size + 11, (size + 11) / 2);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.35 : 0.18);
  g.fill();
  g.strokeStyle = withAlpha(color, 0.8);
  g.lineWidth = 1.2;
  g.stroke();
  label(v, text, x + w / 2, y + (size + 11) / 2 + 0.5, { size, weight: 650, align: 'center' });
  return w;
}

/** Ziehbare Leiste von 0 bis `max` mit Zahlen an `ticks`; `r` braucht etwa 44 px Höhe */
export function track(v: PanelView, id: string, r: Rect, value: number, max: number, ticks: readonly number[], text: (x: number) => string, color: string, set: (x: number) => void): void {
  const g = v.g;
  const x0 = r.x + 10;
  const x1 = r.x + r.w - 10;
  const y = r.y + 12;
  const X = (a: number) => x0 + ((x1 - x0) * a) / max;
  roundRect(g, x0 - 3, y - 4, x1 - x0 + 6, 8, 4);
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fill();
  roundRect(g, x0 - 3, y - 4, X(value) - x0 + 6, 8, 4);
  g.fillStyle = color;
  g.fill();
  for (const t of ticks) {
    g.fillStyle = withAlpha(v.th.muted, 0.8);
    g.fillRect(X(t) - 0.5, y + 7, 1, 5);
    label(v, text(t), X(t), y + 22, { size: 11, align: t === 0 ? 'left' : t === max ? 'right' : 'center', color: v.th.muted });
  }
  g.beginPath();
  g.arc(X(value), y, 9, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  v.grab(id, { x: r.x, y: r.y - 4, w: r.w, h: 40 }, (px) => set(Math.round(Math.max(0, Math.min(1, (px - x0) / (x1 - x0))) * max)));
}
