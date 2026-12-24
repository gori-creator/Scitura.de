/**
 * Koordinatensystem mit Randgeraden, Gebiet und Punkten. Beschriftungen an den
 * Geraden sind Nummernscheiben, die an freien Stellen sitzen; die Ungleichungen
 * dazu stehen in der Legende neben dem Bild.
 */
import { drawArrowHead, withAlpha, type Rect } from '../../../sim-core';
import { badge, colorOf, measure, text, type View } from './common';
import { region, vertices, type Constraint, type Pt } from './model';

export interface Graph {
  r: Rect;
  /** Zeichenfläche innerhalb der Achsen */
  inner: Rect;
  xmax: number;
  ymax: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  /** Bildschirmpunkt zurück in Koordinaten */
  back: (px: number, py: number) => Pt;
  /** belegte Stellen (Scheiben, Punkte, Buchstaben) */
  used: { x: number; y: number; r: number }[];
}

const stepFor = (span: number, px: number): number => {
  for (const s of [1, 2, 5, 10, 20]) if ((px / span) * s >= 26) return s;
  return 50;
};

/** Achsen, Gitter und Achsennamen zeichnen. */
export function graph(v: View, r: Rect, o: { xmax: number; ymax: number; xLabel: string; yLabel: string }): Graph {
  const g = v.g;
  const inner: Rect = { x: r.x + 30, y: r.y + 20, w: r.w - 40, h: r.h - 56 };
  const X = (x: number) => inner.x + (x / o.xmax) * inner.w;
  const Y = (y: number) => inner.y + inner.h - (y / o.ymax) * inner.h;
  const gx = stepFor(o.xmax, inner.w);
  const gy = stepFor(o.ymax, inner.h);
  g.save();
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.1);
  for (let x = 0; x <= o.xmax; x += gx) {
    g.beginPath();
    g.moveTo(X(x), inner.y);
    g.lineTo(X(x), inner.y + inner.h);
    g.stroke();
  }
  for (let y = 0; y <= o.ymax; y += gy) {
    g.beginPath();
    g.moveTo(inner.x, Y(y));
    g.lineTo(inner.x + inner.w, Y(y));
    g.stroke();
  }
  g.strokeStyle = withAlpha(v.th.text, 0.75);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(X(0), inner.y - 4);
  g.lineTo(X(0), Y(0));
  g.lineTo(inner.x + inner.w + 4, Y(0));
  g.stroke();
  g.fillStyle = withAlpha(v.th.text, 0.75);
  drawArrowHead(g, X(0), inner.y - 8, -Math.PI / 2, 9);
  drawArrowHead(g, inner.x + inner.w + 8, Y(0), 0, 9);
  g.restore();
  for (let x = 0; x <= o.xmax; x += gx) text(v, String(x), X(x), Y(0) + 15, { size: 12, align: 'center', color: v.th.muted });
  for (let y = gy; y <= o.ymax; y += gy) text(v, String(y), X(0) - 6, Y(y) + 4, { size: 12, align: 'right', color: v.th.muted });
  text(v, o.xLabel, inner.x + inner.w + 8, Y(0) + 31, { size: 12, weight: 700, align: 'right' });
  text(v, o.yLabel, X(0) + 10, r.y + 12, { size: 12, weight: 700 });
  return {
    r,
    inner,
    xmax: o.xmax,
    ymax: o.ymax,
    X,
    Y,
    back: (px, py) => [((px - inner.x) / inner.w) * o.xmax, ((inner.y + inner.h - py) / inner.h) * o.ymax],
    used: [],
  };
}

function clipped(v: View, a: Graph, draw: () => void): void {
  v.g.save();
  v.g.beginPath();
  v.g.rect(a.inner.x - 1, a.inner.y - 1, a.inner.w + 2, a.inner.h + 2);
  v.g.clip();
  draw();
  v.g.restore();
}

