/** Gezeichnete Dinge: Möwenschnabel, Küken, Glocke, Napf, Futterkiste. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';

const edge = (v: PanelView) => (v.th.dark ? '#0f1620' : '#3d4652');

/** Kopf einer Silbermöwe als Attrappe aus Pappe, Schnabel nach links; Fleck nahe der Spitze */
export function gullHead(v: PanelView, r: Rect, spot: string | null): { x: number; y: number } {
  const g = v.g;
  const k = Math.min(r.w / 200, r.h / 110);
  g.save();
  g.translate(r.x + (r.w - 200 * k) / 2, r.y + (r.h - 110 * k) / 2);
  g.scale(k, k);
  g.lineWidth = 1.6;
  g.strokeStyle = edge(v);
  g.lineJoin = 'round';
  // Kopf und Hals
  g.beginPath();
  g.moveTo(98, 42);
  g.bezierCurveTo(104, 14, 140, 4, 166, 18);
  g.bezierCurveTo(192, 32, 196, 62, 198, 108);
  g.lineTo(128, 108);
  g.bezierCurveTo(126, 92, 116, 80, 100, 74);
  g.closePath();
  g.fillStyle = '#f5f6f4';
  g.fill();
  g.stroke();
  // Schnabel: Oberschnabel mit Haken, Unterschnabel mit Ecke
  g.beginPath();
  g.moveTo(104, 74);
  g.lineTo(44, 72);
  g.quadraticCurveTo(34, 78, 28, 70);
  g.quadraticCurveTo(22, 64, 18, 60);
  g.lineTo(102, 58);
  g.closePath();
  g.fillStyle = '#dca62a';
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(104, 60);
  g.lineTo(30, 62);
  g.quadraticCurveTo(12, 64, 10, 76);
  g.quadraticCurveTo(4, 56, 24, 48);
  g.quadraticCurveTo(62, 38, 98, 41);
  g.closePath();
  g.fillStyle = '#f0bd3c';
  g.fill();
  g.stroke();
  g.beginPath();
  g.ellipse(74, 50, 8, 2, 0.04, 0, Math.PI * 2);
  g.fillStyle = '#8c6517';
  g.fill();
  if (spot) {
    g.beginPath();
    g.ellipse(42, 67, 8, 5.4, 0.05, 0, Math.PI * 2);
    g.fillStyle = spot;
    g.fill();
  }
  // Auge
  g.beginPath();
  g.arc(134, 38, 7.5, 0, Math.PI * 2);
  g.fillStyle = '#f3cf5a';
  g.fill();
  g.strokeStyle = '#c2452f';
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.arc(134, 38, 3.6, 0, Math.PI * 2);
  g.fillStyle = '#1d2126';
  g.fill();
  g.restore();
  return { x: r.x + (r.w - 200 * k) / 2 + 42 * k, y: r.y + (r.h - 110 * k) / 2 + 69 * k };
}

/** flaumiges Küken; (x, y) = Füße, s = Höhe, dir = Blickrichtung, tilt hebt den Kopf */
export function chick(v: PanelView, x: number, y: number, s: number, o: { dir?: 1 | -1; down: string; spots?: string; bill: string; step?: number; tilt?: number }): void {
  const g = v.g;
  const k = s / 100;
  const st = Math.sin(o.step ?? 0) * 7;
  g.save();
  g.translate(x, y);
  g.scale(k * (o.dir ?? 1), k);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const q of [st, -st]) {
    g.beginPath();
    g.moveTo(-4 + q * 0.3, -24);
    g.lineTo(-4 + q, -3);
    g.lineTo(8 + q, -2);
    g.strokeStyle = '#a8703a';
    g.lineWidth = 5;
    g.stroke();
  }
  const fluff = (cx: number, cy: number, rx: number, ry: number, n: number) => {
    const gr = g.createRadialGradient(cx + rx * 0.2, cy - ry * 0.4, rx * 0.1, cx, cy, rx * 1.15);
    gr.addColorStop(0, '#fff3c4');
    gr.addColorStop(0.35, o.down);
    gr.addColorStop(1, withAlpha(o.spots ?? '#a87920', 0.95));
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const w = (i / n) * Math.PI * 2;
      const q = i % 2 ? 1.06 : 0.98;
      g.lineTo(cx + Math.cos(w) * rx * q, cy + Math.sin(w) * ry * q);
    }
    g.closePath();
    g.fillStyle = gr;
    g.fill();
  };
  g.beginPath();
  g.moveTo(-30, -46);
  g.lineTo(-46, -54);
  g.lineTo(-30, -32);
  g.fillStyle = o.down;
  g.fill();
  fluff(-6, -42, 31, 24, 44);
  g.save();
  g.translate(12, -66);
  g.rotate(-(o.tilt ?? 0));
  // Schnabel vor dem Kopf
  g.beginPath();
  g.moveTo(14, -16);
  g.quadraticCurveTo(28, -14, 36, -9);
  g.quadraticCurveTo(28, -4, 14, -6);
  g.closePath();
  g.fillStyle = o.bill;
  g.fill();
  fluff(3, -12, 17, 16, 32);
  g.beginPath();
  g.arc(9, -15, 2.8, 0, Math.PI * 2);
  g.fillStyle = '#1b1d20';
  g.fill();
  g.beginPath();
  g.arc(10, -16, 0.9, 0, Math.PI * 2);
  g.fillStyle = '#ffffff';
  g.fill();
  g.restore();
  // Flügelchen
  g.beginPath();
  g.ellipse(-10, -42, 15, 9, 0.25, 0, Math.PI * 2);
  g.fillStyle = withAlpha(o.spots ?? '#a87920', 0.45);
  g.fill();
  g.restore();
}

