/** Fotos der Funde mit gezeichneter Ersatzgrafik, dazu gezeichnete Leitfossilien. */
import { roundRect, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';

export type Pic = 'ammonit' | 'trilobit' | 'farnabdruck' | 'fischfossil' | 'bernstein-insekt' | 'saurierspur' | 'gesteinsschichten' | 'archaeopteryx' | 'quastenflosser';
export const PICS: readonly Pic[] = ['ammonit', 'trilobit', 'farnabdruck', 'fischfossil', 'bernstein-insekt', 'saurierspur', 'gesteinsschichten', 'archaeopteryx', 'quastenflosser'];
type G = CanvasRenderingContext2D;

function stone(g: G, w: number, h: number, light: string, dark: string): void {
  const pts: [number, number][] = [[-0.5, -0.32], [-0.28, -0.48], [0.12, -0.43], [0.4, -0.5], [0.5, -0.12], [0.44, 0.38], [0.14, 0.5], [-0.3, 0.44], [-0.49, 0.2]];
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)));
  g.closePath();
  const gr = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  gr.addColorStop(0, light);
  gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.fill();
}

const line = (g: G, color: string, width: number, ...p: number[]): void => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(p[0]!, p[1]!);
  if (p.length === 6) g.quadraticCurveTo(p[2]!, p[3]!, p[4]!, p[5]!);
  else g.lineTo(p[2]!, p[3]!);
  g.stroke();
};
const ellipse = (g: G, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, rot = 0): void => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2);
  g.fill();
};

