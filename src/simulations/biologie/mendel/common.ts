/** Kleine gemeinsame Bausteine der Ansichten. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, wrap, type BioView } from '../../../sim-core/bio';

/** Ab dieser Breite stehen die Karten nebeneinander. */
export const WIDE = 620;

/** Antippbarer Knopf mit Text */
export function button(v: BioView, r: Rect, text: string, id: string, o: { on?: boolean; good?: boolean; bad?: boolean; accent?: string; aria?: string; size?: number } = {}): void {
  const g = v.g;
  const accent = o.good ? v.th.series[2]! : o.bad ? v.th.series[1]! : (o.accent ?? v.th.series[0]!);
  const active = o.on || o.good || o.bad;
  g.save();
  g.shadowColor = withAlpha('#000000', v.th.dark ? 0.35 : 0.12);
  g.shadowBlur = 8;
  g.shadowOffsetY = 2;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = mixColor(v.th.bg, accent, active ? 0.2 : 0.06);
  g.fill();
  g.restore();
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.strokeStyle = active ? accent : withAlpha(v.th.text, 0.22);
  g.lineWidth = active ? 2.5 : 1;
  g.stroke();
  g.restore();
  const size = o.size ?? 15;
  const lines = wrap(v, text, r.w - 12, size, 650).slice(0, 2);
  lines.forEach((s, i) => label(v, s, r.x + r.w / 2, r.y + r.h / 2 + (i - (lines.length - 1) / 2) * (size * 1.2) + 1, { size, weight: 650, align: 'center' }));
  v.hit(id, r, o.aria ?? text);
}

/** Schrift so verkleinern, dass der Text in die Breite passt (nicht unter 11 px) */
export function fit(v: BioView, s: string, width: number, size: number, weight: number | string = 400): number {
  let k = size;
  while (k > 11 && measure(v, s, k, weight) > width) k -= 0.5;
  return k;
}

export function centered(v: BioView, s: string, cx: number, y: number, width: number, size = 13, color?: string, weight: number | string = 400): number {
  const lines = wrap(v, s, width, size, weight);
  lines.forEach((l, i) => label(v, l, cx, y + i * size * 1.25, { size, color, weight, align: 'center' }));
  return lines.length * size * 1.25;
}

/** Fragezeichen für verdeckte Ergebnisse */
export function question(v: BioView, x: number, y: number, size: number): void {
  label(v, '?', x, y, { size, weight: 800, align: 'center', color: v.th.muted });
}

/** Verhältnisse wie „9 : 3 : 3 : 1“ beim Umbruch zusammenhalten */
export const keepRatios = (s: string): string => s.replace(/(\d) : (?=\d)/g, '$1\u00a0:\u00a0');
