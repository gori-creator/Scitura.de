/** Farben und kleine Zeichenhilfen aller Ansichten. */
import { mixColor, roundRect, withAlpha } from '../../../sim-core';
import { label, type BioView } from '../../../sim-core/bio';

export interface DnaColors {
  /** alter Strang */
  old: string;
  /** zweiter Strang der noch nicht verdoppelten Helix */
  partner: string;
  /** neuer Strang */
  fresh: string;
  /** RNA-Primer */
  rna: string;
  phosphate: string;
  sugar: string;
  helicase: string;
  primase: string;
  polymerase: string;
  ligase: string;
}

export function dnaColors(th: BioView['th']): DnaColors {
  const [blue, red, green, orange, violet, teal] = th.series as [string, string, string, string, string, string];
  const slate = mixColor(blue, th.muted, 0.78);
  const rna = mixColor(red, violet, 0.42);
  return {
    old: slate,
    partner: mixColor(slate, teal, 0.55),
    fresh: violet,
    rna,
    phosphate: mixColor(orange, '#ffffff', 0.22),
    sugar: mixColor(teal, th.muted, 0.45),
    helicase: teal,
    primase: rna,
    polymerase: mixColor(green, th.muted, 0.35),
    ligase: orange,
  };
}

/** Schild mit Rahmen; bleibt innerhalb von `min` bis `max`. */
export function tag(v: BioView, s: string, x: number, y: number, o: { color?: string; size?: number; min?: number; max?: number } = {}): void {
  const size = o.size ?? 12;
  const g = v.g;
  g.save();
  g.font = `600 ${size}px ${v.th.font}`;
  const w = g.measureText(s).width + 14;
  let left = x - w / 2;
  if (o.max !== undefined) left = Math.min(left, o.max - w);
  if (o.min !== undefined) left = Math.max(left, o.min);
  roundRect(g, left, y - size / 2 - 5, w, size + 10, 7);
  g.fillStyle = withAlpha(v.th.bg, 0.93);
  g.fill();
  g.strokeStyle = withAlpha(o.color ?? v.th.text, 0.6);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  label(v, s, left + 7, y, { size, weight: 600 });
}

/** Kugel mit Glanzlicht */
export function ball(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  if (!(r > 0)) return;
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  grad.addColorStop(0, mixColor(color, '#ffffff', 0.55));
  grad.addColorStop(0.55, color);
  grad.addColorStop(1, mixColor(color, '#000000', 0.35));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** runde Stange mit Kontur und Glanz, für Rückgrate und Basen */
export function rod(g: CanvasRenderingContext2D, pts: readonly { x: number; y: number }[], width: number, color: string, cap: CanvasLineCap = 'round'): void {
  if (pts.length < 2) return;
  const path = (dx: number, dy: number) => {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p.x + dx, p.y + dy) : g.moveTo(p.x + dx, p.y + dy)));
    g.stroke();
  };
  g.save();
  g.lineJoin = 'round';
  g.lineCap = cap === 'round' ? 'butt' : cap;
  g.strokeStyle = mixColor(color, '#000000', 0.42);
  g.lineWidth = width + 2;
  path(0, 0);
  g.lineCap = cap;
  g.strokeStyle = color;
  g.lineWidth = width;
  path(0, 0);
  g.strokeStyle = mixColor(color, '#ffffff', 0.45);
  g.lineWidth = width * 0.28;
  path(-width * 0.14, -width * 0.2);
  g.restore();
}

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
export const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
