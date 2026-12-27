/** Ansicht „Vergrößern“: dieselbe Zeichnung als Vektor- und als Rastergrafik. */
import type { Rect } from '../../../sim-core';
import { heading, type View } from './common';
import { colorAt, HEIGHT, rasterBytes, svgText, WIDTH, type Shape } from './drawing';
import { bars, bytes, footer, frame, okColor, paintShapes, titleRow, veil, warmColor, type Message, type Tv, type Window } from './parts';
import { drawTile } from './tiles';

export const FACTORS = [1, 2, 4, 8, 16] as const;
export interface ZoomView {
  shapes: readonly Shape[];
  /** Pixel nebeneinander; untereinander sind es drei Viertel davon. */
  cols: number;
  factor: number;
  window: Window;
  /** Bytes beider Dateien. */
  vector: number;
  raster: number;
  hidden: boolean;
}
/** Ausschnitt um einen Mittelpunkt; er bleibt immer im Bild. */
export function windowAt(cx: number, cy: number, factor: number): Window {
  const w = WIDTH / factor;
  const h = HEIGHT / factor;
  const put = (c: number, size: number, all: number) => Math.min(all - size, Math.max(0, c - size / 2));
  return { x: put(cx, w, WIDTH), y: put(cy, h, HEIGHT), w, h };
}
/** Mitte des nächsten Ausschnitts (Tastatur): nach rechts, dann eine Reihe tiefer, zuletzt von vorn. */
export function nextCentre(w: Window): string {
  const last = w.x + w.w >= WIDTH - 0.5;
  const x = last ? w.w / 2 : Math.min(WIDTH - w.w / 2, w.x + 1.5 * w.w);
  const y = !last ? w.y + w.h / 2 : w.y + w.h >= HEIGHT - 0.5 ? w.h / 2 : Math.min(HEIGHT - w.h / 2, w.y + 1.5 * w.h);
  return [x, y].map((c) => Math.round(c).toString(36)).join('');
}
export function zoomView(shapes: readonly Shape[], cols: number, factor: number, cx: number, cy: number): Omit<ZoomView, 'hidden'> {
  return { shapes, cols, factor, window: windowAt(cx, cy, factor), vector: svgText(shapes).length, raster: rasterBytes(cols, (cols * 3) / 4) };
}
export function zoomMessage(tv: Tv, s: ZoomView): Message {
  const { tr } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (s.factor === 1) return { text: tr('zStart'), tone: 'info' };
  return { text: tr('zZoomed', { f: s.factor }), tone: 'ok' };
}
/** Beide Bildflächen; die Ansicht und das Antippen benutzen dieselbe Rechnung. */
export function zoomRects(compact: boolean, r: Rect): [Rect, Rect] {
  if (!compact) {
    const w = (r.w - 32) / 2;
    const h = (w * HEIGHT) / WIDTH;
    return [
      { x: 8, y: 54, w, h },
      { x: 24 + w, y: 54, w, h },
    ];
  }
  const h = Math.max(1, Math.min((r.h - 226) / 2, ((r.w - 16) * HEIGHT) / WIDTH));
  const w = (h * WIDTH) / HEIGHT;
  const x = (r.w - w) / 2;
  return [
    { x, y: 48, w, h },
    { x, y: 48 + h + 42, w, h },
  ];
}

/** Rasterbild: Jeder Pixel hat die Farbe an seinem Mittelpunkt. */
function paintRaster(v: View, r: Rect, s: ZoomView): void {
  const g = v.g;
  const p = WIDTH / s.cols;
  const k = r.w / s.window.w;
  const { window: win } = s;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  const [x0, x1] = [Math.floor(win.x / p), Math.ceil((win.x + win.w) / p)];
  const [y0, y1] = [Math.floor(win.y / p), Math.ceil((win.y + win.h) / p)];
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      g.fillStyle = colorAt(s.shapes, (x + 0.5) * p, (y + 0.5) * p);
      g.fillRect(r.x + (x * p - win.x) * k, r.y + (y * p - win.y) * k, p * k + 0.6, p * k + 0.6);
    }
  // Ab 9 Bildpunkten Kantenlänge sind einzelne Pixel durch Linien getrennt
  if (p * k >= 9) {
    g.strokeStyle = 'rgba(0, 0, 0, 0.16)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = x0; x <= x1; x++) {
      const px = r.x + (x * p - win.x) * k;
      g.moveTo(px, r.y);
      g.lineTo(px, r.y + r.h);
    }
    for (let y = y0; y <= y1; y++) {
      const py = r.y + (y * p - win.y) * k;
      g.moveTo(r.x, py);
      g.lineTo(r.x + r.w, py);
    }
    g.stroke();
  }
  g.restore();
  frame(v, r);
}

export function drawZoom(v: View, r: Rect, s: ZoomView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('zTitle'), r.w, tr('zFactor', { f: s.factor }));
  const bottom = footer(v, r, zoomMessage(v, s));
  const [a, b] = zoomRects(v.compact, r);
  const rows = (s.cols * 3) / 4;
  heading(v, tr('zVector', { n: s.shapes.length }), a.x, a.y - 7);
  heading(v, tr('zRaster', { w: s.cols, h: rows }), b.x, b.y - 7);
  if (s.hidden) {
    veil(v, a);
    veil(v, b);
  } else {
    paintShapes(v, a, s.shapes, s.window);
    paintRaster(v, b, s);
    v.hit('zoomA', a, tr('labZoom'));
    v.hit('zoomB', b, tr('labZoom'));
  }
  const list = [
    { name: tr('vectorName'), value: s.hidden ? null : s.vector, label: bytes(v, s.vector), color: okColor(v) },
    { name: tr('rasterName'), value: s.hidden ? null : s.raster, label: bytes(v, s.raster), color: warmColor(v) },
  ];
  const y = b.y + b.h + 12;
  if (!wide) {
    if (bottom - y > 40) bars(v, { x: 8, y: bottom - 46, w: r.w - 16, h: 44 }, list);
    return;
  }
  const h = bottom - y;
  // Kleine Übersicht: Der Rahmen zeigt den Ausschnitt
  const small: Rect = { x: 8, y, w: (h * WIDTH) / HEIGHT, h };
  paintShapes(v, small, s.shapes);
  const k = small.w / WIDTH;
  const g = v.g;
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = '#d02020';
  g.strokeRect(small.x + s.window.x * k, small.y + s.window.y * k, s.window.w * k, s.window.h * k);
  g.restore();
  const bx = small.x + small.w + 16;
  heading(v, tr('zSizes'), bx, y + 11);
  bars(v, { x: bx, y: y + 16, w: b.x + 130 - bx, h: h - 18 }, list);
  drawTile(v, { x: b.x + 150, y, w: r.w - 8 - b.x - 150, h }, 'lupe');
}
