/**
 * Minkowski-Diagramm auf der Zeichenfläche: gleicher Maßstab für x und ct (Licht läuft
 * unter 45°), Achsen mit Zahlen im Rand und Beschriftungen, die sich selbst einen freien
 * Platz suchen (nicht auf Linien, Punkten oder anderen Beschriftungen).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import type { Vec } from './model';

export interface Range {
  x0: number;
  x1: number;
  t0: number;
  /** Mindest-Obergrenze von ct; bei hohen Flächen wächst sie. */
  t1: number;
  /** ct-Bereich mittig erweitern statt nur nach oben. */
  center?: boolean;
}

/** Bereich so erweitern, dass x und ct denselben Maßstab haben und die Fläche gefüllt ist. */
export function fitRange(req: Range, pw: number, ph: number): Range & { scale: number } {
  const scale = Math.min(pw / (req.x1 - req.x0), ph / (req.t1 - req.t0));
  const xr = pw / scale;
  const cx = (req.x0 + req.x1) / 2;
  const tr = ph / scale;
  const t0 = req.center ? (req.t0 + req.t1 - tr) / 2 : req.t0;
  return { x0: cx - xr / 2, x1: cx + xr / 2, t0, t1: t0 + tr, scale };
}

/** Schrittweite der Gitterlinien, sodass mindestens `minPx` dazwischen liegen. */
export function tickStep(scale: number, minPx = 24): number {
  for (const s of [1, 2, 5, 10, 20, 50]) if (s * scale >= minPx) return s;
  return 100;
}

type Seg = [number, number, number, number];
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Schneidet die Strecke das Rechteck? (Liang-Barsky) */
export function segmentHitsBox([x1, y1, x2, y2]: Seg, b: Box): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - b.x, b.x + b.w - x1, y1 - b.y, b.y + b.h - y1];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i]! < 0) return false;
      continue;
    }
    const r = q[i]! / p[i]!;
    if (p[i]! < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
    if (t0 > t1) return false;
  }
  return true;
}

const overlaps = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export interface Stroke {
  color: string;
  width?: number;
  dash?: number[];
  /** Zählt als Hindernis für Beschriftungen (Standard: ja). */
  solid?: boolean;
}

interface Pending {
  at: [number, number];
  s: string;
  color: string;
  size: number;
}

export interface Placed extends Box {
  s: string;
  /** false: kein freier Platz gefunden. */
  free: boolean;
}

export class Diagram {
  readonly plot: Box;
  readonly range: Range & { scale: number };
  readonly placed: Placed[] = [];
  private segs: Seg[] = [];
  private marks: Box[] = [];
  private queue: Pending[] = [];
  private names: { x: string; t: string };

  constructor(
    private v: View,
    rect: Rect,
    req: Range,
    names: { x: string; t: string },
  ) {
    const left = 30;
    const bottom = 34;
    const top = 20;
    this.plot = { x: rect.x + left, y: rect.y + top, w: rect.w - left - 8, h: rect.h - top - bottom };
    this.range = fitRange(req, this.plot.w, this.plot.h);
    this.names = names;
  }

  X(x: number): number {
    return this.plot.x + (x - this.range.x0) * this.range.scale;
  }

  Y(ct: number): number {
    return this.plot.y + this.plot.h - (ct - this.range.t0) * this.range.scale;
  }

  px(p: Vec): [number, number] {
    return [this.X(p.x), this.Y(p.ct)];
  }

  private clip(): void {
    const g = this.v.g;
    g.save();
    g.beginPath();
    g.rect(this.plot.x, this.plot.y, this.plot.w, this.plot.h);
    g.clip();
  }

