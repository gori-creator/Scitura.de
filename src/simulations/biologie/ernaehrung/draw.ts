/** Zeichnungen: Lebensmittel (Foto mit gezeichneter Ersatzgrafik), Teller, Bildkacheln. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { FOOD, type FoodId, type Shape } from './model';

export const TAU = Math.PI * 2;
export const rnd = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function shade(v: PanelView, x: number, y: number, r: number, color: string): CanvasGradient {
  const gr = v.g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.2);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.5));
  gr.addColorStop(0.6, color);
  gr.addColorStop(1, mixColor(color, '#000000', 0.3));
  return gr;
}

/** gezeichnete Ersatzgrafik mit der sichtbaren Breite `w` um (x, y) */
function sketch(v: PanelView, shape: Shape, color: string, x: number, y: number, w: number): void {
  const g = v.g;
  const r = w / 2;
  const blob = (bx: number, by: number, rx: number, ry: number, c: string): void => {
    g.beginPath();
    g.ellipse(bx, by, rx, ry, 0, 0, TAU);
    g.fillStyle = shade(v, bx, by, Math.max(rx, ry), c);
    g.fill();
  };
  const box = (bx: number, by: number, bw: number, bh: number, rad: number, c: string): void => {
    roundRect(g, bx, by, bw, bh, rad);
    g.fillStyle = shade(v, bx + bw / 2, by + bh / 2, Math.max(bw, bh) / 2, c);
    g.fill();
  };
  g.save();
  switch (shape) {
    case 'rund':
      blob(x, y, r, r * 0.86, color);
      break;
    case 'brot':
      box(x - r, y - r * 0.7, w * 0.86, r * 1.3, r * 0.45, mixColor(color, '#000000', 0.25));
      box(x - r * 0.72, y - r * 0.5, w * 0.86, r * 1.3, r * 0.45, color);
      break;
    case 'schale':
      blob(x, y - r * 0.12, r * 0.96, r * 0.42, color);
      for (let i = 0; i < 18; i++) blob(x + (rnd(i) - 0.5) * w * 0.7, y - r * 0.18 + (rnd(i + 40) - 0.5) * r * 0.36, r * 0.09, r * 0.06, mixColor(color, '#000000', 0.18 * rnd(i + 7)));
      g.beginPath();
      g.moveTo(x - r, y - r * 0.1);
      g.quadraticCurveTo(x - r * 0.75, y + r * 0.75, x, y + r * 0.72);
      g.quadraticCurveTo(x + r * 0.75, y + r * 0.75, x + r, y - r * 0.1);
      g.quadraticCurveTo(x, y + r * 0.45, x - r, y - r * 0.1);
      g.fillStyle = shade(v, x, y + r * 0.3, r, '#d9dfe8');
      g.fill();
      break;
    case 'block':
      box(x - r, y - r * 0.45, w * 0.62, r, r * 0.1, color);
      box(x + r * 0.3, y - r * 0.2, w * 0.18, r * 0.8, r * 0.08, color);
      box(x + r * 0.72, y - r * 0.1, w * 0.14, r * 0.72, r * 0.08, color);
      break;
    case 'banane':
      g.beginPath();
      g.moveTo(x - r, y);
      g.quadraticCurveTo(x - r * 0.1, y + r * 0.75, x + r, y - r * 0.4);
      g.quadraticCurveTo(x, y + r * 0.3, x - r, y);
      g.fillStyle = shade(v, x, y, r, color);
      g.fill();
      break;
    case 'keil':
      g.beginPath();
      g.moveTo(x - r, y + r * 0.5);
      g.lineTo(x - r * 0.6, y - r * 0.55);
      g.lineTo(x + r, y - r * 0.15);
      g.lineTo(x + r, y + r * 0.5);
      g.closePath();
      g.fillStyle = shade(v, x, y, r, color);
      g.fill();
      break;
    case 'glas':
      box(x - r * 0.75, y - r * 1.25, w * 0.75, r * 2.4, r * 0.18, mixColor(color, '#ffffff', 0.4));
      box(x - r * 0.68, y - r * 0.75, w * 0.68, r * 1.8, r * 0.14, color);
      break;
    case 'riegel':
      box(x - r, y - r * 0.28, w, r * 0.62, r * 0.14, color);
      for (let i = 0; i < 4; i++) box(x - r * 0.86 + i * r * 0.45, y - r * 0.2, r * 0.36, r * 0.16, r * 0.06, mixColor(color, '#ffffff', 0.12));
      break;
    case 'burger':
      g.beginPath();
      g.ellipse(x, y - r * 0.2, r, r * 0.55, 0, Math.PI, TAU);
      g.fillStyle = shade(v, x, y - r * 0.4, r, color);
      g.fill();
      box(x - r, y - r * 0.18, w, r * 0.16, r * 0.08, '#6aa53c');
      box(x - r * 0.97, y - r * 0.04, w * 0.97, r * 0.2, r * 0.1, '#6e3a26');
      box(x - r, y + r * 0.18, w, r * 0.34, r * 0.15, color);
      break;
  }
  g.restore();
}

