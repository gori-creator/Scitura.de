/**
 * Skizze zu einer Übungsaufgabe: Graph des Integranden mit getönter Fläche
 * oder der Drehkörper. Ohne y-Zahlen und ohne Werte, damit die Skizze die
 * Lösung nicht verrät.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { panel, text, type View } from './common';

export type Fn =
  | { id: 'pow'; c: number; p: number }
  | { id: 'exp'; c: number; k: number }
  | { id: 'lor'; c: number }
  | { id: 'eabs'; c: number; m: number }
  | { id: 'line' }
  | { id: 'shift' }
  | { id: 'under' };

export interface Sketch {
  fn: Fn;
  /** Sichtbarer x-Bereich */
  x: readonly [number, number];
  /** Getönte Fläche; ±Infinity läuft bis zum Bildrand */
  fill: readonly [number, number];
  /** Beschriftete Stellen auf der Achse */
  marks: readonly number[];
  /** Andere Beschriftung einer Marke (wenn b außerhalb des Maßstabs liegt) */
  labels?: Readonly<Record<number, string>>;
  /** Achsenname */
  axis?: 'x' | 't' | 'r';
  /** Drehkörper statt Graph */
  body?: boolean;
}

export function value(f: Fn, x: number): number {
  switch (f.id) {
    case 'pow':
      return f.c * Math.pow(Math.abs(x), -f.p);
    case 'exp':
      return f.c * Math.exp(-f.k * x);
    case 'lor':
      return f.c / (1 + x * x);
    case 'eabs':
      return f.c * Math.exp(-Math.abs(x) / f.m);
    case 'line':
      return x;
    case 'shift':
      return 1 / (x + 5);
    case 'under':
      return (0.55 + 0.25 * Math.sin(3 * x)) / (x * x);
  }
}

/** Höhe des Ausschnitts: Pole laufen oben aus dem Bild. */
function topOf(s: Sketch): number {
  const [a, b] = s.x;
  if (s.fn.id === 'line') return b;
  // Nur wenn die Fläche bis an den Pol reicht, läuft die Kurve oben hinaus
  const pole = s.fn.id === 'pow' && s.fill[0] <= Math.max(0, a);
  const from = pole ? (b - Math.max(0, a)) * 0.12 : Math.max(a, s.fill[0]);
  const at = s.fn.id === 'lor' || s.fn.id === 'eabs' ? value(s.fn, 0) : value(s.fn, from);
  return at * (s.fn.id === 'pow' && !pole ? 1.5 : 1.12);
}

const markText = (v: View, x: number): string => v.fmt.num(x, 2);

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  panel(v, r);
  text(v, v.say('Skizze', 'Sketch'), r.x + 10, r.y + 17, { size: 12, weight: 600, color: v.th.muted });
  const box: Rect = { x: r.x + 16, y: r.y + 26, w: r.w - 32, h: r.h - 26 - 24 };
  if (s.body) drawBodySketch(v, box, s);
  else drawGraph(v, box, s);
}

