/** Bild zur Übungsaufgabe. Die gesuchte Antwort ist darin nie zu sehen. */
import { drawArrowHead, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, type View } from './common';
import { drawBifurcation } from './diagram';
import { cantor, coastLine, koch, kochEdge, logisticStep, lotkaVolterra, lvEquilibrium, lvParams, sierpinski, WINDOWS, type Pt } from './model';
import type { DIMENSION_CASES } from './tasks';

export type StageId = (typeof DIMENSION_CASES)[number]['id'];
export type Sketch =
  | { type: 'food' }
  | { type: 'parabola'; r: number; x0?: number }
  | { type: 'waves' }
  | { type: 'orbit'; r: number }
  | { type: 'values'; values: number[] }
  | { type: 'stages'; id: StageId }
  | { type: 'rings' }
  | { type: 'spiral' }
  | { type: 'feigen' }
  | { type: 'coast' };

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  panel(v, r);
  text(v, v.say('Skizze', 'Sketch'), r.x + 10, r.y + 17, { size: 12, weight: 600, color: v.th.muted });
  const b: Rect = { x: r.x + 14, y: r.y + 28, w: r.w - 28, h: r.h - 40 };
  if (b.h < 40 || b.w < 60) return;
  if (s.type === 'food') return food(v, b);
  if (s.type === 'parabola') return parabola(v, b, s.r, s.x0);
  if (s.type === 'waves' || s.type === 'rings' || s.type === 'spiral') return lv(v, b, s.type);
  if (s.type === 'orbit') {
    let x = 0.2;
    return values(v, b, Array.from({ length: 24 }, () => (x = logisticStep(s.r, x))));
  }
  if (s.type === 'values') return values(v, b, s.values);
  if (s.type === 'stages') return stages(v, b, s.id);
  if (s.type === 'feigen') {
    drawBifurcation(v, b, WINDOWS.ganz);
    return;
  }
  const line = coastLine('kueste');
  const k = Math.min(b.w, b.h * 2.2);
  stroke(v, line.map(([x, y]) => [b.x + (b.w - k) / 2 + x * k, b.y + b.h * 0.75 - y * k]), v.th.series[0]!, 1.4);
}