/** Lebensmittel um (x, y); `w` ist die sichtbare Breite in Bildpunkten */
export function drawFood(v: PanelView, id: FoodId, x: number, y: number, w: number): void {
  const f = FOOD[id];
  const img = v.image(id);
  if (img) {
    const s = w / f.fill;
    v.g.drawImage(img, x - s / 2, y - s / 2, s, s);
  } else sketch(v, f.shape, f.color, x, y, w * (f.shape === 'glas' ? 0.85 : 1));
}

/** Lebensmittel als Bildchen in ein Quadrat der Seite `s` (nicht maßstäblich) */
export function thumbFood(v: PanelView, id: FoodId, x: number, y: number, s: number): void {
  drawFood(v, id, x, y, s * (FOOD[id].shape === 'glas' ? 0.5 : 0.9));
}

export function colaGlass(v: PanelView, x: number, y: number, s: number): void {
  const img = v.image('cola');
  const w = img ? (s * img.width) / img.height : 0;
  if (img) v.g.drawImage(img, x - w / 2, y - s / 2, w, s);
  else sketch(v, 'glas', '#5a2a18', x, y, s * 0.55);
}

/** großer weißer Teller von schräg oben */
export function plateDisc(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.28)';
  g.shadowBlur = 16;
  g.shadowOffsetY = 6;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = v.th.dark ? '#c9d0da' : '#ffffff';
  g.fill();
  g.restore();
  const gr = g.createRadialGradient(x, y - r * 0.25, r * 0.2, x, y, r);
  gr.addColorStop(0, v.th.dark ? '#e3e7ee' : '#ffffff');
  gr.addColorStop(0.72, v.th.dark ? '#cfd6e0' : '#f3f5f9');
  gr.addColorStop(0.8, v.th.dark ? '#aeb8c6' : '#dfe4ec');
  gr.addColorStop(0.9, v.th.dark ? '#d6dce5' : '#fafbfd');
  gr.addColorStop(1, v.th.dark ? '#b8c1ce' : '#e3e8f0');
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = 'rgba(60,80,110,0.25)';
  g.lineWidth = 1;
  g.stroke();
}

/** Tischplatte aus hellem Holz */
export function table(v: PanelView, r: Rect): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 11);
  g.clip();
  const gr = g.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  gr.addColorStop(0, v.th.dark ? '#4a3a2a' : '#e4c89f');
  gr.addColorStop(1, v.th.dark ? '#3a2d20' : '#d6b383');
  g.fillStyle = gr;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.strokeStyle = withAlpha('#5a3a18', 0.14);
  g.lineWidth = 1.2;
  for (let i = 1; i * 34 < r.h; i++) {
    g.beginPath();
    g.moveTo(r.x, r.y + i * 34);
    g.bezierCurveTo(r.x + r.w * 0.3, r.y + i * 34 - 4, r.x + r.w * 0.6, r.y + i * 34 + 5, r.x + r.w, r.y + i * 34);
    g.stroke();
  }
  g.restore();
}