  /** Gitter, Achsen von S und Zahlen im Rand. */
  base(): void {
    const { g, th } = this.v;
    const { x0, x1, t0, t1, scale } = this.range;
    const step = tickStep(scale);
    g.save();
    g.lineWidth = 1;
    g.strokeStyle = th.grid;
    g.beginPath();
    for (let x = Math.ceil(x0 / step) * step; x <= x1 + 1e-9; x += step) {
      g.moveTo(this.X(x), this.plot.y);
      g.lineTo(this.X(x), this.plot.y + this.plot.h);
    }
    for (let t = Math.ceil(t0 / step) * step; t <= t1 + 1e-9; t += step) {
      g.moveTo(this.plot.x, this.Y(t));
      g.lineTo(this.plot.x + this.plot.w, this.Y(t));
    }
    g.stroke();
    g.restore();
    const num = (n: number) => this.v.fmt.num(Math.round(n * 100) / 100, 0);
    for (let x = Math.ceil(x0 / step) * step; x <= x1 + 1e-9; x += step) {
      const px = this.X(x);
      if (px < this.plot.x + 6 || px > this.plot.x + this.plot.w - 6) continue;
      text(this.v, num(x), px, this.plot.y + this.plot.h + 14, { size: 12, color: th.muted, align: 'center' });
    }
    for (let t = Math.ceil(t0 / step) * step; t <= t1 + 1e-9; t += step) {
      const py = this.Y(t);
      if (py < this.plot.y + 6 || py > this.plot.y + this.plot.h - 4) continue;
      text(this.v, num(t), this.plot.x - 5, py + 4, { size: 12, color: th.muted, align: 'right' });
    }
    text(this.v, this.names.x, this.plot.x + this.plot.w, this.plot.y + this.plot.h + 29, { size: 12, weight: 700, align: 'right', color: th.text });
    text(this.v, this.names.t, this.plot.x - 22, this.plot.y - 7, { size: 12, weight: 700, color: th.text });
    this.line({ x: x0, ct: 0 }, { x: x1, ct: 0 }, { color: th.axis, width: 1.6 });
    this.line({ x: 0, ct: t0 }, { x: 0, ct: t1 }, { color: th.axis, width: 1.6 });
  }

  line(a: Vec, b: Vec, s: Stroke): void {
    this.poly([a, b], s);
  }

  /** Gerade durch `p` mit Richtung (dx, dct), über den ganzen sichtbaren Bereich. */
  ray(p: Vec, dx: number, dct: number, s: Stroke, from = -1, to = 1): void {
    const n = Math.hypot(dx, dct) || 1;
    const big = (this.range.x1 - this.range.x0 + this.range.t1 - this.range.t0) * 3;
    const at = (k: number): Vec => ({ x: p.x + (dx / n) * k * big, ct: p.ct + (dct / n) * k * big });
    this.poly([at(from), at(to)], s);
  }

