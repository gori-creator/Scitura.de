/** Kleine gemeinsame Zeichenhilfen der Ansichten. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, paragraph, type PanelView } from '../../../sim-core/bio';

/** Absatz mit Umbruch, gibt die neue y-Position zurück */
export function say(v: PanelView, s: string, x: number, y: number, w: number, o: { size?: number; color?: string; weight?: number; maxH?: number; gap?: number } = {}): number {
  if (o.maxH !== undefined && o.maxH < (o.size ?? 14)) return y;
  return y + paragraph(v, s, x, y, w, o) + (o.gap ?? 8);
}

/** Plakette mit Text auf Farbe, linksbündig; gibt die Breite zurück */
export function badge(v: PanelView, s: string, x: number, y: number, color: string, size = 13, align: 'left' | 'center' | 'right' = 'left'): number {
  const g = v.g;
  const w = measure(v, s, size, 700) + 18;
  const left = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
  g.save();
  roundRect(g, left, y - size * 0.85 - 2, w, size * 1.7 + 4, size);
  g.fillStyle = color;
  g.fill();
  g.restore();
  label(v, s, left + w / 2, y + 0.5, { size, weight: 700, align: 'center', color: textOn(color, v.th) });
  return w;
}

/** Legende aus farbigen Punkten mit Text, mit Umbruch; gibt die Höhe zurück */
export function dots(v: PanelView, items: readonly { color: string; text: string }[], x: number, y: number, w: number, size = 12.5): number {
  let cx = x;
  let cy = y + size * 0.7;
  for (const it of items) {
    const wid = measure(v, it.text, size, 500) + 26;
    if (cx > x && cx + wid > x + w) {
      cx = x;
      cy += size * 1.6;
    }
    v.g.beginPath();
    v.g.arc(cx + 6, cy, 6, 0, Math.PI * 2);
    v.g.fillStyle = it.color;
    v.g.fill();
    label(v, it.text, cx + 16, cy + 0.5, { size, weight: 500 });
    cx += wid;
  }
  return cy + size * 0.9 - y;
}

/** weich getönte Fläche hinter einer Zeichnung */
export function stage(v: PanelView, r: Rect, color: string, radius = 12): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, radius);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.1 : 0.06);
  g.fill();
  g.strokeStyle = withAlpha(color, 0.18);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}
