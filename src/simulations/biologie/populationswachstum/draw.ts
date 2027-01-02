/** Gezeichnete Landschaften: Teich, Wiese, Meer, Insel. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';

const TAU = Math.PI * 2;
/** genau auf die Fläche beschnitten, Ecken rund */
export function clipBox(v: PanelView, r: Rect, draw: () => void, radius = 10): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, radius);
  v.g.clip();
  draw();
  v.g.restore();
}
export function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = color;
  g.fill();
}
function paint(v: PanelView, r: Rect, top: string, bottom: string): void {
  const w = v.g.createLinearGradient(0, r.y, 0, r.y + r.h);
  w.addColorStop(0, top);
  w.addColorStop(1, bottom);
  v.g.fillStyle = w;
  v.g.fillRect(r.x, r.y, r.w, r.h);
}
/** Foto mit Unterkante bei y, Mitte bei x, Breite w */
export function stand(v: PanelView, key: string, x: number, y: number, w: number, alpha = 1, mirror = false): void {
  const img = v.image(key);
  if (!img) return;
  const h = (w * img.height) / img.width;
  v.g.save();
  v.g.globalAlpha = alpha;
  v.g.translate(x, y);
  if (mirror) v.g.scale(-1, 1);
  v.g.drawImage(img, -w / 2, -h, w, h);
  v.g.restore();
}

const COLS = 40;
const ROWS = 26;
/** Zellen des Teichs, von der ersten Linse am Ufer nach außen */
const CELLS = (() => {
  const rnd = seededRandom(21);
  const list: { x: number; y: number; d: number; s: number }[] = [];
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++) {
      const x = (i + 0.5) / COLS;
      const y = (j + 0.5) / ROWS;
      const wave = 0.07 * Math.sin(x * 19 + y * 7) + 0.06 * Math.cos(y * 23 - x * 5);
      list.push({ x, y, d: Math.hypot((x - 0.22) * 1.4, y - 0.68) + wave + rnd() * 0.07, s: 0.72 + rnd() * 0.25 });
    }
  return list.sort((a, b) => a.d - b.d);
})();
/** Teich von oben; share bedeckter Anteil */
export function drawPond(v: PanelView, r: Rect, share: number): void {
  const g = v.g;
  clipBox(v, r, () => {
    paint(v, r, v.th.dark ? '#3c5a34' : '#a9cc86', v.th.dark ? '#2f4a2b' : '#8ab76a');
    const rnd = seededRandom(6);
    for (let i = 0; i < 160; i++) {
      const x = r.x + rnd() * r.w;
      const y = r.y + rnd() * r.h;
      g.strokeStyle = withAlpha(i % 2 ? '#5f8f3f' : '#d3e6a6', 0.5);
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd() - 0.5) * 4, y - 5 - rnd() * 5);
      g.stroke();
    }
  });
  const q: Rect = { x: r.x + 14, y: r.y + 14, w: r.w - 28, h: r.h - 28 };
  const round = Math.min(q.w, q.h) * 0.3;
  for (let i = 0; i < 64; i++) {
    const rnd = seededRandom(i + 40);
    const a = (i / 64) * TAU;
    // Steine am Ufer, auf einer abgerundeten Linie
    const c = Math.cos(a);
    const s = Math.sin(a);
    const k = (Math.abs(c) ** 4 + Math.abs(s) ** 4) ** -0.25;
    g.beginPath();
    g.ellipse(q.x + q.w / 2 + (c * k * q.w) / 2, q.y + q.h / 2 + (s * k * q.h) / 2, 6 + rnd() * 5, 5 + rnd() * 3, rnd() * 3, 0, TAU);
    g.fillStyle = ['#a7a59c', '#8f8d84', '#bdb9ac'][i % 3]!;
    g.fill();
  }
  clipBox(
    v,
    q,
    () => {
      paint(v, q, '#4f9dbf', '#2f6f92');
      const t = v.still ? 0 : v.time;
      for (let i = 0; i < 9; i++) {
        g.strokeStyle = withAlpha('#ffffff', 0.25);
        g.lineWidth = 1.5;
        g.beginPath();
        const x = q.x + ((i * 0.37 + 0.1) % 1) * q.w + Math.sin(t * 0.6 + i) * 6;
        const y = q.y + ((i * 0.23 + 0.12) % 1) * q.h;
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 14, y - 4, x + 28, y);
        g.stroke();
      }
      const n = Math.round(share * CELLS.length);
      if (n < 1) return;
      const cell = Math.max(q.w / COLS, q.h / ROWS);
      g.save();
      if (share < 1) {
        g.beginPath();
        for (const c of CELLS.slice(0, n)) {
          const x = q.x + c.x * q.w;
          const y = q.y + c.y * q.h;
          g.moveTo(x + cell, y);
          g.arc(x, y, cell * c.s, 0, TAU);
        }
        g.clip();
      }
      const img = v.image('wasserlinsen');
      const w = Math.min(300, q.w * 0.62);
      g.fillStyle = '#86b93c';
      g.fillRect(q.x, q.y, q.w, q.h);
      if (img) {
        const h = (w * img.height) / img.width;
        for (let y = 0; y * h < q.h; y++)
          for (let x = 0; x * w < q.w; x++) {
            // jede zweite Kachel gespiegelt, damit keine Naht auffällt
            g.save();
            g.translate(q.x + (x + (x % 2)) * w, q.y + (y + (y % 2)) * h);
            g.scale(x % 2 ? -1 : 1, y % 2 ? -1 : 1);
            g.drawImage(img, 0, 0, w + 0.6, h + 0.6);
            g.restore();
          }
      }
      g.restore();
    },
    round,
  );
}

