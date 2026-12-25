/** Skizzen zu den Übungsaufgaben: zeigen die Lage, nie die Lösung. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawObject } from './art';
import { arrow, box, lightCss, rgbCss, say, segment, text, type View } from './common';
import type { Rgb } from './model';
import type { Sketch } from './tasks';

/** Lichtquelle als Kästchen mit Linse in der gegebenen Farbe. */
function source(v: View, x: number, y: number, dir: number, col: Rgb, s: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(dir);
  roundRect(g, -s, -s * 0.45, s, s * 0.9, 4);
  g.fillStyle = '#4b5563';
  g.fill();
  g.fillStyle = rgbCss(col);
  g.fillRect(-2, -s * 0.35, 5, s * 0.7);
  g.restore();
}

function beam(v: View, x0: number, y0: number, x1: number, y1: number, col: Rgb, width: number, a = 0.55): void {
  const g = v.g;
  g.save();
  g.strokeStyle = rgbCss(col, a);
  g.lineWidth = width;
  g.lineCap = 'butt';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.restore();
}

const SUBPIXELS: readonly Rgb[] = [
  [1, 0.25, 0.25],
  [0.25, 0.9, 0.35],
  [0.35, 0.45, 1],
];

function question(v: View, x: number, y: number, size = 30): void {
  text(v, '?', x, y + size * 0.36, { size, weight: 800, align: 'center', color: v.th.series[0]! });
}

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = '#111827';
  g.fill();
  g.clip();
  const cy = r.y + r.h / 2;
  const u = Math.min(r.w / 300, r.h / 180);
  const white = '#e5e7eb';
  const lx = r.x + r.w * 0.1;
  const label = (t: string, x: number, y: number) => text(v, t, x, y, { size: 12, weight: 600, color: white, align: 'center' });
  switch (s.type) {
    case 'spots': {
      const wall = r.x + r.w * 0.82;
      g.fillStyle = '#d1d5db';
      g.fillRect(wall, r.y + 10, 8, r.h - 20);
      const ys = [r.y + r.h * 0.22, r.y + r.h * 0.78];
      s.lights.forEach((col, i) => {
        beam(v, lx + 24 * u, ys[i]!, wall, cy, col, 22 * u, 0.45);
        source(v, lx + 24 * u, ys[i]!, Math.atan2(cy - ys[i]!, wall - lx), col, 34 * u);
      });
      g.beginPath();
      g.arc(wall, cy, 24 * u, 0, Math.PI * 2);
      g.fillStyle = '#6b7280';
      g.fill();
      question(v, wall, cy, 26 * Math.max(0.8, u));
      break;
    }
    case 'stack': {
      beam(v, lx + 30 * u, cy, r.x + r.w * 0.38, cy, [1, 1, 1], 30 * u, 0.9);
      source(v, lx + 30 * u, cy, 0, [1, 1, 1], 36 * u);
      const xs = [r.x + r.w * 0.38, r.x + r.w * 0.62];
      xs.forEach((x, i) => {
        g.fillStyle = rgbCss(s.filters[i]!, 0.75);
        g.fillRect(x, r.y + r.h * 0.2, 12 * u, r.h * 0.6);
        g.strokeStyle = white;
        g.strokeRect(x, r.y + r.h * 0.2, 12 * u, r.h * 0.6);
        label(s.percent ? `${s.percent[i]} %` : `${say(v, 'Filter', 'filter')} ${i + 1}`, x + 6 * u, r.y + r.h * 0.2 - 8);
      });
      beam(v, xs[0]! + 12 * u, cy, xs[1]!, cy, [0.6, 0.6, 0.6], 24 * u, 0.6);
      beam(v, xs[1]! + 12 * u, cy, r.x + r.w * 0.82, cy, [0.45, 0.45, 0.45], 18 * u, 0.5);
      question(v, r.x + r.w * 0.9, cy, 30 * Math.max(0.8, u));
      break;
    }
    case 'filter': {
      const fx0 = r.x + r.w * 0.52;
      beam(v, lx + 30 * u, cy, fx0, cy, s.light, 30 * u, 0.85);
      source(v, lx + 30 * u, cy, 0, s.light, 36 * u);
      g.fillStyle = rgbCss(s.filter, 0.75);
      g.fillRect(fx0, r.y + r.h * 0.18, 14 * u, r.h * 0.64);
      g.strokeStyle = white;
      g.strokeRect(fx0, r.y + r.h * 0.18, 14 * u, r.h * 0.64);
      label(say(v, 'Filter', 'filter'), fx0 + 7 * u, r.y + r.h * 0.18 - 8);
      g.setLineDash([6, 6]);
      segment(v, fx0 + 14 * u, cy, r.x + r.w * 0.8, cy, '#9ca3af', 3, [6, 6]);
      g.setLineDash([]);
      question(v, r.x + r.w * 0.9, cy, 32 * Math.max(0.8, u));
      break;
    }
    case 'object': {
      const x = r.x + r.w * 0.58;
      const R = Math.min(r.h * 0.22, 46 * u);
      g.fillStyle = rgbCss(s.light, 0.3);
      g.beginPath();
      g.moveTo(x - 12, r.y + 8);
      g.lineTo(x + 12, r.y + 8);
      g.lineTo(x + R * 2, r.y + r.h - 16);
      g.lineTo(x - R * 2, r.y + r.h - 16);
      g.closePath();
      g.fill();
      source(v, x, r.y + 14, Math.PI / 2, s.light, 26 * u);
      drawObject(g, s.object, x, cy + R * 0.3, R, [0.42, 0.44, 0.48]);
      question(v, x, cy + R * 0.3, 28 * Math.max(0.8, u));
      label(say(v, 'Lampe', 'lamp'), r.x + r.w * 0.2, r.y + 26);
      break;
    }
    case 'pixel': {
      const w = Math.min(r.w * 0.7, r.h * 1.3);
      const x0 = r.x + (r.w - w) / 2;
      const h = r.h * 0.7;
      const y0 = r.y + r.h * 0.15;
      const cw = w / 9;
      for (let i = 0; i < 9; i++) {
        const col = SUBPIXELS[i % 3]!;
        roundRect(g, x0 + i * cw + 3, y0, cw - 6, h, 4);
        g.strokeStyle = rgbCss(col);
        g.lineWidth = 2;
        g.stroke();
        text(v, 'RGB'[i % 3]!, x0 + i * cw + cw / 2, y0 + h / 2 + 5, { size: 13, weight: 700, color: rgbCss(col), align: 'center' });
      }
      question(v, r.x + r.w / 2, y0 + h - 14, 24);
      break;
    }
    case 'rainbow': {
      const ground = r.y + r.h * 0.82;
      g.fillStyle = '#374151';
      g.fillRect(r.x, ground, r.w, r.h - (ground - r.y));
      const ax = r.x + r.w * 0.66;
      const R = Math.min(r.w * 0.28, r.h * 0.62);
      g.strokeStyle = '#d1d5db';
      g.lineWidth = 8 * Math.max(0.6, u);
      g.setLineDash([10, 6]);
      g.beginPath();
      g.arc(ax, ground, R, Math.PI, 2 * Math.PI);
      g.stroke();
      g.setLineDash([]);
      const ox = r.x + r.w * 0.2;
      arrow(v, r.x + 8, ground - 34, ox - 4, ground - 30, '#fbbf24', 3);
      label(say(v, 'Sonnenlicht', 'sunlight'), r.x + r.w * 0.14, ground - 46);
      g.beginPath();
      g.arc(ox + 8, ground - 30, 6, 0, Math.PI * 2);
      g.fillStyle = white;
      g.fill();
      segment(v, ox + 8, ground - 24, ox + 8, ground, white, 3);
      question(v, ax, ground - R * 0.45, 30 * Math.max(0.8, u));
      break;
    }
    case 'sky': {
      const ground = r.y + r.h * 0.8;
      g.fillStyle = '#374151';
      g.fillRect(r.x, ground, r.w, r.h - (ground - r.y));
      const sy = s.evening ? ground - 14 : r.y + r.h * 0.22;
      const sx = s.evening ? r.x + r.w * 0.16 : r.x + r.w * 0.5;
      g.beginPath();
      g.arc(sx, sy, 13, 0, Math.PI * 2);
      g.fillStyle = '#f9fafb';
      g.fill();
      const ex = r.x + r.w * 0.72;
      segment(v, sx + 16, sy, ex, ground - 6, '#d1d5db', 2, [6, 5]);
      g.beginPath();
      g.arc(ex, ground - 6, 5, 0, Math.PI * 2);
      g.fillStyle = white;
      g.fill();
      label(say(v, 'Lufthülle', 'atmosphere'), r.x + r.w * 0.8, r.y + 24);
      question(v, r.x + r.w * 0.8, cy, 30 * Math.max(0.8, u));
      break;
    }
    case 'wave': {
      const x0 = r.x + 24;
      const x1 = r.x + r.w - 24;
      const period = Math.max(30, (s.lambda / 650) * 70 * Math.max(0.8, u));
      g.strokeStyle = white;
      g.lineWidth = 3;
      g.beginPath();
      for (let x = x0; x <= x1; x += 2) {
        const y = cy - Math.sin(((x - x0) / period) * 2 * Math.PI) * r.h * 0.18;
        if (x === x0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      arrow(v, x0, r.y + r.h * 0.2, x0 + period, r.y + r.h * 0.2, '#fbbf24', 2);
      arrow(v, x0 + period, r.y + r.h * 0.2, x0, r.y + r.h * 0.2, '#fbbf24', 2);
      label(`λ = ${s.lambda} nm`, x0 + period / 2 + 30, r.y + r.h * 0.2 - 10);
      question(v, r.x + r.w / 2, r.y + r.h * 0.82, 30 * Math.max(0.8, u));
      break;
    }
    case 'prism': {
      const h = r.h * 0.6;
      const px = r.x + r.w * 0.38;
      const base = cy + h * 0.45;
      g.beginPath();
      g.moveTo(px, base - h);
      g.lineTo(px + h * 0.58, base);
      g.lineTo(px - h * 0.58, base);
      g.closePath();
      g.fillStyle = withAlpha('#93c5fd', 0.25);
      g.fill();
      g.strokeStyle = '#bfdbfe';
      g.lineWidth = 2;
      g.stroke();
      const P: [number, number] = [px - h * 0.29, base - h * 0.5];
      const Q: [number, number] = [px + h * 0.29, base - h * 0.5];
      segment(v, r.x + 12, P[1] + 12, P[0], P[1], white, 4);
      segment(v, P[0], P[1], Q[0], Q[1], white, 2);
      const ends = s.single ? [0.06] : [-0.06, 0.2];
      ends.forEach((f, i) => {
        const y = Q[1] + r.h * (0.16 + f);
        segment(v, Q[0], Q[1], r.x + r.w - 56, y, '#d1d5db', 2.5, i ? [7, 4] : []);
        label('?', r.x + r.w - 40, y + 4);
      });
      label(s.single ? say(v, 'Licht', 'light') : say(v, 'weißes Licht', 'white light'), r.x + r.w * 0.14, P[1] - 4);
      break;
    }
    case 'scatter': {
      const x0 = r.x + 20;
      const x1 = r.x + r.w - 20;
      [s.short, s.long].forEach((l, i) => {
        const y0 = r.y + r.h * (0.32 + i * 0.42);
        const period = (l / 700) * 60 * Math.max(0.8, u);
        g.strokeStyle = lightCss(l);
        g.lineWidth = 3;
        g.beginPath();
        for (let x = x0; x <= x1; x += 2) {
          const y = y0 - Math.sin(((x - x0) / period) * 2 * Math.PI) * r.h * 0.09;
          if (x === x0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
        text(v, `${l} nm`, x0, y0 - r.h * 0.13, { size: 12, weight: 700, color: white });
      });
      break;
    }
  }
  g.restore();
  box(v, r, { fill: 'rgba(0,0,0,0)', stroke: withAlpha(th.text, 0.25) });
}
