/** Zeichnen von Körpern in Parallelprojektion, Maßlinien und Punktmarken. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { frontFaces, projectLines, type Line, type P2, type Projection, type Solid, type V3 } from './model';

/** Abbildung von Bildebene (nach oben) auf die Zeichenfläche. */
export interface Frame {
  x: (u: number) => number;
  y: (v: number) => number;
  s: number;
}

export function bounds(solids: readonly Solid[], pr: Projection): { u0: number; u1: number; v0: number; v1: number } {
  const pts = solids.flatMap((s) => s.v);
  const us = pts.map(pr.u);
  const vs = pts.map(pr.v);
  return { u0: Math.min(...us), u1: Math.max(...us), v0: Math.min(...vs), v1: Math.max(...vs) };
}

/** Bildausschnitt so wählen, dass die Körper in das Rechteck passen (mittig). */
export function fitFrame(solids: readonly Solid[], pr: Projection, r: Rect, pad = 8): Frame {
  const b = bounds(solids, pr);
  const s = Math.max(0.1, Math.min((r.w - 2 * pad) / Math.max(1e-6, b.u1 - b.u0), (r.h - 2 * pad) / Math.max(1e-6, b.v1 - b.v0)));
  const ox = r.x + (r.w - (b.u1 - b.u0) * s) / 2 - b.u0 * s;
  const oy = r.y + (r.h + (b.v1 - b.v0) * s) / 2 + b.v0 * s;
  return { x: (u) => ox + u * s, y: (v) => oy - v * s, s };
}

export const frameAt = (ox: number, oy: number, s: number): Frame => ({ x: (u) => ox + u * s, y: (v) => oy - v * s, s });
export const point = (f: Frame, pr: Projection, p: V3): [number, number] => [f.x(pr.u(p)), f.y(pr.v(p))];

export function segment(v: View, a: readonly [number, number], b: readonly [number, number], color: string, width = 2, dash: readonly number[] = []): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = dash.length ? 'butt' : 'round';
  g.setLineDash(dash as number[]);
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0], b[1]);
  g.stroke();
  g.restore();
}

export function polygon(v: View, pts: readonly (readonly [number, number])[], fill?: string, stroke?: string, width = 1.5): void {
  const g = v.g;
  g.save();
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.stroke();
  }
  g.restore();
}

export interface SolidStyle {
  color: string;
  width?: number;
  /** Zugewandte Flächen tönen. */
  shade?: boolean;
  /** Verdeckte Kanten gestrichelt zeichnen. */
  dashes?: boolean;
  /** Eigene Farbe für einzelne Stücke. */
  mark?: (l: Line) => string | null;
}

/** Verdeckte Kanten zuerst, darüber die sichtbaren. */
export function drawSolid(v: View, s: Solid, pr: Projection, f: Frame, o: SolidStyle): void {
  if (o.shade) {
    for (const i of frontFaces(s, pr)) {
      const pts = s.f[i]!.map((k) => point(f, pr, s.v[k]!));
      polygon(v, pts, withAlpha(o.color, 0.07 + 0.05 * (i % 3)));
    }
  }
  const lines = projectLines(s, pr);
  const put = (l: Line, color: string, width: number) => segment(v, [f.x(l.a[0]), f.y(l.a[1])], [f.x(l.b[0]), f.y(l.b[1])], color, width, l.hidden ? [5, 4] : []);
  if (o.dashes ?? true) for (const l of lines) if (l.hidden) put(l, o.mark?.(l) ?? withAlpha(o.color, 0.75), 1.3);
  for (const l of lines) if (!l.hidden) put(l, o.mark?.(l) ?? o.color, o.mark?.(l) ? (o.width ?? 2) + 1.5 : (o.width ?? 2));
}

/** Gefüllter Punkt. */
export function dot2(v: View, p: readonly [number, number], color: string, r = 4): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(p[0], p[1], r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.restore();
}

/** Schrift mit Hintergrund, damit sie auch über Linien lesbar bleibt. */
export function tag(v: View, s: string, x: number, y: number, color: string, size = 12, align: CanvasTextAlign = 'center', weight = 700): void {
  const w = measure(v, s, size, weight) + 6;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w + 3 : x - 3;
  v.g.save();
  v.g.fillStyle = v.th.bg;
  v.g.fillRect(left, y - size / 2 - 3, w, size + 6);
  v.g.restore();
  text(v, s, x, y, { size, color, weight, align, base: 'middle' });
}

function arrowTip(v: View, x: number, y: number, dx: number, dy: number, color: string): void {
  polygon(v, [[x, y], [x + dx * 7 - dy * 3, y + dy * 7 + dx * 3], [x + dx * 7 + dy * 3, y + dy * 7 - dx * 3]], color);
}

/**
 * Mit `beside` steht die Zahl bei senkrechten Linien links daneben.
 * Maßlinie zwischen zwei Punkten (waagerecht oder senkrecht) mit Pfeilen; die
 * Zahl sitzt in einer Lücke der Linie und liegt nie auf ihr.
 */
export function dimension(v: View, a: readonly [number, number], b: readonly [number, number], label: string, color: string, beside = false): void {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 8) return;
  const vertical = Math.abs(b[0] - a[0]) < Math.abs(b[1] - a[1]);
  const size = 12;
  const need = measure(v, label, size, 600) + 8;
  const d: P2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  // Ist die Strecke zu kurz für eine Lücke, steht die Zahl daneben
  const fitsIn = !beside && len > (vertical ? size + 26 : need + 18);
  const gap = fitsIn ? (vertical ? size + 8 : need) / 2 : 0;
  const mid: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (fitsIn) {
    segment(v, a, [mid[0] - d[0] * gap, mid[1] - d[1] * gap], color, 1);
    segment(v, [mid[0] + d[0] * gap, mid[1] + d[1] * gap], b, color, 1);
  } else segment(v, a, b, color, 1);
  arrowTip(v, a[0], a[1], d[0], d[1], color);
  arrowTip(v, b[0], b[1], -d[0], -d[1], color);
  if (fitsIn) text(v, label, mid[0], mid[1], { size, weight: 600, align: 'center', base: 'middle', color });
  else if (vertical) tag(v, label, mid[0] - 6, mid[1], color, size, 'right', 600);
  else tag(v, label, mid[0], mid[1] - size, color, size, 'center', 600);
}
