/**
 * Biomembran als Lipiddoppelschicht (Köpfe außen, Schwänze innen) entlang einer
 * Strecke oder eines geschlossenen Umrisses, mit Lücken für Kanalproteine.
 * Modellbild: Lipide sind stark vergrößert und nicht maßstäblich zu Zelle und Kanal.
 */
import { roundRect, withAlpha } from '../draw';
import type { Theme } from '../theme';
import { mixColor } from '../view3d';
import { bioColors } from './colors';

export interface MembranePoint {
  x: number;
  y: number;
  /** Einheitsvektor senkrecht zur Membran */
  nx: number;
  ny: number;
}

export interface MembraneGap {
  /** Mitte der Lücke als Strecke ab Anfang (px) */
  at: number;
  /** Breite der Lücke (px) */
  width: number;
}

/** Plätze der Lipide auf einer Strecke der Länge `length`; Lücken bleiben frei. */
export function lipidPositions(length: number, spacing: number, gaps: readonly MembraneGap[] = []): number[] {
  if (!(length > 0) || !(spacing > 0)) return [];
  const n = Math.max(1, Math.round(length / spacing));
  const step = length / n;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) * step;
    if (!gaps.some((gap) => Math.abs(s - gap.at) < gap.width / 2 + step * 0.35)) out.push(s);
  }
  return out;
}

export interface MembraneOptions {
  /** Dicke der Doppelschicht (px) */
  thickness: number;
  gaps?: readonly MembraneGap[];
  /** Sekunden, für leichtes Zittern der Schwänze; ohne Angabe still */
  time?: number;
  alpha?: number;
}

/** Doppelschicht entlang `point(s)` für 0 ≤ s ≤ length. */
export function drawMembrane(g: CanvasRenderingContext2D, th: Theme, length: number, point: (s: number) => MembranePoint, o: MembraneOptions): void {
  const head = Math.max(1.6, o.thickness * 0.15);
  const colors = bioColors(th);
  const places = lipidPositions(length, head * 2.15, o.gaps);
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  g.lineCap = 'round';
  g.strokeStyle = mixColor(colors.membrane, th.dark ? '#10161f' : '#ffffff', 0.45);
  g.lineWidth = Math.max(0.8, head * 0.42);
  g.beginPath();
  places.forEach((s, i) => {
    const p = point(s);
    const wob = o.time === undefined ? 0 : Math.sin(o.time * 3 + i * 1.7) * head * 0.35;
    const tx = -p.ny;
    const ty = p.nx;
    for (const side of [-1, 1]) {
      const from = side * (o.thickness / 2 - head);
      const to = side * o.thickness * 0.05;
      for (const d of [-0.45, 0.45]) {
        g.moveTo(p.x + p.nx * from + tx * d * head, p.y + p.ny * from + ty * d * head);
        g.lineTo(p.x + p.nx * to + tx * (d * head + wob), p.y + p.ny * to + ty * (d * head + wob));
      }
    }
  });
  g.stroke();
  g.fillStyle = colors.membrane;
  g.beginPath();
  for (const s of places) {
    const p = point(s);
    for (const side of [-1, 1]) {
      const x = p.x + p.nx * side * (o.thickness / 2 - head);
      const y = p.y + p.ny * side * (o.thickness / 2 - head);
      g.moveTo(x + head, y);
      g.arc(x, y, head, 0, Math.PI * 2);
    }
  }
  g.fill();
  g.restore();
}

/** Gerade Membran von (x1, y1) nach (x2, y2). */
export function drawStraightMembrane(g: CanvasRenderingContext2D, th: Theme, x1: number, y1: number, x2: number, y2: number, o: MembraneOptions): void {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (!(len > 0)) return;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  drawMembrane(g, th, len, (s) => ({ x: x1 + ux * s, y: y1 + uy * s, nx: uy, ny: -ux }), o);
}

export interface ChannelOptions {
  /** Breite des ganzen Proteins und Länge durch die Membran (px) */
  width: number;
  height: number;
  /** 0 = geschlossen, 1 = offen */
  open: number;
  color?: string;
  /** Drehung; 0 = Kanal verläuft senkrecht (Membran waagerecht) */
  angle?: number;
}

/** Kanalprotein im Schnitt: zwei Hälften mit Pore, beim Schließen verengt sich die Mitte. */
export function drawChannel(g: CanvasRenderingContext2D, th: Theme, x: number, y: number, o: ChannelOptions): void {
  const color = o.color ?? bioColors(th).protein;
  const open = Math.max(0, Math.min(1, o.open));
  const w = o.width / 2;
  const h = o.height / 2;
  const pore = o.width * 0.17;
  const neck = pore * open;
  g.save();
  g.translate(x, y);
  g.rotate(o.angle ?? 0);
  g.fillStyle = withAlpha(color, 0.16);
  roundRect(g, -pore, -h * 0.9, pore * 2, h * 1.8, pore * 0.6);
  g.fill();
  const grad = g.createLinearGradient(-w, 0, w, 0);
  grad.addColorStop(0, mixColor(color, '#000000', 0.18));
  grad.addColorStop(0.5, mixColor(color, '#ffffff', 0.28));
  grad.addColorStop(1, mixColor(color, '#000000', 0.18));
  g.fillStyle = grad;
  g.strokeStyle = mixColor(color, '#000000', 0.4);
  g.lineWidth = 1.2;
  g.lineJoin = 'round';
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(side * pore, -h);
    g.quadraticCurveTo(side * w, -h * 1.05, side * w, -h * 0.55);
    g.lineTo(side * w, h * 0.55);
    g.quadraticCurveTo(side * w, h * 1.05, side * pore, h);
    g.quadraticCurveTo(side * pore, h * 0.4, side * neck, 0);
    g.quadraticCurveTo(side * pore, -h * 0.4, side * pore, -h);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
}