function drawGraph(v: View, b: Rect, s: Sketch): void {
  const g = v.g;
  const [x0, x1] = s.x;
  const top = topOf(s);
  const low = s.fn.id === 'line' ? -top : 0;
  const X = (x: number) => b.x + ((x - x0) / (x1 - x0)) * b.w;
  const Y = (y: number) => b.y + b.h - ((Math.max(low - top, Math.min(top * 1.6, y)) - low) / (top - low)) * b.h;
  const col = v.th.series[0]!;
  const sample = (a: number, z: number) => {
    const n = 160;
    const pole = s.fn.id === 'pow';
    return Array.from({ length: n + 1 }, (_, i) => {
      // Am Pol dichter abtasten
      const u = pole && a >= 0 && a < 0.5 ? (i / n) ** 2 : i / n;
      const x = a + (z - a) * u;
      return [x, value(s.fn, pole && Math.abs(x) < 1e-4 ? 1e-4 : x)] as const;
    });
  };
  g.save();
  g.beginPath();
  g.rect(b.x, b.y, b.w, b.h + 1);
  g.clip();
  const from = Math.max(x0, s.fill[0]);
  const to = Math.min(x1, s.fill[1]);
  // Fläche, bei einem Pol im Inneren in zwei Stücken
  const inner = s.fn.id === 'pow' && from < 0 && to > 0;
  const parts: [number, number][] = inner ? [[from, -1e-4], [1e-4, to]] : [[from, to]];
  g.fillStyle = withAlpha(col, 0.28);
  for (const [a, z] of parts) {
    const pts = inner && z <= 0 ? sample(-z, -a).map(([x, y]) => [-x, y] as const).reverse() : sample(a, z);
    g.beginPath();
    g.moveTo(X(a), Y(0));
    for (const [x, y] of pts) g.lineTo(X(x), Y(y));
    g.lineTo(X(z), Y(0));
    g.fill();
  }
  g.strokeStyle = col;
  g.lineWidth = 2.4;
  const curves: (readonly (readonly [number, number])[])[] =
    s.fn.id === 'pow'
      ? x0 < 0
        ? [sample(1e-4, -x0).map(([x, y]) => [-x, y] as const), sample(1e-4, x1)]
        : [sample(Math.max(x0, 1e-4), x1)]
      : [sample(s.fn.id === 'shift' ? Math.max(x0, 0) : x0, x1)];
  if (s.fn.id === 'under') curves.push(sample(Math.max(x0, 0.4), x1).map(([x]) => [x, 1 / (x * x)] as const));
  curves.forEach((pts, i) => {
    g.beginPath();
    g.setLineDash(s.fn.id === 'under' && i === 1 ? [6, 4] : []);
    pts.forEach(([x, y], k) => (k ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
    g.stroke();
  });
  g.setLineDash([]);
  g.restore();
  // Achsen
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(b.x, Y(0));
  g.lineTo(b.x + b.w, Y(0));
  if (x0 <= 0 && x1 >= 0) {
    g.moveTo(X(0), b.y);
    g.lineTo(X(0), b.y + b.h);
  }
  g.stroke();
  g.setLineDash([4, 3]);
  g.strokeStyle = v.th.series[1]!;
  for (const m of s.marks) {
    if (m === 0) continue;
    g.beginPath();
    g.moveTo(X(m), b.y);
    g.lineTo(X(m), b.y + b.h);
    g.stroke();
  }
  g.restore();
  const base = b.y + b.h + 16;
  const xs: number[] = [];
  for (const m of s.marks) {
    // Die 0 weicht, wenn eine andere Marke fast an derselben Stelle steht
    if (m === 0 && s.marks.some((o) => o !== 0 && Math.abs(X(o) - X(0)) < 24)) continue;
    text(v, s.labels?.[m] ?? markText(v, m), X(m), base, { size: 12, align: 'center' });
    xs.push(X(m));
  }
  const clear = (x: number) => xs.every((q) => Math.abs(q - x) > 44);
  if (s.fill[1] === Infinity) text(v, '→ ∞', b.x + b.w, base, { size: 12, align: 'right' });
  if (s.fill[0] === -Infinity) text(v, '−∞ ←', b.x, base, { size: 12 });
  const name = s.axis ?? 'x';
  const ax = b.x + b.w * (s.fill[1] === Infinity ? 0.78 : 0.97);
  if (clear(ax)) text(v, name, ax, base, { size: 12, color: v.th.muted, align: 'center' });
}

/** Drehkörper aus y = f(x), abgeschnitten am rechten Rand. */
function drawBodySketch(v: View, b: Rect, s: Sketch): void {
  const g = v.g;
  const a = s.fill[0];
  const end = a + 5;
  const cy = b.y + b.h / 2;
  const R = Math.max(4, Math.min(b.h / 2 - 4, b.w * 0.3));
  const f0 = value(s.fn, a);
  const X = (x: number) => b.x + R * 0.25 + ((x - a) / (end - a)) * (b.w - R * 0.25 - 4);
  const Y = (x: number) => (value(s.fn, x) / f0) * R;
  const col = v.th.series[0]!;
  const pts = Array.from({ length: 101 }, (_, i) => a + ((end - a) * i) / 100);
  g.save();
  g.strokeStyle = v.th.axis;
  g.setLineDash([6, 4]);
  g.beginPath();
  g.moveTo(b.x, cy);
  g.lineTo(b.x + b.w, cy);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = withAlpha(col, 0.26);
  g.beginPath();
  pts.forEach((x, i) => (i ? g.lineTo(X(x), cy - Y(x)) : g.moveTo(X(x), cy - Y(x))));
  for (let i = pts.length - 1; i >= 0; i--) g.lineTo(X(pts[i]!), cy + Y(pts[i]!));
  g.closePath();
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 2;
  for (const sign of [-1, 1]) {
    g.beginPath();
    pts.forEach((x, i) => (i ? g.lineTo(X(x), cy + sign * Y(x)) : g.moveTo(X(x), cy + sign * Y(x))));
    g.stroke();
  }
  g.beginPath();
  g.ellipse(X(a), cy, R * 0.2, R, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  const base = b.y + b.h + 16;
  text(v, `x = ${markText(v, a)}`, b.x, base, { size: 12 });
  text(v, '→ ∞', b.x + b.w, base, { size: 12, align: 'right' });
}
