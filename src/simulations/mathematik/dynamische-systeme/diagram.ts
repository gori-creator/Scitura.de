/**
 * Feigenbaum-Diagramm: einmal je Ausschnitt, Größe und Farbe auf eine eigene
 * Zeichenfläche gerechnet und dann nur noch kopiert.
 */
import { offscreenCanvas, type Rect } from '../../../sim-core';
import type { View } from './common';
import { attractor, type Window } from './model';

const cache = new Map<string, HTMLCanvasElement>();

export function drawBifurcation(v: View, r: Rect, win: Window): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(10, Math.round(r.w));
  const h = Math.max(10, Math.round(r.h));
  const key = [win.r, win.x, w, h, v.th.text, dpr].join('|');
  let canvas = cache.get(key);
  if (!canvas) {
    const off = offscreenCanvas(w, h, dpr);
    canvas = off.canvas;
    const g = off.g;
    g.fillStyle = v.th.text;
    g.globalAlpha = 0.45;
    const cols = Math.min(900, Math.round(w * dpr));
    for (let i = 0; i <= cols; i++) {
      const rr = win.r[0] + ((win.r[1] - win.r[0]) * i) / cols;
      const X = (i / cols) * (w - 1);
      for (const x of attractor(rr, 700, 220)) {
        if (x < win.x[0] || x > win.x[1]) continue;
        g.fillRect(X, h - ((x - win.x[0]) / (win.x[1] - win.x[0])) * h, 0.9, 0.9);
      }
    }
    cache.set(key, canvas);
    if (cache.size > 12) cache.delete(cache.keys().next().value!);
  }
  v.g.drawImage(canvas, r.x, r.y, w, h);
}