/** Wiese mit n Tieren; lost davon verblasst; weather zeichnet den Anlass darüber */
export function drawMeadow(v: PanelView, r: Rect, n: number, lost: number, size: number, seed: number, over?: 'kaelte' | 'flut'): void {
  const g = v.g;
  clipBox(v, r, () => {
    const cold = over === 'kaelte';
    paint(v, { ...r, h: r.h * 0.2 }, v.th.dark ? '#25425c' : '#bfe0f5', v.th.dark ? '#3d6070' : '#e3f2f6');
    paint(v, { ...r, y: r.y + r.h * 0.18, h: r.h * 0.83 }, cold ? '#e9f1f5' : v.th.dark ? '#4b7042' : '#a8d07f', cold ? '#cddde6' : v.th.dark ? '#365a31' : '#7cb055');
    const rnd = seededRandom(seed);
    for (let i = 0; i < (r.w * r.h) / 420; i++) {
      const x = r.x + rnd() * r.w;
      const y = r.y + r.h * (0.22 + rnd() * 0.78);
      g.strokeStyle = withAlpha(i % 3 ? '#4f8236' : '#d8e9a4', cold ? 0.25 : 0.5);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rnd() - 0.5) * 4, y - 4 - rnd() * 4);
      g.stroke();
    }
    if (over === 'flut') {
      // Pfützen und überschwemmte Mulden
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.ellipse(r.x + ((i * 0.37 + 0.12) % 1) * r.w, r.y + r.h * (0.34 + ((i * 0.29) % 0.64)), r.w * (0.1 + (i % 3) * 0.05), r.h * 0.07, 0, 0, TAU);
        g.fillStyle = withAlpha('#4b9cc4', 0.75);
        g.fill();
        g.strokeStyle = withAlpha('#ffffff', 0.55);
        g.lineWidth = 1.5;
        g.stroke();
      }
    }
    // Plätze: gestörtes Raster, hinten zuerst
    const ratio = r.w / (r.h * 0.76);
    const cols = Math.max(1, Math.round(Math.sqrt(Math.max(n, 1) * ratio)));
    const rows = Math.ceil(Math.max(n, 1) / cols);
    const spots = Array.from({ length: cols * rows }, (_, i) => ({ x: (i % cols) + 0.5 + (rnd() - 0.5) * 0.5, y: Math.floor(i / cols) + 0.85 + (rnd() - 0.5) * 0.25, k: rnd() }));
    const use = [...spots].sort((a, b) => a.k - b.k).slice(0, n);
    const gone = new Set(use.slice(0, lost));
    const s = Math.min(size, (r.w / cols) * 1.1, ((r.h * 0.76) / rows) * 1.25);
    for (const p of use.sort((a, b) => a.y - b.y)) stand(v, 'kaninchen', r.x + s * 0.3 + (p.x / cols) * (r.w - s * 0.6), r.y + r.h * 0.22 + (p.y / rows) * r.h * 0.76, s, gone.has(p) ? 0.18 : 1, p.k > 0.5);
    if (over === 'flut') {
      const t = v.still ? 0 : v.time;
      g.strokeStyle = withAlpha('#3c7fa8', 0.55);
      g.lineWidth = 1.5;
      g.beginPath();
      for (let i = 0; i < 80; i++) {
        const x = r.x + ((i * 0.618) % 1) * r.w;
        const y = r.y + ((i * 0.377 + t * 0.9) % 1) * r.h;
        g.moveTo(x, y);
        g.lineTo(x - 3, y + 11);
      }
      g.stroke();
    }
    if (cold) {
      const t = v.still ? 0 : v.time;
      for (let i = 0; i < 46; i++) disc(g, r.x + ((i * 0.618 + Math.sin(t * 0.5 + i) * 0.01) % 1) * r.w, r.y + ((i * 0.377 + t * 0.07) % 1) * r.h, 1.8, v.th.dark ? '#ffffff' : '#8fb3c8');
    }
  });
}