/** Zeichnungen um den Nullpunkt in einem Quadrat der Seite 100 */
const DRAWN: Record<Pic, (g: G) => void> = {
  ammonit(g) {
    for (let i = 0; i < 70; i++) {
      // Windungen von außen nach innen
      const a = i * 0.26;
      const r = 36 * Math.exp(-a / 8.5);
      ellipse(g, Math.cos(a) * (r - 1) * 0.95, Math.sin(a) * (r - 1) * 0.95, r * 0.34, r * 0.22, i % 2 ? '#8d7a5c' : '#a8936f', a);
    }
  },
  trilobit(g) {
    ellipse(g, 0, 4, 31, 43, '#5b4d38');
    ellipse(g, 0, -24, 33, 20, '#6d5c42');
    for (let i = 0; i < 9; i++) line(g, '#a8936f', 3, -28 + i * 1.6, -6 + i * 6, 0, -12 + i * 6, 28 - i * 1.6, -6 + i * 6);
    ellipse(g, 0, 8, 11, 36, '#86714f');
    for (const s of [-1, 1]) ellipse(g, s * 17, -25, 6, 8, '#c2ad86', s * 0.5);
  },
  farnabdruck(g) {
    stone(g, 98, 98, '#6b7078', '#3c4047');
    line(g, '#15181c', 2.6, -26, 40, 4, 0, 30, -40);
    for (let i = 0; i < 10; i++) {
      const t = i / 10;
      const x = -24 + 52 * t;
      const y = 36 - 72 * t;
      for (const s of [-1, 1]) ellipse(g, x + s * (13 - 8 * t), y + s * (9 - 6 * t), 13 - 8 * t, 3.4 - t * 1.6, '#181b20', 0.6 * s + (s < 0 ? -0.4 : 0.1));
    }
  },
  fischfossil(g) {
    stone(g, 100, 70, '#e8dcc0', '#bfae88');
    ellipse(g, -28, 0, 14, 12, '#8a6c45');
    ellipse(g, -31, -3, 3, 3, '#e8dcc0');
    line(g, '#8a6c45', 2.6, -16, 0, 34, 0);
    for (let i = 0; i < 10; i++) for (const s of [-1, 1]) line(g, '#8a6c45', 1.3, -14 + i * 5, 0, -9 + i * 5, s * (6 + 7 * Math.sin((i + 1) / 3.6)), -7 + i * 5, s * (9 + 8 * Math.sin((i + 1) / 3.6)));
    for (const s of [-1, 0, 1]) line(g, '#8a6c45', 1.8, 33, 0, 46, s * 16);
  },
  'bernstein-insekt'(g) {
    const gr = g.createRadialGradient(-12, -14, 4, 0, 0, 55);
    gr.addColorStop(0, '#ffe07a');
    gr.addColorStop(0.6, '#eda61d');
    gr.addColorStop(1, '#a5560a');
    ellipse(g, 0, 2, 45, 42, gr, -0.2);
    for (let i = 0; i < 6; i++) line(g, '#4a2c0b', 1.6, -12 + i * 4, 4, -22 + i * 9, 18, -20 + i * 8, 28);
    ellipse(g, 2, 2, 17, 5, '#4a2c0b', 0.25);
    ellipse(g, -15, -3, 6, 6, '#4a2c0b');
    ellipse(g, 12, -11, 19, 6, 'rgba(255,255,255,0.55)', -0.3);
    ellipse(g, -22, -24, 9, 5, 'rgba(255,255,255,0.65)', -0.7);
  },
  saurierspur(g) {
    stone(g, 100, 88, '#a7a9ac', '#717479');
    g.fillStyle = '#4e5156';
    g.beginPath();
    g.moveTo(0, -38);
    g.quadraticCurveTo(8, -10, 8, 2);
    g.quadraticCurveTo(22, -10, 36, -14);
    g.quadraticCurveTo(24, 10, 8, 26);
    g.quadraticCurveTo(0, 36, -8, 26);
    g.quadraticCurveTo(-24, 10, -36, -14);
    g.quadraticCurveTo(-22, -10, -8, 2);
    g.quadraticCurveTo(-8, -10, 0, -38);
    g.fill();
  },
  gesteinsschichten(g) {
    const c = ['#c9a77a', '#a9644a', '#d8cbb0', '#77706a', '#c4934f', '#b9aa8c'];
    c.forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(-50, -38 + i * 13);
      g.quadraticCurveTo(0, -43 + i * 13, 50, -37 + i * 13);
      g.lineTo(50, -24 + i * 13);
      g.lineTo(-50, -24 + i * 13);
      g.fill();
    });
    ellipse(g, -22, -40, 14, 7, '#4f7a3c');
    ellipse(g, 24, -41, 18, 8, '#5d8a45');
  },
  archaeopteryx(g) {
    stone(g, 100, 92, '#e8dcc0', '#bfae88');
    for (let i = 0; i < 8; i++) {
      line(g, '#a58a60', 3.4, -4, -12, 8 + i * 4, -40 + i * 3, 20 + i * 3, -38 + i * 6);
      line(g, '#a58a60', 3, -8, -6, -30 + i, -4 + i * 3, -40 + i * 4, 6 + i * 4);
      line(g, '#a58a60', 2.4, 8 + i * 4, 10 + i * 3.4, 20 + i * 3.6, 6 + i * 3.4);
    }
    line(g, '#6f5232', 3.4, -30, -28, -14, -30, -8, -12);
    line(g, '#6f5232', 5, -8, -12, -2, 0, 6, 6);
    line(g, '#6f5232', 2.6, 6, 6, 24, 24, 40, 34);
    ellipse(g, -33, -29, 10, 5, '#6f5232', 0.25);
    line(g, '#6f5232', 2.8, 4, 8, -10, 20, -4, 34);
    line(g, '#6f5232', 2.4, -4, 34, -14, 40);
  },
  quastenflosser(g) {
    // nur die Umrissform: Einzelheiten der Flossen sind hier nicht Thema
    ellipse(g, -2, 0, 38, 17, '#47607c');
    ellipse(g, 40, 0, 11, 15, '#3c536e');
    for (const [x, y, r] of [[-6, -18, -0.5], [20, -17, -0.5], [-10, 18, 0.6], [17, 17, 0.6]] as const) ellipse(g, x, y, 10, 6, '#5a7593', r);
    for (const [x, y] of [[-20, -3], [-4, 6], [12, -5], [26, 4]] as const) ellipse(g, x, y, 3, 2.4, '#dbe4ee');
    ellipse(g, -27, -4, 3, 3, '#14202e');
  },
};

