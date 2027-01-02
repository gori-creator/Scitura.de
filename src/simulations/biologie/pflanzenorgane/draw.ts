/** Bausteine: Fotos mit Färbung, Boden, Blätter, Spaltöffnung. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';

export const TAU = Math.PI * 2;
export type Ctx = CanvasRenderingContext2D;

/** genau auf die Fläche beschnitten, Ecken rund */
export function clipBox(v: PanelView, r: Rect, draw: () => void, radius = 10): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, radius);
  v.g.clip();
  draw();
  v.g.restore();
}
export function disc(g: Ctx, x: number, y: number, r: number, color: string): void {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = color;
  g.fill();
}

const cache = new Map<string, HTMLCanvasElement>();
/** Foto einmal umfärben und merken */
function recolour(v: PanelView, key: string, id: string, paint: (g: Ctx, w: number, h: number) => void): CanvasImageSource | null {
  const img = v.image(key);
  if (!img) return null;
  const old = cache.get(id);
  if (old) return old;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) return img;
  g.drawImage(img, 0, 0);
  paint(g, c.width, c.height);
  cache.set(id, c);
  return c;
}
/** welkes Foto in fünf Stufen, gelbbraun */
export function withered(v: PanelView, key: string, share: number): CanvasImageSource | null {
  const k = Math.round(share * 5);
  if (!k) return v.image(key);
  return recolour(v, key, `${key}-welk-${k}`, (g, w, h) => {
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = withAlpha('#a58a3e', k * 0.13);
    g.fillRect(0, 0, w, h);
  });
}
/** Blaue Farbe aus dem Foto nehmen, nur oberhalb von `until` (Anteil der Höhe) */
export function unblue(v: PanelView, key: string, until: number): CanvasImageSource | null {
  return recolour(v, key, `${key}-grün`, (g, w, h) => {
    const d = g.getImageData(0, 0, w, Math.round(h * until));
    const a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const [r, gr, b] = [a[i]!, a[i + 1]!, a[i + 2]!];
      const blue = Math.min(1, Math.max(0, (b - gr * 0.72) / 40, (b - r) / 28));
      if (!blue) continue;
      const lum = 0.3 * r + 0.55 * gr + 0.15 * b;
      a[i] = r + (lum * 0.75 + 52 - r) * blue;
      a[i + 1] = gr + (lum * 0.62 + 104 - gr) * blue;
      a[i + 2] = b + (lum * 0.45 + 20 - b) * blue;
    }
    g.putImageData(d, 0, 0);
  });
}

/** Himmel und Erde, Oberfläche bei y */
export function soil(v: PanelView, r: Rect, y: number, wet = 1): void {
  const g = v.g;
  const sky = g.createLinearGradient(0, r.y, 0, y);
  sky.addColorStop(0, v.th.dark ? '#24435f' : '#c4e4f7');
  sky.addColorStop(1, v.th.dark ? '#4a6c74' : '#edf7f4');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  const s = g.createLinearGradient(0, y, 0, r.y + r.h);
  s.addColorStop(0, wet > 0.5 ? '#7a5638' : '#a78661');
  s.addColorStop(1, wet > 0.5 ? '#4f3725' : '#84674a');
  g.fillStyle = s;
  g.fillRect(r.x, y, r.w, r.y + r.h - y);
  const rnd = seededRandom(8);
  for (let i = 0; i < (r.w * (r.y + r.h - y)) / 260; i++) {
    g.beginPath();
    g.ellipse(r.x + rnd() * r.w, y + 4 + rnd() * (r.y + r.h - y), 1.5 + rnd() * 4, 1 + rnd() * 2.6, rnd() * 3, 0, TAU);
    g.fillStyle = withAlpha(['#2f2016', '#a5815a', '#c9b28c'][i % 3]!, 0.4);
    g.fill();
  }
  g.strokeStyle = v.th.dark ? '#5d8a4b' : '#79aa55';
  g.lineWidth = 2;
  g.beginPath();
  for (let x = r.x; x < r.x + r.w; x += 5) {
    g.moveTo(x, y + 1);
    g.lineTo(x + (rnd() - 0.5) * 5, y - 4 - rnd() * 6);
  }
  g.stroke();
}

/** Foto eines Blatts am Stielansatz (x, y); size Kantenlänge */
export function leaf(v: PanelView, x: number, y: number, size: number, left: boolean, turn: number): void {
  const img = v.image('blatt');
  if (!img) return;
  v.g.save();
  v.g.translate(x, y);
  if (left) v.g.scale(-1, 1);
  v.g.rotate(turn);
  v.g.drawImage(img, -0.03 * size, -0.79 * size, size, size);
  v.g.restore();
}

/** Spaltöffnung in Aufsicht; open 0 … 1 */
export function stoma(v: PanelView, x: number, y: number, s: number, open: number): void {
  const g = v.g;
  const gap = 0.03 + open * 0.24;
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(x, y - s);
    g.bezierCurveTo(x + side * s * (0.72 + gap), y - s * 0.95, x + side * s * (0.72 + gap), y + s * 0.95, x, y + s);
    g.bezierCurveTo(x + side * s * gap * 1.4, y + s * 0.5, x + side * s * gap * 1.4, y - s * 0.5, x, y - s);
    g.closePath();
    const c = g.createRadialGradient(x + side * s * 0.4, y, 2, x + side * s * 0.4, y, s);
    c.addColorStop(0, '#a9d77c');
    c.addColorStop(1, '#63a24a');
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = '#2f6b34';
    g.lineWidth = 2.5;
    g.stroke();
    for (let i = 0; i < 7; i++) {
      const a = -0.75 + i * 0.25;
      disc(g, x + side * s * (0.3 + gap * 0.9 + (i % 2) * 0.1) * Math.cos(a), y + s * 0.8 * a, s * 0.055, '#2e7a36');
    }
  }
}