/** Kutter mit Netz und n Fischen */
export function drawSea(v: PanelView, r: Rect, n: number, net: number): void {
  const g = v.g;
  const t = v.still ? 0.4 : v.time;
  const top = r.y + r.h * 0.3;
  clipBox(v, r, () => {
    paint(v, { ...r, h: r.h * 0.32 }, v.th.dark ? '#24435f' : '#bfe1f6', v.th.dark ? '#3b5c6c' : '#eaf5fa');
    paint(v, { ...r, y: top, h: r.h * 0.72 }, '#3e93bd', '#123c5c');
    const s = Math.min(92, r.w * 0.17, r.h * 0.2);
    const ratio = r.w / (r.h * 0.6);
    const cols = Math.max(2, Math.ceil(Math.sqrt(20 * ratio)));
    const rows = Math.ceil(20 / cols);
    const rnd = seededRandom(17);
    const spots = Array.from({ length: cols * rows }, (_, i) => ({ x: (i % cols) + 0.5 + (rnd() - 0.5) * 0.4, y: Math.floor(i / cols) + 0.6 + (rnd() - 0.5) * 0.35, k: rnd(), p: rnd() * 6 }));
    for (const p of [...spots].sort((a, b) => a.k - b.k).slice(0, n)) stand(v, 'kabeljau', r.x + (p.x / cols) * r.w + Math.sin(t * 0.5 + p.p) * 9, top + r.h * 0.1 + (p.y / rows) * r.h * 0.58 + s * 0.2, s, 1, p.k > 0.5);
    // Netz
    const bx = r.x + r.w * 0.36;
    const nx = bx - r.w * 0.16;
    const nr = 12 + net * Math.min(r.w, r.h) * 0.13;
    if (net > 0) {
      const ny = top + r.h * 0.2;
      g.strokeStyle = withAlpha('#f4ead2', 0.9);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(bx - 34, top - 6);
      g.lineTo(nx + nr * 0.4, ny - nr * 0.6);
      g.moveTo(bx - 34, top - 6);
      g.lineTo(nx + nr * 0.9, ny + nr * 0.5);
      g.stroke();
      g.save();
      g.beginPath();
      g.ellipse(nx, ny, nr * 1.25, nr * 0.85, -0.25, 0, TAU);
      g.fillStyle = withAlpha('#f4ead2', 0.16);
      g.fill();
      g.stroke();
      g.clip();
      g.lineWidth = 0.9;
      g.beginPath();
      for (let k = -8; k <= 8; k++) {
        g.moveTo(nx + k * 9 - 60, ny - 60);
        g.lineTo(nx + k * 9 + 60, ny + 60);
        g.moveTo(nx + k * 9 + 60, ny - 60);
        g.lineTo(nx + k * 9 - 60, ny + 60);
      }
      g.stroke();
      g.restore();
    }
    // Kutter
    const k = Math.min(1, (r.h * 0.3) / 58);
    g.save();
    g.translate(bx, top);
    g.scale(k, k);
    g.translate(-bx, -top);
    const y = top + 2 + Math.sin(t * 1.4) * 1.6;
    g.fillStyle = '#2f5f9e';
    g.beginPath();
    g.moveTo(bx - 42, y - 15);
    g.lineTo(bx + 50, y - 20);
    g.quadraticCurveTo(bx + 42, y + 10, bx + 30, y + 10);
    g.lineTo(bx - 34, y + 10);
    g.closePath();
    g.fill();
    g.fillStyle = '#c94a3b';
    g.fillRect(bx - 35, y + 5, 68, 5);
    g.fillStyle = '#f5f1e6';
    g.fillRect(bx + 2, y - 38, 24, 21);
    g.fillStyle = '#6fb0d2';
    g.fillRect(bx + 6, y - 33, 7, 8);
    g.fillRect(bx + 16, y - 33, 7, 8);
    g.strokeStyle = '#6b5238';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(bx - 14, y - 16);
    g.lineTo(bx - 14, y - 50);
    g.lineTo(bx - 34, y - 26);
    g.stroke();
    g.restore();
    g.strokeStyle = withAlpha('#ffffff', 0.85);
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x <= r.w; x += 5) g.lineTo(r.x + x, top + 4 + Math.sin(x * 0.06 - t * 2) * 2);
    g.stroke();
  });
}