/** Foto eines Fundes, mittig eingepasst; ohne Bild die gezeichnete Fassung */
export function pic(v: PanelView, key: Pic, r: Rect): void {
  const g = v.g;
  const img = v.image(key);
  g.save();
  if (img) {
    const k = Math.min(r.w / img.width, r.h / img.height);
    const w = img.width * k;
    const h = img.height * k;
    const x = r.x + (r.w - w) / 2;
    const y = r.y + (r.h - h) / 2;
    if (key === 'gesteinsschichten' || key === 'saurierspur') {
      roundRect(g, x, y, w, h, 8);
      g.clip();
    }
    g.drawImage(img, x, y, w, h);
  } else {
    const k = Math.min(r.w, r.h) / 100;
    g.translate(r.x + r.w / 2, r.y + r.h / 2);
    g.scale(k, k);
    DRAWN[key](g);
  }
  g.restore();
}

/** Leitfossil als Zeichen im Bohrkern (Mitte x/y, Höhe s) */
export function indexIcon(v: PanelView, key: 'trilobit' | 'graptolith' | 'ammonit' | 'belemnit' | 'nummulit' | 'mammut', x: number, y: number, s: number): void {
  if (key === 'trilobit' || key === 'ammonit') {
    pic(v, key, { x: x - s * 0.7, y: y - s / 2, w: s * 1.4, h: s });
    return;
  }
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.scale(s / 40, s / 40);
  if (key === 'graptolith') {
    // gezähnter Stab
    g.fillStyle = '#23272d';
    g.beginPath();
    g.moveTo(-27, 11);
    for (let i = 0; i < 8; i++) g.lineTo(-22 + i * 7, -2 - i * 1.6), g.lineTo(-21 + i * 7, 5 - i * 1.6);
    g.lineTo(29, -9);
    g.lineTo(-25, 16);
    g.closePath();
    // im Dunkelmodus ein heller Rand, damit der Stab auf der Karte sichtbar bleibt
    if (v.th.dark) {
      g.strokeStyle = '#c3ccd9';
      g.lineWidth = 3;
      g.stroke();
    }
    g.fill();
  } else if (key === 'belemnit') {
    const gr = g.createLinearGradient(0, -9, 0, 9);
    gr.addColorStop(0, '#e2c58c');
    gr.addColorStop(1, '#6d4f28');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(-28, -9);
    g.quadraticCurveTo(8, -9, 30, 0);
    g.quadraticCurveTo(8, 9, -28, 9);
    g.closePath();
    g.fill();
    ellipse(g, -28, 0, 4, 9, '#5a4020');
  } else if (key === 'nummulit') {
    for (const [cx, cy, r] of [[-11, 3, 15], [15, -3, 12]] as const) {
      ellipse(g, cx, cy, r, r, '#efe2bd');
      g.strokeStyle = '#7d6a44';
      g.lineWidth = 1.6;
      g.beginPath();
      for (let a = 0; a < 16; a += 0.3) g.lineTo(cx + Math.cos(a) * (a / 16) * (r - 2), cy + Math.sin(a) * (a / 16) * (r - 2));
      g.stroke();
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
    }
  } else {
    // Mahlzahn: Krone mit Querleisten und Wurzeln
    g.fillStyle = '#b58f55';
    g.beginPath();
    g.moveTo(-22, 0);
    g.quadraticCurveTo(-20, 22, -12, 18);
    g.lineTo(-6, 6);
    g.lineTo(6, 20);
    g.quadraticCurveTo(20, 22, 22, 0);
    g.closePath();
    g.fill();
    roundRect(g, -25, -16, 50, 19, 7);
    g.fillStyle = '#eadcb8';
    g.fill();
    for (let i = 0; i < 6; i++) line(g, '#8a6c3e', 2.4, -19 + i * 7.6, -13, -19 + i * 7.6, -1);
  }
  g.restore();
}
