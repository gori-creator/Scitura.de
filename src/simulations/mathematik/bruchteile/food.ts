/** Gegenstände: Teller, Pizza, Blechkuchen, Schokolade, Messbecher, Murmeln, Eier. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { shadowOn, sprite, tag, type View } from './ui';

export function plate(v: View, cx: number, cy: number, r: number): void {
  const g = v.g;
  g.save();
  shadowOn(v, r * 0.12, r * 0.07);
  const grad = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  grad.addColorStop(0, v.th.dark ? '#d5d9df' : '#ffffff');
  grad.addColorStop(1, v.th.dark ? '#9aa1ac' : '#dfe3e8');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(70,90,120,0.22)';
  g.lineWidth = Math.max(1, r * 0.025);
  g.beginPath();
  g.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

function pizzaVector(v: View, cx: number, cy: number, r: number): void {
  const g = v.g;
  const crust = g.createRadialGradient(cx, cy, r * 0.7, cx, cy, r);
  crust.addColorStop(0, '#e8b35a');
  crust.addColorStop(1, '#b8732d');
  g.fillStyle = crust;
  g.fillRect(cx - r, cy - r, r * 2, r * 2);
  g.fillStyle = '#c8402a';
  g.beginPath();
  g.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,226,140,0.85)';
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996;
    const d = r * 0.8 * Math.sqrt((i + 0.5) / 26);
    g.beginPath();
    g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.16, r * 0.11, a, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#9e2a1c';
  for (let i = 0; i < 9; i++) {
    const a = i * 2.2 + 0.4;
    const d = r * 0.62 * Math.sqrt((i + 0.6) / 9);
    g.beginPath();
    g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.075, 0, Math.PI * 2);
    g.fill();
  }
}

export const sliceAngle = (j: number, n: number): number => -Math.PI / 2 + (j * 2 * Math.PI) / n;

function wedgePath(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, j: number, n: number): void {
  g.beginPath();
  if (n === 1) g.arc(cx, cy, r, 0, Math.PI * 2);
  else {
    g.moveTo(cx, cy);
    g.arc(cx, cy, r, sliceAngle(j, n), sliceAngle(j + 1, n));
    g.closePath();
  }
}

/** Ein Pizzastück (Nummer j von n) um (cx, cy); `dim` blasst es ab. */
export function wedge(v: View, cx: number, cy: number, r: number, j: number, n: number, o: { dim?: boolean; up?: number; outline?: string } = {}): void {
  const g = v.g;
  g.save();
  wedgePath(g, cx, cy, r, j, n);
  shadowOn(v, 3 + 12 * (o.up ?? 0), 2 + 6 * (o.up ?? 0));
  g.fillStyle = '#d9a35a';
  g.fill();
  g.shadowColor = 'transparent';
  g.clip();
  const img = v.image('pizza');
  if (img) sprite(v, img, cx - r, cy - r, r * 2, r * 2);
  else pizzaVector(v, cx, cy, r);
  if (o.dim) {
    g.fillStyle = v.th.dark ? 'rgba(20,24,32,0.55)' : 'rgba(255,255,255,0.58)';
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  g.restore();
  g.save();
  wedgePath(g, cx, cy, r, j, n);
  g.strokeStyle = o.outline ?? (n > 1 ? 'rgba(255,255,255,0.95)' : 'transparent');
  g.lineWidth = o.outline ? 3 : Math.max(1.2, r * 0.02);
  g.stroke();
  g.restore();
}

/** Blechkuchen im Rechteck, als Ganzes (Foto oder gezeichnet). */
export function cakeFill(v: View, r: Rect): void {
  const g = v.g;
  const img = v.image('cake');
  if (img) {
    sprite(v, img, r.x, r.y, r.w, r.h);
    return;
  }
  const base = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  base.addColorStop(0, '#f2d08f');
  base.addColorStop(1, '#d9a85a');
  g.fillStyle = base;
  g.fillRect(r.x, r.y, r.w, r.h);
  for (let i = 0; i < 220; i++) {
    g.fillStyle = i % 3 === 0 ? 'rgba(160,100,40,0.5)' : 'rgba(255,240,200,0.6)';
    g.beginPath();
    g.arc(r.x + ((i * 73.13) % r.w), r.y + ((i * 41.71) % r.h), 2 + (i % 4), 0, Math.PI * 2);
    g.fill();
  }
}

/** Backblech mit Rand. */
export function tray(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  shadowOn(v, 14, 8);
  const grad = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  grad.addColorStop(0, v.th.dark ? '#6b7280' : '#c3c9d1');
  grad.addColorStop(0.5, v.th.dark ? '#8b929d' : '#e8ebef');
  grad.addColorStop(1, v.th.dark ? '#575d68' : '#a9b0b9');
  g.fillStyle = grad;
  roundRect(g, r.x - 12, r.y - 12, r.w + 24, r.h + 24, 12);
  g.fill();
  g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(0,0,0,0.2)';
  roundRect(g, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 6);
  g.fill();
  g.restore();
}

/** Ein Stück Schokolade mit gewölbter Oberfläche. */
export function chocoPiece(v: View, r: Rect, o: { dim?: boolean; up?: number } = {}): void {
  const g = v.g;
  const up = o.up ?? 0;
  g.save();
  shadowOn(v, 3 + 10 * up, 3 + 7 * up);
  g.fillStyle = o.dim ? '#a98a74' : '#6b3a1f';
  roundRect(g, r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3, 5);
  g.fill();
  g.shadowColor = 'transparent';
  const b = Math.min(r.w, r.h) * 0.14;
  const grad = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  grad.addColorStop(0, o.dim ? '#c9ae99' : '#a2643c');
  grad.addColorStop(1, o.dim ? '#a48772' : '#6a391e');
  g.fillStyle = grad;
  roundRect(g, r.x + b, r.y + b, r.w - 2 * b, r.h - 2 * b, 4);
  g.fill();
  g.strokeStyle = 'rgba(255,220,190,0.35)';
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}

/** Murmel als glänzende Kugel. */
export function marble(v: View, cx: number, cy: number, r: number, color: string, dim = false): void {
  const g = v.g;
  g.save();
  if (dim) g.globalAlpha = 0.32;
  shadowOn(v, r * 0.5, r * 0.3);
  g.fillStyle = color;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  g.shadowColor = 'transparent';
  const shine = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r);
  shine.addColorStop(0, 'rgba(255,255,255,0.85)');
  shine.addColorStop(0.35, 'rgba(255,255,255,0.1)');
  shine.addColorStop(1, 'rgba(0,0,0,0.35)');
  g.fillStyle = shine;
  g.fill();
  g.restore();
}