/** Gebiet färben (mit Rand). */
export function fillRegion(v: View, a: Graph, cons: readonly Constraint[], color?: string, alpha = 0.2): void {
  const poly = region(cons, Math.max(a.xmax, a.ymax) * 3);
  if (poly.length < 3) return;
  const c = color ?? v.th.series[2]!;
  clipped(v, a, () => {
    const g = v.g;
    g.beginPath();
    poly.forEach((p, i) => (i ? g.lineTo(a.X(p[0]), a.Y(p[1])) : g.moveTo(a.X(p[0]), a.Y(p[1]))));
    g.closePath();
    g.fillStyle = withAlpha(c, alpha);
    g.fill();
    g.strokeStyle = withAlpha(c, 0.9);
    g.lineWidth = 2;
    g.stroke();
  });
}

/** Die beiden Schnittpunkte einer Geraden mit dem sichtbaren Rechteck. */
export function segment(a: Graph, k: { a: number; b: number; c: number }): [Pt, Pt] | null {
  const pts: Pt[] = [];
  const add = (x: number, y: number) => {
    if (x < -1e-9 || x > a.xmax + 1e-9 || y < -1e-9 || y > a.ymax + 1e-9) return;
    if (!pts.some((p) => Math.abs(p[0] - x) < 1e-7 && Math.abs(p[1] - y) < 1e-7)) pts.push([x, y]);
  };
  if (Math.abs(k.b) > 1e-9) {
    add(0, k.c / k.b);
    add(a.xmax, (k.c - k.a * a.xmax) / k.b);
  }
  if (Math.abs(k.a) > 1e-9) {
    add(k.c / k.a, 0);
    add((k.c - k.b * a.ymax) / k.a, a.ymax);
  }
  if (pts.length < 2) return null;
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  return [pts[0]!, pts[pts.length - 1]!];
}

export function stroke(v: View, a: Graph, k: { a: number; b: number; c: number }, color: string, width = 2, dash?: number[]): void {
  const s = segment(a, k);
  if (!s) return;
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  if (dash) g.setLineDash(dash);
  g.beginPath();
  g.moveTo(a.X(s[0][0]), a.Y(s[0][1]));
  g.lineTo(a.X(s[1][0]), a.Y(s[1][1]));
  g.stroke();
  g.restore();
}

const distToSegment = (px: number, py: number, x1: number, y1: number, x2: number, y2: number): number => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - x1 - t * dx, py - y1 - t * dy);
};

/** Stelle für eine Nummernscheibe auf der Geraden `i`, weg von anderen Geraden und Marken. */
export function badgeSpot(a: Graph, lines: readonly { a: number; b: number; c: number }[], i: number): [number, number] | null {
  const s = segment(a, lines[i]!);
  if (!s) return null;
  const others = lines.flatMap((k, j) => {
    const t = j === i ? null : segment(a, k);
    return t ? [[a.X(t[0][0]), a.Y(t[0][1]), a.X(t[1][0]), a.Y(t[1][1])] as const] : [];
  });
  let best: [number, number] | null = null;
  let score = -Infinity;
  for (let n = 1; n < 24; n++) {
    const t = n / 24;
    const x = a.X(s[0][0] + t * (s[1][0] - s[0][0]));
    const y = a.Y(s[0][1] + t * (s[1][1] - s[0][1]));
    if (x < a.inner.x + 11 || x > a.inner.x + a.inner.w - 11 || y < a.inner.y + 11 || y > a.inner.y + a.inner.h - 11) continue;
    let d = 60;
    for (const o of others) d = Math.min(d, distToSegment(x, y, o[0], o[1], o[2], o[3]));
    for (const u of a.used) d = Math.min(d, Math.hypot(x - u.x, y - u.y) - u.r);
    // bei Gleichstand lieber weiter außen
    const value = Math.min(d, 26) + Math.abs(t - 0.5) * 4;
    if (value > score) {
      score = value;
      best = [x, y];
    }
  }
  return best;
}

