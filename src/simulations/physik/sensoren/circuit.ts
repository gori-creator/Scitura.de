/**
 * Schaltzeichen nach deutscher Norm (Rechteck als Widerstand) und Leitungen.
 * Heißleiter und Kaltleiter: Schrägstrich mit Knick, ϑ und zwei Pfeile (gegen- bzw.
 * gleichsinnig); Platinfühler: Schrägstrich ohne Knick; Fotowiderstand: einfallende Pfeile.
 */
import type { Rect } from '../../../sim-core';
import { arrow, dot, polyline, text, type View } from './common';

export type Symbol = 'fest' | 'ntc' | 'ptc' | 'pt' | 'ldr';

/** Halbe Breite und halbe Höhe des stehenden Widerstandsrechtecks. */
export const BODY = { w: 9, h: 23 } as const;

/** Stehender Widerstand mit Mitte (x, y); die Leitungen setzen bei y ∓ BODY.h an. */
export function resistor(v: View, x: number, y: number, kind: Symbol, color: string = v.th.text, scale = 1): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.translate(-x, -y);
  const { w, h } = BODY;
  g.lineWidth = 2;
  g.strokeStyle = color;
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.rect(x - w, y - h, 2 * w, 2 * h);
  g.fill();
  g.stroke();
  g.restore();
  const s = scale;
  if (kind === 'ldr') {
    for (const k of [0, 1]) {
      const yy = y - 8 * s + k * 13 * s;
      arrow(v, x - (w + 22) * s, yy - 12 * s, x - (w + 3) * s, yy + 2 * s, color, 1.6);
    }
    return;
  }
  if (kind === 'fest') return;
  const foot = kind === 'ntc' || kind === 'ptc';
  const bx = x - (w + 5) * s;
  const by = y + (h - 6) * s;
  polyline(v, foot ? [[bx - 9 * s, by], [bx, by], [x + (w + 6) * s, y - (h - 4) * s]] : [[bx, by], [x + (w + 6) * s, y - (h - 4) * s]], color, 1.8);
  // ϑ und die beiden kleinen Pfeile unterhalb des Knicks
  const ty = y + (h + 6) * s;
  text(v, 'ϑ', x - (w + 24) * s, ty + 4, { size: 14, color, align: 'center', weight: 600 });
  const up = (ax: number): void => arrow(v, ax, ty + 6 * s, ax, ty - 8 * s, color, 1.4);
  const down = (ax: number): void => arrow(v, ax, ty - 8 * s, ax, ty + 6 * s, color, 1.4);
  if (kind === 'ntc') {
    up(x - (w + 14) * s);
    down(x - (w + 5) * s);
  } else {
    up(x - (w + 14) * s);
    up(x - (w + 5) * s);
  }
}

export function wire(v: View, pts: readonly (readonly [number, number])[], color: string = v.th.text): void {
  polyline(v, pts, color, 2);
}

export function node(v: View, x: number, y: number): void {
  dot(v, x, y, 3.5, v.th.text);
}

/** Kreis mit Buchstabe (Messgerät „V“, Motor „M“). */
export function instrument(v: View, x: number, y: number, letter: string, r = 13): void {
  const g = v.g;
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = v.th.text;
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  text(v, letter, x, y + 1, { size: 13, weight: 700, align: 'center', base: 'middle' });
}

/** Spannungspfeil von oben (plus) nach unten neben einem Bauteil. */
export function voltageArrow(v: View, x: number, y1: number, y2: number, label: string, color: string): void {
  arrow(v, x, y1, x, y2, color, 1.8);
  text(v, label, x + 7, (y1 + y2) / 2 + 4, { size: 13, color, weight: 600 });
}

/** Fläche, in der ein Schaltzeichen mit Kennbuchstabe steht (Üben). */
export function symbolCell(v: View, r: Rect, kind: Symbol, letter: string): void {
  const cx = r.x + r.w / 2 + 6;
  const cy = r.y + r.h / 2 - 4;
  const s = Math.min(1, (r.h - 20) / 74);
  wire(v, [[cx, r.y + 4], [cx, cy - BODY.h * s]]);
  wire(v, [[cx, cy + BODY.h * s], [cx, r.y + r.h - 4]]);
  resistor(v, cx, cy, kind, v.th.text, s);
  text(v, letter, r.x + 8, r.y + 18, { size: 15, weight: 700 });
}