function stroke(v: View, pts: readonly Pt[], color: string, width = 2, dash: number[] = []): void {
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

function dot(v: View, x: number, y: number, r: number, color: string): void {
  v.g.save();
  v.g.fillStyle = color;
  v.g.beginPath();
  v.g.arc(x, y, r, 0, Math.PI * 2);
  v.g.fill();
  v.g.restore();
}

/** Zwei Bestände mit ihren Änderungen als Kästen und Pfeile. */
function food(v: View, b: Rect): void {
  const w = Math.min(130, b.w * 0.32);
  const h = Math.min(56, b.h * 0.4);
  const cy = b.y + b.h / 2;
  const x1 = b.x + b.w * 0.27 - w / 2;
  const x2 = b.x + b.w * 0.73 - w / 2;
  const g = v.g;
  const boxes = [
    [x1, v.say('Beute x', 'prey x'), v.th.series[2]!],
    [x2, v.say('Räuber y', 'predators y'), v.th.series[1]!],
  ] as const;
  for (const [x, label, col] of boxes) {
    g.save();
    g.fillStyle = withAlpha(col, 0.18);
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.fillRect(x, cy - h / 2, w, h);
    g.strokeRect(x, cy - h / 2, w, h);
    g.restore();
    text(v, label, x + w / 2, cy, { size: 13, weight: 700, align: 'center', base: 'middle' });
  }
  const arrow = (ax: number, ay: number, bx: number, by: number) => {
    stroke(v, [[ax, ay], [bx, by]], v.th.text, 1.8);
    drawArrowHead(g, bx, by, Math.atan2(by - ay, bx - ax), 9, v.th.text);
  };
  arrow(x1 + w, cy, x2, cy);
  text(v, v.say('frisst', 'eaten'), (x1 + w + x2) / 2, cy - 8, { size: 12, align: 'center', color: v.th.muted });
  const room = (b.h - h) / 2;
  if (room < 30) return;
  const len = Math.min(34, room - 14);
  arrow(x1 + w / 2, cy - h / 2 - len, x1 + w / 2, cy - h / 2 - 2);
  text(v, v.say('Geburten', 'births'), x1 + w / 2, cy - h / 2 - len - 5, { size: 12, align: 'center', color: v.th.muted });
  arrow(x2 + w / 2, cy + h / 2, x2 + w / 2, cy + h / 2 + len);
  text(v, v.say('Sterben', 'deaths'), x2 + w / 2, cy + h / 2 + len + 14, { size: 12, align: 'center', color: v.th.muted });
}

/** Parabel y = r·x·(1 − x) mit Winkelhalbierender. */
function parabola(v: View, b: Rect, r: number, x0?: number): void {
  const k = Math.min(b.w - 20, b.h - 18);
  const ox = b.x + (b.w - k) / 2;
  const oy = b.y + b.h - 16;
  const P = (x: number, y: number): Pt => [ox + x * k, oy - y * k];
  stroke(v, [P(0, 1), P(0, 0), P(1, 0)], v.th.axis, 1.2);
  stroke(v, [P(0, 0), P(1, 1)], v.th.muted, 1.4, [5, 4]);
  stroke(v, Array.from({ length: 61 }, (_, i) => P(i / 60, logisticStep(r, i / 60))), v.th.series[0]!, 2.4);
  if (x0 !== undefined) {
    dot(v, ...P(x0, 0), 5, v.th.series[1]!);
    text(v, 'x₀', P(x0, 0)[0], oy + 14, { size: 12, align: 'center' });
  }
}

/** Schema zu Lotka-Volterra ohne Zahlen: Wellen, Ringe oder Spirale. */
function lv(v: View, b: Rect, kind: 'waves' | 'rings' | 'spiral'): void {
  if (kind === 'waves') {
    const o = lotkaVolterra(lvParams(1, 1.5), 30, 5, 14, 0.05);
    const top = Math.max(...o.x);
    const map = (ys: number[]): Pt[] => ys.map((y, i) => [b.x + (i / (ys.length - 1)) * b.w, b.y + b.h - 4 - (y / top) * (b.h - 8)]);
    stroke(v, map(o.x), v.th.series[2]!);
    stroke(v, map(o.y), v.th.series[1]!, 2, [6, 3]);
    return;
  }
  const p = lvParams(1, 1.5, kind === 'spiral' ? 60 : undefined);
  const eq = lvEquilibrium(p)!;
  const starts = kind === 'rings' ? [1.25, 1.6, 2] : [2];
  const orbits = starts.map((f) => lotkaVolterra(p, eq[0] * f, eq[1], kind === 'spiral' ? 40 : 7, 0.05));
  const mx = Math.max(...orbits.flatMap((o) => o.x));
  const my = Math.max(...orbits.flatMap((o) => o.y));
  const map = (x: number, y: number): Pt => [b.x + (x / mx) * (b.w - 6) + 3, b.y + b.h - 3 - (y / my) * (b.h - 6)];
  stroke(v, [[b.x, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]], v.th.axis, 1.2);
  for (const o of orbits) stroke(v, o.x.map((x, i) => map(x, o.y[i]!)), v.th.series[0]!, 1.8);
  dot(v, ...map(...eq), 4.5, v.th.series[3]!);
}

function values(v: View, b: Rect, list: readonly number[]): void {
  const X = (i: number) => b.x + 6 + (i / (list.length - 1)) * (b.w - 12);
  const Y = (y: number) => b.y + b.h - 6 - y * (b.h - 12);
  stroke(v, [[b.x, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]], v.th.axis, 1.2);
  stroke(v, list.map((y, i) => [X(i), Y(y)]), withAlpha(v.th.series[0]!, 0.45), 1.2);
  list.forEach((y, i) => dot(v, X(i), Y(y), 4, v.th.series[0]!));
}

/** Stufen 0, 1 und 2 eines Fraktals nebeneinander (hochkant untereinander). */
function stages(v: View, b: Rect, id: StageId): void {
  const tall = b.h > b.w * 1.1;
  const w = tall ? b.w : b.w / 3;
  const h = tall ? b.h / 3 : b.h;
  for (let n = 0; n < 3; n++) {
    const cell: Rect = { x: b.x + (tall ? 0 : n * w), y: b.y + (tall ? n * h : 0), w, h };
    const inner: Rect = { x: cell.x + 4, y: cell.y + 2, w: cell.w - 8, h: cell.h - 20 };
    fractal(v, inner, id, n);
    text(v, `n = ${n}`, cell.x + cell.w / 2, cell.y + cell.h - 4, { size: 12, align: 'center', color: v.th.muted });
  }
}

export function fractal(v: View, r: Rect, id: StageId, n: number): void {
  const g = v.g;
  const c = v.th.series[0]!;
  const polygon = (pts: readonly Pt[], fill: string, line?: string) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = 1.2;
      g.stroke();
    }
  };
  g.save();
  if (id === 'koch') {
    const k = Math.min(r.w, r.h * 2.6);
    const x0 = r.x + (r.w - k) / 2;
    stroke(v, kochEdge([0, 0], [1, 0], n).map(([x, y]) => [x0 + x * k, r.y + r.h * 0.7 - y * k]), c, 1.6);
  } else if (id === 'sierpinski') {
    const k = Math.min(r.w, r.h / 0.866);
    const x0 = r.x + (r.w - k) / 2;
    const y0 = r.y + (r.h + k * 0.866) / 2;
    for (const t of sierpinski(n)) polygon(t.map(([x, y]) => [x0 + x * k, y0 - y * k]), c);
  } else if (id === 'cantor') {
    g.fillStyle = c;
    for (const [a, e] of cantor(n)) g.fillRect(r.x + a * r.w, r.y + r.h / 2 - 6, Math.max(1, (e - a) * r.w), 12);
  } else {
    // Teppich (8 von 9 Feldern) oder Kreuz (5 von 9 Feldern)
    const k = Math.min(r.w, r.h);
    const keep = id === 'teppich' ? [0, 1, 2, 3, 5, 6, 7, 8] : [1, 3, 4, 5, 7];
    const square = (x: number, y: number, s: number, depth: number) => {
      if (!depth) {
        g.fillStyle = c;
        g.fillRect(x, y, s + 0.3, s + 0.3);
        return;
      }
      for (const i of keep) square(x + (i % 3) * (s / 3), y + Math.floor(i / 3) * (s / 3), s / 3, depth - 1);
    };
    square(r.x + (r.w - k) / 2, r.y + (r.h - k) / 2, k, n);
  }
  g.restore();
}

/** Ganze Schneeflocke (für die Fraktal-Ansicht). */
export const snowflake = koch;