  poly(pts: readonly Vec[], s: Stroke): void {
    const g = this.v.g;
    this.clip();
    g.strokeStyle = s.color;
    g.lineWidth = s.width ?? 2;
    g.setLineDash(s.dash ?? []);
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(...this.px(p)) : g.moveTo(...this.px(p))));
    g.stroke();
    g.restore();
    if (s.solid === false) return;
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [this.px(pts[i - 1]!), this.px(pts[i]!)];
      this.segs.push([a[0], a[1], b[0], b[1]]);
    }
  }

  area(pts: readonly Vec[], color: string): void {
    const g = this.v.g;
    this.clip();
    g.fillStyle = color;
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(...this.px(p)) : g.moveTo(...this.px(p))));
    g.closePath();
    g.fill();
    g.restore();
  }

  /** Lichtkegel um `p`: Vorwärts- (Zukunft) und Rückwärtskegel. */
  cone(p: Vec, future: string, past: string): void {
    const big = (this.range.x1 - this.range.x0 + this.range.t1 - this.range.t0) * 2;
    this.area([p, { x: p.x - big, ct: p.ct + big }, { x: p.x + big, ct: p.ct + big }], withAlpha(future, this.v.th.dark ? 0.2 : 0.12));
    this.area([p, { x: p.x - big, ct: p.ct - big }, { x: p.x + big, ct: p.ct - big }], withAlpha(past, this.v.th.dark ? 0.2 : 0.12));
    this.ray(p, 1, 1, { color: future, width: 1.2, dash: [2, 3] });
    this.ray(p, -1, 1, { color: future, width: 1.2, dash: [2, 3] });
  }

  point(p: Vec, color: string, r = 6, hollow = false): void {
    const g = this.v.g;
    const [x, y] = this.px(p);
    if (x < this.plot.x - 1 || x > this.plot.x + this.plot.w + 1 || y < this.plot.y - 1 || y > this.plot.y + this.plot.h + 1) return;
    g.save();
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = hollow ? (this.v.th.dark ? '#141b26' : '#ffffff') : color;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = color;
    g.stroke();
    g.restore();
    this.marks.push({ x: x - r, y: y - r, w: 2 * r, h: 2 * r });
  }

  /** Beschriftung am Punkt `p`; der genaue Platz wird in `done` gesucht. */
  label(p: Vec, s: string, color: string, size = 13): void {
    this.queue.push({ at: this.px(p), s, color, size });
  }

  /** Alle Beschriftungen setzen. */
  done(): Placed[] {
    for (const q of this.queue) this.place(q);
    this.queue = [];
    return this.placed;
  }

  private place(q: Pending): void {
    const w = measure(this.v, q.s, q.size, 700) + 6;
    const h = q.size + 5;
    const [ax, ay] = [
      Math.min(this.plot.x + this.plot.w - 2, Math.max(this.plot.x + 2, q.at[0])),
      Math.min(this.plot.y + this.plot.h - 2, Math.max(this.plot.y + 2, q.at[1])),
    ];
    const dirs: [number, number][] = [[1, -1], [-1, -1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1], [0, 1], [2, -1], [-2, -1], [1, -2], [-1, -2], [2, 1], [-2, 1], [1, 2], [-1, 2]];
    let fallback: Box | null = null;
    let found: Box | null = null;
    for (const dist of [5, 10, 17, 26, 38, 52, 70, 90]) {
      for (const [ux, uy] of dirs) {
        const n = Math.hypot(ux, uy);
        const cx = ax + (ux / n) * (dist + w / 2);
        const cy = ay + (uy / n) * (dist + h / 2);
        const b: Box = { x: cx - w / 2, y: cy - h / 2, w, h };
        if (b.x < this.plot.x + 1 || b.y < this.plot.y + 1 || b.x + w > this.plot.x + this.plot.w - 1 || b.y + h > this.plot.y + this.plot.h - 1) continue;
        if (this.placed.some((o) => overlaps(o, b)) || this.marks.some((m) => overlaps(m, b))) continue;
        fallback ??= b;
        if (this.segs.some((s) => segmentHitsBox(s, b))) continue;
        found = b;
        break;
      }
      if (found) break;
    }
    const b = found ?? fallback ?? { x: this.plot.x + 2, y: this.plot.y + 2, w, h };
    const g = this.v.g;
    g.save();
    // Weit abgerückte Beschriftungen bekommen einen kurzen Zeigestrich zum Punkt.
    const nx = Math.min(b.x + b.w, Math.max(b.x, ax));
    const ny = Math.min(b.y + b.h, Math.max(b.y, ay));
    const gap = Math.hypot(nx - ax, ny - ay);
    if (gap > 22) {
      g.strokeStyle = q.color;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(ax + ((nx - ax) / gap) * 7, ay + ((ny - ay) / gap) * 7);
      g.lineTo(nx, ny);
      g.stroke();
    }
    roundRect(g, b.x, b.y, b.w, b.h, 4);
    g.fillStyle = this.v.th.dark ? 'rgba(20,27,38,0.88)' : 'rgba(255,255,255,0.88)';
    g.fill();
    g.restore();
    text(this.v, q.s, b.x + 3, b.y + h - 4, { size: q.size, weight: 700, color: q.color });
    this.placed.push({ ...b, s: q.s, free: !!found });
  }
}
