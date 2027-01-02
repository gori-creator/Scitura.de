/** Dose: gleiches Volumen, anderer Radius; die Dose zeichnet sich neu und die Kurve O(r) zeigt den günstigsten Radius. */
import { drawImageFit, type Rect } from '../../../sim-core';
import type { Card } from '../../../sim-core/math';
import { bestRadius, canHeight, canSurface } from './model';
import { cylinder, dim, ellipse, glue, label, line, type View } from './ui';

export const R_MIN = 2.5;
export const R_MAX = 7;

export interface CanState {
  volume: number;
  r: number;
}

/** Fläche des Diagramms (zum Antippen) und Umrechnung in den Radius. */
export interface CanChart {
  plot: Rect;
}

export function radiusAt(chart: CanChart, x: number): number {
  const share = (x - chart.plot.x) / Math.max(1, chart.plot.w);
  return Math.round((R_MIN + Math.max(0, Math.min(1, share)) * (R_MAX - R_MIN)) * 10) / 10;
}

export function drawCan(v: View, rect: Rect, s: CanState): CanChart {
  // nebeneinander nur, wo viel Breite da ist; sonst bekommt die Dose die obere Hälfte
  const wide = rect.w > rect.h * 1.3;
  const a: Rect = wide ? { x: rect.x, y: rect.y, w: rect.w * 0.42, h: rect.h } : { x: rect.x, y: rect.y, w: rect.w, h: rect.h * 0.5 };
  const b: Rect = wide ? { x: rect.x + a.w, y: rect.y, w: rect.w - a.w, h: rect.h } : { x: rect.x, y: rect.y + a.h, w: rect.w, h: rect.h - a.h };
  const g = v.g;
  const best = bestRadius(s.volume);
  const h = canHeight(s.volume, s.r);
  // fester Maßstab rund um die günstigste Dose, damit man die Formänderung sieht
  const k = Math.max(0, Math.min((a.w - 96) / (2 * Math.max(s.r, best * 1.35)), (a.h - 100) / Math.max(h, best * 2.7)));
  const rx = s.r * k;
  const ry = rx * 0.24;
  const cx = a.x + a.w / 2 - 22;
  const bottom = a.y + a.h - 30 - ry * 0.3;
  const top = bottom - h * k;
  label(v, `V = ${v.fmt.num(s.volume, 0)} cm³`, a.x + a.w / 2, a.y + 15, { size: 14, weight: 700, maxW: a.w - 6 });
  // Schatten
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.14)';
  g.beginPath();
  ellipse(g, cx + 6, bottom + 3, rx * 1.12, ry * 1.1);
  g.fill();
  g.restore();
  cylinder(v, cx, top, bottom, rx, ry, { color: v.th.series[5]! });
  // Rillen wie bei einer Konservendose und Deckelrand
  g.save();
  g.strokeStyle = v.th.dark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.2)';
  g.lineWidth = 1.2;
  for (const y of [top + 7, bottom - 7, (top + bottom) / 2]) {
    if (bottom - top < 26) break;
    g.beginPath();
    ellipse(g, cx, y, rx, ry, 0, Math.PI);
    g.stroke();
  }
  g.beginPath();
  ellipse(g, cx, top, rx * 0.86, ry * 0.8);
  g.stroke();
  g.restore();
  line(v, [cx, top], [cx + rx, top], v.th.text, 1.8);
  label(v, `r = ${v.fmt.num(s.r, 1)} cm`, cx, top - ry - 10, { size: 13.5 });
  dim(v, [cx + rx, top], [cx + rx, bottom], v.veiled ? 'h = ?' : `h ${v.fmt.rel(h, 1)} ${v.fmt.num(h, 1)} cm`, [10, 0], { size: 13.5, maxW: a.x + a.w - cx - rx - 14 });

  // Diagramm O(r)
  const plot: Rect = { x: b.x + 46, y: b.y + 36, w: Math.max(0, b.w - 60), h: Math.max(0, b.h - 76) };
  label(v, v.say('Oberfläche O in cm²', 'Surface area O in cm²'), b.x + b.w / 2, b.y + 15, { size: 13.5, weight: 700, maxW: b.w - 6 });
  const lo = canSurface(s.volume, best) * 0.9;
  const hi = Math.max(canSurface(s.volume, R_MIN), canSurface(s.volume, R_MAX)) * 1.03;
  const X = (r: number) => plot.x + ((r - R_MIN) / (R_MAX - R_MIN)) * plot.w;
  const Y = (o: number) => plot.y + plot.h - ((o - lo) / (hi - lo)) * plot.h;
  const step = [20, 50, 100, 200, 500].find((st) => (hi - lo) / st <= 5) ?? 500;
  for (let o = Math.ceil(lo / step) * step; o <= hi; o += step) {
    line(v, [plot.x, Y(o)], [plot.x + plot.w, Y(o)], v.th.gridMinor, 1);
    label(v, v.fmt.num(o, 0), plot.x - 7, Y(o), { size: 12, weight: 500, align: 'right', color: v.th.muted });
  }
  for (let r = 3; r <= R_MAX; r++) {
    line(v, [X(r), plot.y + plot.h], [X(r), plot.y + plot.h + 4], v.th.axis, 1.2);
    label(v, v.fmt.num(r, 0), X(r), plot.y + plot.h + 14, { size: 12, weight: 500, color: v.th.muted });
  }
  line(v, [plot.x, plot.y + plot.h], [plot.x + plot.w, plot.y + plot.h], v.th.axis, 1.5);
  line(v, [plot.x, plot.y], [plot.x, plot.y + plot.h], v.th.axis, 1.5);
  label(v, v.say('Radius r in cm', 'radius r in cm'), plot.x + plot.w / 2, plot.y + plot.h + 31, { size: 12.5, color: v.th.muted, maxW: plot.w });
  if (v.veiled) {
    label(v, '?', plot.x + plot.w / 2, plot.y + plot.h / 2, { size: 40, color: v.th.series[0]! });
    return { plot };
  }
  g.save();
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 3;
  g.beginPath();
  for (let i = 0; i <= 90; i++) {
    const r = R_MIN + (i / 90) * (R_MAX - R_MIN);
    if (i) g.lineTo(X(r), Y(canSurface(s.volume, r)));
    else g.moveTo(X(r), Y(canSurface(s.volume, r)));
  }
  g.stroke();
  g.restore();
  line(v, [X(best), plot.y + 14], [X(best), plot.y + plot.h], v.th.series[2]!, 1.8, [5, 4]);
  label(v, v.say('h = 2r', 'h = 2r'), X(best), plot.y + 6, { size: 12.5, color: v.th.series[2]! });
  for (const [r, color, rad] of [
    [best, v.th.series[2]!, 4.5],
    [s.r, v.th.series[1]!, 7],
  ] as const) {
    g.fillStyle = color;
    g.beginPath();
    ellipse(g, X(r), Y(canSurface(s.volume, r)), rad, rad);
    g.fill();
  }
  return { plot };
}