/** Handglocke; swing in Bogenmaß, ring zeichnet Schallbögen */
export function bellIcon(v: PanelView, x: number, y: number, s: number, swing: number, ring: boolean): void {
  const g = v.g;
  g.save();
  g.translate(x, y - s * 0.5);
  g.rotate(swing);
  const k = s / 100;
  g.scale(k, k);
  roundRect(g, -6, -50, 12, 30, 5);
  g.fillStyle = '#8a5a34';
  g.fill();
  const gr = g.createLinearGradient(-34, 0, 34, 0);
  gr.addColorStop(0, '#a97c1c');
  gr.addColorStop(0.35, '#ffe48c');
  gr.addColorStop(1, '#a2741a');
  g.beginPath();
  g.arc(0, 40, 7, 0, Math.PI * 2);
  g.fillStyle = '#7b5a1b';
  g.fill();
  g.beginPath();
  g.moveTo(-10, -22);
  g.bezierCurveTo(-26, -14, -20, 18, -36, 34);
  g.lineTo(36, 34);
  g.bezierCurveTo(20, 18, 26, -14, 10, -22);
  g.closePath();
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = '#7b5a1b';
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  if (!ring) return;
  g.save();
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.9);
  g.lineWidth = 2.5;
  g.lineCap = 'round';
  for (const d of [1, -1])
    for (let i = 1; i <= 3; i++) {
      g.beginPath();
      g.arc(x, y - s * 0.4, s * (0.36 + i * 0.13), d > 0 ? -0.5 : Math.PI - 0.5, d > 0 ? 0.5 : Math.PI + 0.5);
      g.stroke();
    }
  g.restore();
}

/** Futternapf, gefüllt oder leer; (x, y) = Mitte unten */
export function bowl(v: PanelView, x: number, y: number, w: number, full: boolean): void {
  const g = v.g;
  const h = w * 0.34;
  if (full)
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.arc(x + (((i * 37) % 9) / 8 - 0.5) * w * 0.66, y - h * (i % 2 ? 1.08 : 1.24), w * 0.075, 0, Math.PI * 2);
      g.fillStyle = i % 3 ? '#9a5a34' : '#b87346';
      g.fill();
    }
  g.beginPath();
  g.moveTo(x - w * 0.42, y - h);
  g.lineTo(x + w * 0.42, y - h);
  g.lineTo(x + w * 0.5, y);
  g.lineTo(x - w * 0.5, y);
  g.closePath();
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, '#3a6ea8');
  gr.addColorStop(0.4, '#8fbbe8');
  gr.addColorStop(1, '#2f5f96');
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = edge(v);
  g.lineWidth = 1.2;
  g.stroke();
}

/** Holzkiste mit Klappe; open 0 (zu) bis 1 (auf) */
export function foodBox(v: PanelView, r: Rect, open: number, food: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  const gr = g.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  gr.addColorStop(0, '#c9995f');
  gr.addColorStop(1, '#a07040');
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = '#6d4824';
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = withAlpha('#6d4824', 0.35);
  g.lineWidth = 1;
  for (const q of [0.3, 0.62]) {
    g.beginPath();
    g.moveTo(r.x + 3, r.y + r.h * q);
    g.bezierCurveTo(r.x + r.w * 0.3, r.y + r.h * (q - 0.04), r.x + r.w * 0.6, r.y + r.h * (q + 0.05), r.x + r.w - 3, r.y + r.h * q);
    g.stroke();
  }
  const d: Rect = { x: r.x + r.w * 0.2, y: r.y + r.h * 0.36, w: r.w * 0.6, h: r.h * 0.48 };
  roundRect(g, d.x, d.y, d.w, d.h, 4);
  g.fillStyle = '#3c2815';
  g.fill();
  if (food)
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.ellipse(d.x + d.w * (0.2 + i * 0.15), d.y + d.h - 6 - (i % 2) * 4, d.w * 0.07, d.w * 0.045, 0.5, 0, Math.PI * 2);
      g.fillStyle = '#e7c98b';
      g.fill();
    }
  // Klappe, oben befestigt
  const hh = d.h * (1 - open * 0.78);
  roundRect(g, d.x - 2, d.y - 2, d.w + 4, hh + 4, 4);
  g.fillStyle = '#d8ae74';
  g.fill();
  g.strokeStyle = '#6d4824';
  g.lineWidth = 1.6;
  g.stroke();
  g.beginPath();
  g.arc(d.x + d.w / 2, d.y + hh - 5, 3.4, 0, Math.PI * 2);
  g.fillStyle = '#6d4824';
  g.fill();
  g.restore();
}
