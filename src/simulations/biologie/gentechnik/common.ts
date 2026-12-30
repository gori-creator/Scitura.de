/** Strangfarben und kleine Hilfen aller Ansichten. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, measure, type PanelView } from '../../../sim-core/bio';

/** Stränge wie in „DNA: Aufbau und Verdopplung“: alt schiefergrau, neu violett, Primer rotviolett */
export function strandColors(v: PanelView) {
  const [blue, red, green, orange, violet] = v.th.series as [string, string, string, string, string];
  return {
    old: mixColor(blue, v.th.muted, 0.78),
    fresh: violet,
    primer: mixColor(red, violet, 0.42),
    /** Stammbaum: Original, unbestimmtes Ende, Zielstück */
    orig: mixColor(blue, v.th.muted, 0.55),
    long: orange,
    target: green,
  };
}

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
export const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

/** Karte mit Überschrift; gibt den Platz darunter zurück. */
export function panel(v: PanelView, r: Rect, title: string, accent: string, short?: string): Rect {
  card(v, r, accent);
  const y = cardTitle(v, r, title, accent, short);
  return { x: r.x + 10, y, w: r.w - 20, h: r.y + r.h - y - 8 };
}

/** Schild mit Rahmen, bleibt zwischen `min` und `max` */
export function tag(v: PanelView, s: string, x: number, y: number, color: string, min: number, max: number, size = 12): void {
  const g = v.g;
  const w = measure(v, s, size, 650) + 14;
  const left = Math.max(min, Math.min(x - w / 2, max - w));
  g.save();
  roundRect(g, left, y - size / 2 - 5, w, size + 10, 7);
  g.fillStyle = withAlpha(v.th.bg, 0.94);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  label(v, s, left + 7, y + 0.5, { size, weight: 650 });
}
