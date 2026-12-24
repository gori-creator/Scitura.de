/**
 * Landkarte mit Höhenlinien. Die Höhenzahlen stehen in Lücken der Linien,
 * nie auf einer Linie. Gleiche Einheiten in beiden Richtungen (`equal`),
 * damit rechte Winkel rechte Winkel bleiben.
 */
import { drawArrowHead, mixColor, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { contourSegments, levelsFor, SQUARE, type Box2, type Fn2, type Pt, type Segment } from './model';

export interface MapSpec {
  f: Fn2;
  box?: Box2;
  /** Abstand der Höhenlinien oder feste Höhen */
  step?: number;
  levels?: readonly number[];
  /** Eigene Höhe, dick hervorgehoben */
  mark?: number;
  equal?: boolean;
  /** Höhenzahlen eintragen */
  numbers?: boolean;
  /** Stellen (Weltkoordinaten), an denen keine Zahl stehen soll */
  avoid?: readonly Pt[];
  names?: readonly [string, string];
  digits?: number;
  fill?: boolean;
}

export interface MapView {
  plot: Rect;
  px: (p: Pt) => Pt;
  world: (x: number, y: number) => Pt;
  levels: number[];
}

const hit = (a: Rect, x: number, y: number, pad = 0): boolean => x >= a.x - pad && x <= a.x + a.w + pad && y >= a.y - pad && y <= a.y + a.h + pad;
const overlap = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Liegt ein Stück der Strecke im Rechteck? (Abtasten genügt bei kurzen Strecken.) */
const crosses = (a: Rect, s: Segment): boolean => [0, 0.25, 0.5, 0.75, 1].some((t) => hit(a, s[0][0] + (s[1][0] - s[0][0]) * t, s[0][1] + (s[1][1] - s[0][1]) * t, 1));

export const levelColor = (v: View, lo: number, hi: number, z: number): string => {
  const t = Math.max(0, Math.min(1, (z - lo) / Math.max(1e-9, hi - lo)));
  return t < 0.5 ? mixColor(v.th.series[0]!, v.th.series[2]!, t * 2) : mixColor(v.th.series[2]!, v.th.series[3]!, t * 2 - 1);
};

export function mapFrame(r: Rect, box: Box2, equal = true): { plot: Rect; px: (p: Pt) => Pt; world: (x: number, y: number) => Pt } {
  const left = 30;
  const bottom = 30;
  let w = Math.max(40, r.w - left - 12);
  let h = Math.max(40, r.h - bottom - 14);
  if (equal) {
    const k = Math.min(w / (box.x1 - box.x0), h / (box.y1 - box.y0));
    w = k * (box.x1 - box.x0);
    h = k * (box.y1 - box.y0);
  }
  const plot: Rect = { x: r.x + left + (r.w - left - 12 - w) / 2, y: r.y + 12 + (r.h - bottom - 14 - h) / 2, w, h };
  return {
    plot,
    px: ([x, y]) => [plot.x + ((x - box.x0) / (box.x1 - box.x0)) * plot.w, plot.y + plot.h - ((y - box.y0) / (box.y1 - box.y0)) * plot.h],
    world: (x, y) => [box.x0 + ((x - plot.x) / plot.w) * (box.x1 - box.x0), box.y0 + ((plot.y + plot.h - y) / plot.h) * (box.y1 - box.y0)],
  };
}

export function ticksFor(a: number, b: number, max = 6): number[] {
  const span = b - a;
  const step = [0.5, 1, 2, 4, 5, 10, 20, 50, 100, 200, 500].find((s) => span / s <= max) ?? 1000;
  const out: number[] = [];
  for (let k = Math.ceil(a / step - 1e-9); k * step <= b + 1e-9; k++) out.push(k * step);
  return out;
}

export function axisLabels(v: View, plot: Rect, box: Box2, names: readonly [string, string], marks: readonly Pt[] = []): void {
  // Zahlen an Stellen weglassen, an denen ein Randpunkt liegt
  const free = (x: number, y: number) => marks.every((m) => Math.hypot(m[0] - x, m[1] - y) > 20);
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.strokeRect(plot.x, plot.y, plot.w, plot.h);
  g.restore();
  const count = (len: number, each: number) => Math.max(2, Math.min(6, Math.floor(len / each)));
  for (const t of ticksFor(box.x0, box.x1, count(plot.w, 34))) {
    const x = plot.x + ((t - box.x0) / (box.x1 - box.x0)) * plot.w;
    if (x > plot.x + plot.w - 14 || !free(x, plot.y + plot.h + 8)) continue;
    text(v, v.fmt.num(t, 1), x, plot.y + plot.h + 13, { size: 12, color: v.th.muted, align: 'center' });
  }
  for (const t of ticksFor(box.y0, box.y1, count(plot.h, 20))) {
    const y = plot.y + plot.h - ((t - box.y0) / (box.y1 - box.y0)) * plot.h;
    if (y < plot.y + 12 || !free(plot.x - 8, y)) continue;
    text(v, v.fmt.num(t, 1), plot.x - 5, y, { size: 12, color: v.th.muted, align: 'right', base: 'middle' });
  }
  text(v, names[0], plot.x + plot.w, plot.y + plot.h + 14, { size: 13, weight: 700, align: 'right' });
  text(v, names[1], plot.x - 8, plot.y + 8, { size: 13, weight: 700, align: 'right' });
}

export function drawMap(v: View, r: Rect, spec: MapSpec): MapView {
  const box = spec.box ?? SQUARE;
  const g = v.g;
  const fr = mapFrame(r, box, spec.equal ?? true);
  const { plot, px } = fr;
  const levels = [...(spec.levels ?? levelsFor(spec.f, spec.step ?? 0.5, box))];
  const lo = levels[0] ?? 0;
  const hi = levels[levels.length - 1] ?? 1;
  if (spec.fill ?? true) {
    const n = 40;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const z = spec.f(box.x0 + ((box.x1 - box.x0) * (i + 0.5)) / n, box.y0 + ((box.y1 - box.y0) * (j + 0.5)) / n);
        g.fillStyle = withAlpha(levelColor(v, lo, hi, z), v.th.dark ? 0.2 : 0.13);
        g.fillRect(plot.x + (i * plot.w) / n, plot.y + plot.h - ((j + 1) * plot.h) / n, plot.w / n + 0.6, plot.h / n + 0.6);
      }
  }
  const all = [...levels];
  if (spec.mark !== undefined) all.push(spec.mark);
  const lines = all.map((c) => contourSegments(spec.f, c, box).map((s) => [px(s[0]), px(s[1])] as Segment));
  // Zahlen setzen: eine je Höhe, in einer Lücke der eigenen Linie, fern von allen anderen
  const labels: { box: Rect; s: string; i: number }[] = [];
  const blocked = (spec.avoid ?? []).map((p) => {
    const [x, y] = px(p);
    return { x: x - 16, y: y - 16, w: 32, h: 32 };
  });
  if (spec.numbers ?? true) {
    const every = levels.length > 9 ? 2 : 1;
    all.forEach((c, i) => {
      if (i >= levels.length || (i % every !== 0 && levels.length > 9)) return;
      const s = v.fmt.num(c, spec.digits ?? 2);
      const w = measure(v, s, 12, 700) + 6;
      let best: Rect | null = null;
      let score = Infinity;
      for (const seg of lines[i]!) {
        const cx = (seg[0][0] + seg[1][0]) / 2;
        const cy = (seg[0][1] + seg[1][1]) / 2;
        const b: Rect = { x: cx - w / 2, y: cy - 8, w, h: 16 };
        if (b.x < plot.x + 2 || b.x + b.w > plot.x + plot.w - 2 || b.y < plot.y + 2 || b.y + b.h > plot.y + plot.h - 2) continue;
        // bevorzugt nahe der Diagonale nach rechts oben
        const d = Math.abs((cx - plot.x) / plot.w - (plot.y + plot.h - cy) / plot.h);
        if (d >= score) continue;
        if (blocked.some((o) => overlap(o, b)) || labels.some((o) => overlap(o.box, b))) continue;
        if (lines.some((other, k) => k !== i && other.some((q) => crosses(b, q)))) continue;
        best = b;
        score = d;
      }
      if (best) labels.push({ box: best, s, i });
    });
  }
  g.save();
  g.lineCap = 'round';
  lines.forEach((segs, i) => {
    const marked = i >= levels.length;
    g.strokeStyle = marked ? v.th.text : levelColor(v, lo, hi, all[i]!);
    g.lineWidth = marked ? 3.2 : 1.8;
    g.beginPath();
    for (const [a, b] of segs) {
      if (labels.some((l) => crosses(l.box, [a, b]))) continue;
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
    }
    g.stroke();
  });
  g.restore();
  for (const l of labels) text(v, l.s, l.box.x + l.box.w / 2, l.box.y + l.box.h / 2, { size: 12, weight: 700, align: 'center', base: 'middle' });
  axisLabels(v, plot, box, spec.names ?? ['x', 'y'], (spec.avoid ?? []).map(px));
  return { ...fr, levels };
}

/** Pfeil in Pixeln. */
export function arrowPx(v: View, a: Pt, b: Pt, color: string, width = 3, dash = false): void {
  const g = v.g;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 2) return;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = Math.min(11, len * 0.6);
  g.save();
  g.strokeStyle = g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  if (dash) g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0] - Math.cos(ang) * head * 0.7, b[1] - Math.sin(ang) * head * 0.7);
  g.stroke();
  drawArrowHead(g, b[0], b[1], ang, head);
  g.restore();
}

export function dot(v: View, p: Pt, color: string, radius = 6, hollow = false): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(p[0], p[1], radius, 0, Math.PI * 2);
  g.fillStyle = hollow ? v.th.bg : color;
  g.fill();
  g.lineWidth = hollow ? 2.5 : 1.5;
  g.strokeStyle = hollow ? color : v.th.bg;
  g.stroke();
  g.restore();
}