/** Insel mit n Rentieren und Flechten */
export function drawIsland(v: PanelView, r: Rect, n: number, food: number): void {
  const g = v.g;
  const t = v.still ? 0 : v.time;
  clipBox(v, r, () => {
    paint(v, { ...r, h: r.h * 0.34 }, v.th.dark ? '#2a3f55' : '#cfdfea', v.th.dark ? '#4a6273' : '#eef3f5');
    paint(v, { ...r, y: r.y + r.h * 0.3, h: r.h * 0.72 }, '#5b93ad', '#2d607c');
    const P = (x: number, y: number): [number, number] => [r.x + x * r.w, r.y + y * r.h];
    g.beginPath();
    g.moveTo(...P(0.03, 0.66));
    g.bezierCurveTo(...P(0.12, 0.4), ...P(0.26, 0.28), ...P(0.44, 0.27));
    g.bezierCurveTo(...P(0.66, 0.24), ...P(0.9, 0.36), ...P(0.97, 0.6));
    g.bezierCurveTo(...P(0.98, 0.86), ...P(0.74, 0.97), ...P(0.5, 0.95));
    g.bezierCurveTo(...P(0.22, 0.96), ...P(0.0, 0.86), ...P(0.03, 0.66));
    g.closePath();
    g.strokeStyle = withAlpha('#ffffff', 0.7);
    g.lineWidth = 5;
    g.stroke();
    g.fillStyle = v.th.dark ? '#77725a' : '#aaa27c';
    g.fill();
    g.save();
    g.clip();
    // Flechten: helle Polster, weniger, wenn sie abgeweidet sind
    const rnd = seededRandom(33);
    for (let i = 0; i < 420; i++) {
      const x = rnd();
      const y = 0.28 + rnd() * 0.7;
      const s = 2.5 + rnd() * 4.5;
      const on = rnd() < food;
      g.beginPath();
      g.ellipse(r.x + x * r.w, r.y + y * r.h, s * 1.4, s * 0.8, 0, 0, TAU);
      g.fillStyle = on ? (i % 3 ? '#dfe3b4' : '#c5cf8f') : withAlpha('#6e6547', 0.35);
      g.fill();
    }
    g.restore();
    const cols = Math.max(3, Math.round(Math.sqrt((24 * r.w * 0.78) / (r.h * 0.5))));
    const rows = Math.ceil(24 / cols);
    const spots = Array.from({ length: cols * rows }, (_, i) => ({ x: (i % cols) + 0.5 + (rnd() - 0.5) * 0.45, y: Math.floor(i / cols) + 0.5 + (rnd() - 0.5) * 0.35, k: rnd() }));
    const s = Math.min(84, (r.w / cols) * 0.95, r.h * 0.24);
    for (const p of [...spots].sort((a, b) => a.k - b.k).slice(0, n).sort((a, b) => a.y - b.y)) stand(v, 'rentier', r.x + r.w * (0.11 + (p.x / cols) * 0.78), r.y + r.h * (0.42 + (p.y / rows) * 0.5), s, 1, p.k > 0.5);
    g.strokeStyle = withAlpha('#ffffff', 0.4);
    g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const x = r.x + (i % 2 ? 0.02 : 0.86) * r.w + Math.sin(t * 0.7 + i) * 5;
      const y = r.y + (0.36 + i * 0.11) * r.h;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 9, y - 4, x + 18, y);
      g.stroke();
    }
  });
}