/** Ei im Fach (braun oder, wenn nicht genommen, blass). */
export function egg(v: View, cx: number, cy: number, r: number, color: string, on: boolean): void {
  const g = v.g;
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.beginPath();
  g.arc(cx, cy, r * 1.05, 0, Math.PI * 2);
  g.fill();
  shadowOn(v, r * 0.4, r * 0.25);
  g.fillStyle = on ? color : '#f4ead8';
  g.beginPath();
  g.ellipse(cx, cy, r * 0.78, r * 0.95, 0, 0, Math.PI * 2);
  g.fill();
  g.shadowColor = 'transparent';
  const shine = g.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.05, cx, cy, r);
  shine.addColorStop(0, 'rgba(255,255,255,0.75)');
  shine.addColorStop(1, 'rgba(120,80,30,0.22)');
  g.fillStyle = shine;
  g.fill();
  g.restore();
}

/**
 * Messbecher (1 Liter) mit n Teilstrichen und `filled` gefüllten Teilen.
 * Rückgabe: innere Fläche (zum Antippen).
 */
export function cup(v: View, r: Rect, n: number, filled: number, o: { marks?: boolean; labels?: boolean; fine?: number; cut?: number } = {}): Rect {
  const g = v.g;
  const w = Math.min(r.w * 0.62, r.h * 0.62);
  const x = r.x + (r.w - w) / 2 - w * 0.08;
  const top = r.y + r.h * 0.04;
  const h = r.h * 0.9;
  const inner: Rect = { x: x + 4, y: top + h * 0.12, w: w - 8, h: h * 0.86 };
  g.save();
  // Henkel
  g.strokeStyle = 'rgba(150,185,215,0.9)';
  g.lineWidth = Math.max(5, w * 0.08);
  g.beginPath();
  g.arc(x + w, top + h * 0.42, h * 0.2, -Math.PI / 2, Math.PI / 2);
  g.stroke();
  // Glas
  shadowOn(v, 10, 6);
  g.fillStyle = v.th.dark ? 'rgba(200,225,245,0.22)' : 'rgba(255,255,255,0.72)';
  roundRect(g, x, top, w, h, w * 0.09);
  g.fill();
  g.shadowColor = 'transparent';
  // Saft
  const fill = inner.h * Math.min(1, filled / n);
  if (fill > 0) {
    const grad = g.createLinearGradient(inner.x, 0, inner.x + inner.w, 0);
    grad.addColorStop(0, '#f6a821');
    grad.addColorStop(0.5, '#ffc648');
    grad.addColorStop(1, '#e8901a');
    g.fillStyle = grad;
    roundRect(g, inner.x, inner.y + inner.h - fill, inner.w, fill, Math.min(8, fill / 2));
    g.fill();
    g.fillStyle = 'rgba(255,235,170,0.95)';
    g.fillRect(inner.x, inner.y + inner.h - fill, inner.w, Math.min(5, fill));
  }
  g.strokeStyle = 'rgba(120,160,195,0.95)';
  g.lineWidth = 3;
  roundRect(g, x, top, w, h, w * 0.09);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.4)';
  g.fillRect(x + w * 0.1, top + h * 0.06, w * 0.07, h * 0.88);
  // Teilstriche
  if (o.marks !== false) {
    const sub = n * (o.fine ?? 1);
    for (let j = 1; j <= sub; j++) {
      const y = inner.y + inner.h - (inner.h * j) / sub;
      const main = j % (o.fine ?? 1) === 0;
      g.strokeStyle = 'rgba(40,55,80,0.8)';
      g.lineWidth = main ? 2 : 1;
      g.beginPath();
      g.moveTo(x + 2, y);
      g.lineTo(x + 2 + w * (main ? 0.3 : 0.16) * (o.cut ?? 1), y);
      g.stroke();
    }
  }
  g.restore();
  if (o.labels) tag(v, '1 l', x + w / 2, top + h * 0.06, { size: 14 });
  return inner;
}

/** Heller Kasten (z. B. Eierkarton, Schälchen) mit Schatten. */
export function box(v: View, r: Rect, fill: string, radius = 12): void {
  const g = v.g;
  g.save();
  shadowOn(v, 10, 5);
  g.fillStyle = fill;
  roundRect(g, r.x, r.y, r.w, r.h, radius);
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = withAlpha(v.th.text, 0.14);
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}