export function canCards(v: View, s: CanState, wide: boolean, photo: HTMLImageElement | ImageBitmap | null): Card[] {
  const num = (x: number, d = 2) => v.fmt.num(x, d);
  const q = (head: string, value: number, unit: string, d = 1) => (v.veiled ? `${head} = ?` : glue(`${head} ≈ ${num(value, d)} ${unit}`));
  const best = bestRadius(s.volume);
  const o = canSurface(s.volume, s.r);
  const extra = (100 * o) / canSurface(s.volume, best) - 100;
  const rows = [
    { text: q(v.say('h = V : (π · r²)', 'h = V ÷ (π · r²)'), canHeight(s.volume, s.r), 'cm') },
    { text: glue(v.say('O = 2π · r² + 2V : r', 'O = 2π · r² + 2V ÷ r')) },
    { text: q('O', o, 'cm²'), big: true },
  ];
  const bestRows = [
    { text: q(v.say('Günstigster Radius r', 'Best radius r'), best, 'cm', 2), dot: v.th.series[2]! },
    { text: q(v.say('Kleinste Oberfläche', 'Smallest surface'), canSurface(s.volume, best), 'cm²') },
    { text: v.veiled ? '' : glue(extra < 0.05 ? v.say('Das ist die günstigste Dose.', 'This is the best can.') : v.say(`Deine Dose braucht ${num(extra, 1)} % mehr.`, `Your can needs ${num(extra, 1)} % more.`)), muted: true },
  ];
  if (!wide) return [{ title: v.say('Deine Dose', 'Your can'), color: v.th.series[1]!, rows: [rows[0]!, rows[2]!, bestRows[0]!, bestRows[2]!] }];
  const real: Card = {
    title: v.say('Echte Dosen', 'Real cans'),
    color: v.th.series[5]!,
    optional: true,
    rows: [{ text: v.say('Getränkedosen sind schlanker: besser zu greifen und weniger vom dickeren Deckelblech.', 'Drinks cans are slimmer: easier to hold and less of the thicker lid metal.'), muted: true }],
    figure: photo ? { height: () => 84, paint: (r) => drawImageFit(v.g, photo, r) } : undefined,
  };
  return [{ title: v.say('Deine Dose', 'Your can'), color: v.th.series[1]!, rows }, { title: v.say('Günstigste Dose', 'Best can'), color: v.th.series[2]!, rows: bestRows }, real];
}
