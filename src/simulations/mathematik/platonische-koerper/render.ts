/**
 * Körper zeichnen (verdeckte Kanten gestrichelt, Flächen richtig sortiert).
 * Die Lage liefert entweder die drehbare Ansicht (View3D) oder ein fester
 * Parallelprojektor für kleine Bilder.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { centroid, edges, faceNormal, facePoints, isConvex, sub, dot, type Poly, type V3 } from './model';
import type { Theme } from './common';

export interface Projector {
  /** Bildschirmpunkt und Tiefe (größer = weiter weg). */
  px(p: V3): readonly [number, number, number];
  /** Zeigt die Seite mit dieser Normalen (durch den Punkt) zum Betrachter? */
  facing(normal: V3, point: V3): boolean;
  /** Bildpunkte je Längeneinheit. */
  scale: number;
}

/** Zeichnet in die drehbare Ansicht: Rechteck, Szenenradius, Zielpunkt. */
export type Stage3D = (r: Rect, radius: number, draw: (pr: Projector, g: CanvasRenderingContext2D) => void, target?: V3) => void;

const RAD = Math.PI / 180;

/** Feste Parallelprojektion: passt eine Kugel vom Radius `radius` um `center` in das Rechteck. */
export function fixedProjector(r: Rect, radius: number, az = 24, el = 20, center: V3 = [0, 0, 0]): Projector {
  const k = Math.min(r.w, r.h) / 2 / radius;
  const a = az * RAD;
  const e = el * RAD;
  const view: V3 = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
  const right: V3 = [-Math.sin(a), Math.cos(a), 0];
  const up: V3 = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)];
  return {
    scale: k,
    px: (p) => {
      const q = sub(p, center);
      return [r.x + r.w / 2 + dot(q, right) * k, r.y + r.h / 2 - dot(q, up) * k, -dot(q, view)];
    },
    facing: (n) => dot(n, view) > 1e-9,
  };
}

export interface SolidStyle {
  color?: string;
  faceColor?: (f: number) => string | undefined;
  /** Deckkraft der vorderen Flächen */
  alpha?: number;
  /** Verdeckte Kanten gestrichelt zeigen (Standard ja) */
  hidden?: boolean;
  lineWidth?: number;
  /** Hervorgehobene Kanten (Index in `edges`) und Ecken */
  markEdges?: ReadonlySet<number>;
  markVertices?: ReadonlySet<number>;
  markColor?: string;
  dots?: boolean;
  /** Tiefster Punkt einer Delle: Die Flächen werden zu ihm hin dunkler. */
  pit?: number;
}

function path(g: CanvasRenderingContext2D, pts: readonly (readonly [number, number, number])[]): void {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}

export function line(g: CanvasRenderingContext2D, a: readonly number[], b: readonly number[], color: string, width: number, dash: number[] = []): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(a[0]!, a[1]!);
  g.lineTo(b[0]!, b[1]!);
  g.stroke();
  g.restore();
}