/** Randgeraden mit Nummern. `show` legt fest, welche Nummern gezeichnet werden; `active` ist dicker. */
export function constraintLines(v: View, a: Graph, cons: readonly Constraint[], show: number = cons.length, active = -1, between?: () => void): void {
  const shown = cons.slice(0, show);
  // Scheiben nicht auf Ecken setzen
  for (const vx of vertices(shown)) a.used.push({ x: a.X(vx.pt[0]), y: a.Y(vx.pt[1]), r: 9 });
  shown.forEach((k, i) => stroke(v, a, k, colorOf(v, i), i === active ? 3.5 : 2));
  // Zielgerade o. Ä. unter den Scheiben
  between?.();
  shown.forEach((_, i) => {
    const p = badgeSpot(a, shown, i);
    if (!p) return;
    badge(v, p[0], p[1], i + 1, colorOf(v, i));
    a.used.push({ x: p[0], y: p[1], r: 11 });
  });
}

export function dot(v: View, a: Graph, p: Pt, color: string, o: { radius?: number; ring?: boolean; square?: boolean; cross?: boolean } = {}): void {
  const g = v.g;
  const x = a.X(p[0]);
  const y = a.Y(p[1]);
  const r = o.radius ?? 5;
  g.save();
  g.fillStyle = o.ring ? v.th.bg : color;
  g.strokeStyle = color;
  g.lineWidth = 2.2;
  g.beginPath();
  if (o.cross) {
    g.moveTo(x - r, y - r);
    g.lineTo(x + r, y + r);
    g.moveTo(x - r, y + r);
    g.lineTo(x + r, y - r);
    g.stroke();
  } else {
    if (o.square) g.rect(x - r, y - r, 2 * r, 2 * r);
    else g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** Buchstabe an einer Ecke, vom Schwerpunkt nach außen geschoben, nicht auf einer Geraden. */
export function corner(v: View, a: Graph, p: Pt, letter: string, center: Pt, lines: readonly { a: number; b: number; c: number }[]): void {
  const x = a.X(p[0]);
  const y = a.Y(p[1]);
  const base = Math.atan2(y - a.Y(center[1]), x - a.X(center[0]));
  const segs = [...lines, { a: 1, b: 0, c: 0 }, { a: 0, b: 1, c: 0 }].flatMap((k) => {
    const s = segment(a, k);
    return s ? [[a.X(s[0][0]), a.Y(s[0][1]), a.X(s[1][0]), a.Y(s[1][1])] as const] : [];
  });
  const w = measure(v, letter, 14, 700);
  let best: [number, number] = [x + 14, y - 14];
  let score = -Infinity;
  for (const dist of [16, 21]) {
    for (let k = 0; k < 16; k++) {
      const ang = base + (k * Math.PI) / 8;
      const px = x + Math.cos(ang) * dist;
      const py = y + Math.sin(ang) * dist;
      if (px < a.r.x + 8 || px > a.r.x + a.r.w - 8 || py < a.r.y + 8 || py > a.inner.y + a.inner.h - 6 || px < a.inner.x + 6) continue;
      let d = 12;
      for (const s of segs) d = Math.min(d, distToSegment(px, py, s[0], s[1], s[2], s[3]));
      for (const u of a.used) d = Math.min(d, Math.hypot(px - u.x, py - u.y) - u.r);
      const value2 = d - (1 - Math.cos((k * Math.PI) / 8)) * 1.5 - (dist - 16) * 0.2;
      if (value2 > score) {
        score = value2;
        best = [px, py];
      }
    }
  }
  text(v, letter, best[0], best[1] + 0.5, { size: 14, weight: 700, align: 'center', base: 'middle' });
  a.used.push({ x: best[0], y: best[1], r: Math.max(w, 12) / 2 + 3 });
}
