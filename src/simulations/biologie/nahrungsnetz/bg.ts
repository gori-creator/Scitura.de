/** Ruhige gemalte Hintergründe für Wald, See und Wiese, darüber ein Schleier für die Lesbarkeit. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { lin, rnd, type G } from './art-util';
import type { Habitat } from './model';

/** Farbe im Dunkelmodus abgedunkelt */
const tone = (v: PanelView, c: string): string => (v.th.dark ? mixColor(c, '#0b1220', 0.68) : c);

function hill(g: G, r: Rect, y: number, amp: number, phase: number, color: string): void {
  g.beginPath();
  g.moveTo(r.x, r.y + r.h);
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    g.lineTo(r.x + t * r.w, r.y + r.h * (y - amp * Math.sin(t * 5.2 + phase) - amp * 0.5 * Math.sin(t * 11 + phase * 2)));
  }
  g.lineTo(r.x + r.w, r.y + r.h);
  g.closePath();
  g.fillStyle = color;
  g.fill();
}

function sky(v: PanelView, r: Rect, top: string, bottom: string): void {
  v.g.fillStyle = lin(v.g, 0, r.y, 0, r.y + r.h * 0.6, [tone(v, top), tone(v, bottom)]);
  v.g.fillRect(r.x, r.y, r.w, r.h);
}

function forest(v: PanelView, r: Rect): void {
  const g = v.g;
  const photo = v.image('bgWald');
  if (photo) {
    const k = Math.max(r.w / photo.width, r.h / photo.height);
    g.drawImage(photo, r.x + (r.w - photo.width * k) / 2, r.y + (r.h - photo.height * k) / 2, photo.width * k, photo.height * k);
    if (v.th.dark) {
      g.fillStyle = 'rgba(8,14,26,0.55)';
      g.fillRect(r.x, r.y, r.w, r.h);
    }
    return;
  }
  sky(v, r, '#bfddf2', '#e8f3ea');
  const rows: readonly [number, number, string, number][] = [
    [0.3, 34, '#a8c79b', 1],
    [0.44, 46, '#84ad77', 2],
    [0.62, 60, '#5f8d58', 3],
  ];
  for (const [y, s, color, k] of rows) {
    g.fillStyle = tone(v, color);
    for (let x = r.x - s; x < r.x + r.w + s; x += s * 0.62) {
      const i = Math.round(x * 3 + k * 17);
      g.beginPath();
      g.ellipse(x + rnd(i, k) * 12, r.y + r.h * y + rnd(i, k + 1) * s * 0.4, s * 0.55, s * 0.72, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(r.x, r.y + r.h * y + s * 0.3, r.w, r.h);
  }
  hill(g, r, 0.82, 0.012, 2, tone(v, '#8c7652'));
}

function lake(v: PanelView, r: Rect): void {
  const g = v.g;
  sky(v, r, '#b9dcf4', '#eaf5fa');
  hill(g, r, 0.2, 0.025, 1, tone(v, '#93b58a'));
  const top = r.y + r.h * 0.22;
  g.fillStyle = lin(g, 0, top, 0, r.y + r.h, [tone(v, '#a6d3e6'), tone(v, '#5e9fc0'), tone(v, '#35708f')]);
  g.fillRect(r.x, top, r.w, r.y + r.h - top);
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.08 : 0.4);
  g.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const y = top + 6 + rnd(i, 3) * (r.h * 0.7);
    const x = r.x + rnd(i, 4) * r.w;
    const drift = v.still ? 0 : Math.sin(v.time * 0.6 + i) * 6;
    g.beginPath();
    g.moveTo(x + drift, y);
    g.quadraticCurveTo(x + drift + 14, y - 2, x + drift + 28 + rnd(i, 5) * 20, y);
    g.stroke();
  }
  hill(g, r, 0.95, 0.012, 3, tone(v, '#8a7d5c'));
}

function meadow(v: PanelView, r: Rect): void {
  const g = v.g;
  sky(v, r, '#b7dbf6', '#f0f7fb');
  hill(g, r, 0.26, 0.03, 0.5, tone(v, '#b4d398'));
  hill(g, r, 0.42, 0.028, 2.6, tone(v, '#9cc67a'));
  hill(g, r, 0.64, 0.022, 4.4, tone(v, '#86b462'));
  g.lineWidth = 1.2;
  for (let i = 0; i < 150; i++) {
    const x = r.x + rnd(i, 6) * r.w;
    const y = r.y + r.h * (0.48 + rnd(i, 7) * 0.52);
    g.strokeStyle = tone(v, i % 2 ? '#6d9c4c' : '#a9cf7e');
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rnd(i, 8) - 0.5) * 6, y - 5 - rnd(i, 9) * 7);
    g.stroke();
    if (i % 9 === 0) {
      g.fillStyle = tone(v, i % 18 ? '#ffffff' : '#f4d35e');
      g.beginPath();
      g.arc(x, y - 4, 2.1, 0, Math.PI * 2);
      g.fill();
    }
  }
}

/** Hintergrund des Lebensraums in einer abgerundeten Fläche */
export function scenery(v: PanelView, r: Rect, h: Habitat): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  if (h === 'wald') forest(v, r);
  else if (h === 'see') lake(v, r);
  else meadow(v, r);
  g.fillStyle = withAlpha(v.th.bg, v.th.dark ? 0.34 : h === 'wald' ? 0.44 : 0.3);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
  g.strokeStyle = withAlpha(v.th.text, 0.12);
  g.lineWidth = 1;
  roundRect(g, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 12);
  g.stroke();
}