export function dotAt(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Füllt eine Fläche mit Farbe, nach ihrer Neigung heller oder dunkler. */
export function fillFace(g: CanvasRenderingContext2D, pts: readonly (readonly [number, number, number])[], color: string, alpha: number, shade: number, th: Theme): void {
  g.save();
  path(g, pts);
  if (alpha >= 0.99) {
    g.fillStyle = th.bg;
    g.fill();
  }
  g.fillStyle = withAlpha(color, Math.max(0, Math.min(1, (alpha >= 0.99 ? 0.3 : alpha) * (1 + shade))));
  g.fill();
  g.restore();
}

const light = (n: V3): number => Math.max(-0.45, Math.min(0.6, (n[0] * 0.25 + n[1] * -0.35 + n[2] * 0.9) * 0.55));

/** Zeichnet einen Körper und gibt zurück, welche Flächen vorn liegen. */
export function drawSolid(g: CanvasRenderingContext2D, pr: Projector, p: Poly, th: Theme, o: SolidStyle = {}): boolean[] {
  const pts = p.vertices.map((v) => pr.px(v));
  const list = edges(p);
  const color = o.color ?? th.series[0]!;
  const edgeColor = withAlpha(th.text, 0.85);
  const width = o.lineWidth ?? 2;
  const convex = isConvex(p);
  const front = p.faces.map((_, f) => pr.facing(faceNormal(p, f), centroid(facePoints(p, f))));
  const faceOf = (f: number) => p.faces[f]!.map((i) => pts[i]!);
  const fill = (f: number, alpha: number) => fillFace(g, faceOf(f), o.faceColor?.(f) ?? color, o.faceColor?.(f) ? Math.max(alpha, 0.5) : alpha, light(faceNormal(p, f)), th);
  const marked = (i: number) => o.markEdges?.has(i);
  const stroke = (i: number, visible: boolean) => {
    const e = list[i]!;
    const a = pts[e.a]!;
    const b = pts[e.b]!;
    if (marked(i)) line(g, a, b, o.markColor ?? th.series[1]!, width + 2.5, visible ? [] : [7, 5]);
    else if (visible) line(g, a, b, edgeColor, width);
    else if (o.hidden ?? true) line(g, a, b, withAlpha(th.text, 0.45), 1.3, [5, 5]);
  };
  const visibleEdge = (i: number) => list[i]!.faces.some((f) => front[f]);

  if (convex) {
    p.faces.forEach((_, f) => {
      if (!front[f]) fill(f, 0.1);
    });
    list.forEach((_, i) => {
      if (!visibleEdge(i)) stroke(i, false);
    });
    p.faces.forEach((_, f) => {
      if (front[f]) fill(f, o.alpha ?? 0.3);
    });
    list.forEach((_, i) => {
      if (visibleEdge(i)) stroke(i, true);
    });
  } else {
    // Nicht konvex: hintere Flächen zuerst, jede deckend; danach alle Kanten dünn gestrichelt
    const depth = (f: number) => {
      const n = faceNormal(p, f);
      const d = p.faces[f]!.reduce((s, i) => s + pts[i]![2], 0) / p.faces[f]!.length;
      // Deckringe (Normale senkrecht) liegen beim Blick von oben vor den Wänden
      return Math.abs(n[2]) > 0.99 && p.faces.length === 16 ? d - 100 : d;
    };
    const order = p.faces.map((_, f) => f).filter((f) => front[f]).sort((a, b) => depth(b) - depth(a));
    for (const f of order) {
      fill(f, 1);
      if (o.pit !== undefined && p.faces[f]!.includes(o.pit)) {
        const [cx, cy] = pts[o.pit]!;
        const far = Math.max(...faceOf(f).map(([x, y]) => Math.hypot(x - cx, y - cy)));
        const shadow = g.createRadialGradient(cx, cy, 0, cx, cy, far);
        const dark = th.dark ? th.bg : th.text;
        shadow.addColorStop(0, withAlpha(dark, 0.6));
        shadow.addColorStop(1, withAlpha(dark, 0.05));
        g.save();
        path(g, faceOf(f));
        g.fillStyle = shadow;
        g.fill();
        g.restore();
      }
      g.save();
      path(g, faceOf(f));
      g.strokeStyle = edgeColor;
      g.lineWidth = width;
      g.lineJoin = 'round';
      g.stroke();
      g.restore();
      // Eckpunkte mit der Fläche zeichnen, damit spätere Flächen sie verdecken
      if (o.dots) for (const i of p.faces[f]!) dotAt(g, pts[i]![0], pts[i]![1], 3, th.text);
    }
    list.forEach((e, i) => {
      if (marked(i)) stroke(i, true);
      else if (!visibleEdge(i) && (o.hidden ?? true)) line(g, pts[e.a]!, pts[e.b]!, withAlpha(th.text, 0.5), 1.2, [5, 5]);
    });
  }
  const seenVertex = (i: number) => p.faces.some((face, f) => front[f] && face.includes(i));
  p.vertices.forEach((_, i) => {
    const mark = o.markVertices?.has(i);
    if (!mark && !o.dots) return;
    const [x, y] = pts[i]!;
    if (mark) dotAt(g, x, y, seenVertex(i) ? 6.5 : 5, seenVertex(i) ? (o.markColor ?? th.series[1]!) : withAlpha(o.markColor ?? th.series[1]!, 0.55));
    else if (convex && seenVertex(i)) dotAt(g, x, y, 3, th.text);
  });
  return front;
}

/** Größter Abstand einer Ecke vom Ursprung. */
export const radiusOf = (p: Poly): number => Math.max(...p.vertices.map((v) => Math.hypot(v[0], v[1], v[2])));
