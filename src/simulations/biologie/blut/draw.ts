/** Bausteine: Röhrchen, Zellen, Antikörper, Gefäß. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { type PanelView } from '../../../sim-core/bio';
import { type BloodCell } from './model';

export const TAU = Math.PI * 2;
export type Ctx = CanvasRenderingContext2D;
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

/** Lage der Schichten im Foto des Röhrchens, als Anteil der Bildhöhe */
const TUBE = { x0: 0.408, x1: 0.612, top: 0.316, buffy: 0.578, red: 0.616, bottom: 0.955 } as const;
/** Röhrchen aus dem Foto; die Schichten werden passend gestreckt. Rückgabe: Grenzen für die Beschriftung */
export function tube(v: PanelView, r: Rect, part: { plasma: number; buffy: number; red: number }, sep: number): { x: number; w: number; y0: number; y1: number; y2: number; y3: number } {
  const g = v.g;
  const img = v.image('blut-zentrifugiert');
  const k = Math.min(r.h / (0.97 * 512), (r.w / 384) * 3);
  const [w, h] = [384 * k, 512 * k];
  const [x, y] = [r.x + (r.w - w) / 2, r.y + (r.h - h) / 2];
  const y0 = y + TUBE.top * h;
  const y3 = y + TUBE.bottom * h;
  const y1 = y0 + part.plasma * (y3 - y0);
  const y2 = y1 + (part.buffy > 0.003 ? Math.max(5, part.buffy * (y3 - y0) * 2.2) : 0);
  const [tx, tw] = [x + TUBE.x0 * w, (TUBE.x1 - TUBE.x0) * w];
  if (img) {
    const [iw, ih] = [img.width, img.height];
    g.drawImage(img, x, y, w, h);
    const sx = TUBE.x0 * iw;
    const sw = (TUBE.x1 - TUBE.x0) * iw;
    const bend = 0.86;
    // gerader Teil: rot, gelb, heller Saum; die Rundung unten bleibt vom Foto
    const end = y + bend * h;
    g.drawImage(img, sx, 0.64 * ih, sw, (bend - 0.64) * ih, tx, y2, tw, Math.max(1, end - y2));
    if (y1 - y0 > 1) g.drawImage(img, sx, 0.335 * ih, sw, 0.22 * ih, tx, y0, tw, y1 - y0);
    if (y2 - y1 > 0.8) {
      g.drawImage(img, sx, (TUBE.buffy + 0.01) * ih, sw, 0.02 * ih, tx, y1, tw, y2 - y1);
    }
    // vor dem Absetzen ist die rote Säule heller, weil noch Plasma dazwischen liegt
    if (sep < 1) {
      g.save();
      roundRect(g, tx + 2, y2 - tw, tw - 4, y3 - y2 + tw, tw / 2 - 2);
      g.clip();
      g.fillStyle = withAlpha('#c0302a', 0.42 * (1 - sep));
      g.fillRect(tx, y2, tw, y3 - y2);
      g.restore();
    }
  }
  return { x: tx, w: tw, y0, y1, y2, y3 };
}

/** Zelle im gefärbten Ausstrich; `k` Pixel je Radius */
export function smear(g: Ctx, c: BloodCell, x: number, y: number, k: number): void {
  const r = c.r * k;
  if (c.kind === 'rot') {
    const q = g.createRadialGradient(x, y, r * 0.1, x, y, r);
    q.addColorStop(0, '#faeef0');
    q.addColorStop(0.42, '#e6a2ac');
    q.addColorStop(0.85, '#d27f8f');
    q.addColorStop(1, '#bb6579');
    g.beginPath();
    g.ellipse(x, y, r, r * 0.93, c.turn, 0, TAU);
    g.fillStyle = q;
    g.fill();
    return;
  }
  if (c.kind === 'platte') {
    for (let i = 0; i < 3; i++) disc(g, x + Math.cos(c.turn + i * 2.1) * r * 0.4, y + Math.sin(c.turn + i * 2.1) * r * 0.4, r * 0.62, '#9a72bb');
    disc(g, x, y, r * 0.4, '#6d4596');
    return;
  }
  // weiße Zellen: 0 Neutrophil, 1 Lymphozyt, 2 Monozyt, 3 Eosinophil, 4 Basophil
  const body = ['#e3cfe3', '#a9c3ea', '#bcbcd6', '#efc2ae', '#d9c3e2'][c.type]!;
  disc(g, x, y, r, mixColor(body, '#8a6f9c', 0.25));
  disc(g, x, y, r * 0.95, body);
  const grain = ['#cba7cc', '', '', '#e0683a', '#4a2b78'][c.type]!;
  if (grain)
    for (let i = 0; i < (c.type === 0 ? 46 : 38); i++) {
      const a = i * 2.4;
      const d = Math.sqrt((i + 0.5) / 46) * r * 0.9;
      disc(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (c.type === 0 ? 0.035 : 0.085), grain);
    }
  const n = '#5b2f8e';
  g.save();
  g.translate(x, y);
  g.rotate(c.turn);
  if (c.type === 1) disc(g, 0, 0, r * 0.8, n);
  else if (c.type === 2) {
    g.beginPath();
    g.ellipse(-r * 0.05, 0, r * 0.62, r * 0.55, 0, 0, TAU);
    g.fillStyle = '#7650a5';
    g.fill();
    disc(g, r * 0.5, 0, r * 0.28, body);
  } else {
    const lobes = c.type === 0 ? 4 : 2;
    g.strokeStyle = n;
    g.lineWidth = r * 0.12;
    g.beginPath();
    for (let i = 0; i < lobes; i++) {
      const a = (i - (lobes - 1) / 2) * 1.15 - 1.57;
      const [px, py] = [Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42 + r * 0.12];
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
    g.stroke();
    for (let i = 0; i < lobes; i++) {
      const a = (i - (lobes - 1) / 2) * 1.15 - 1.57;
      disc(g, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42 + r * 0.12, r * (lobes === 4 ? 0.24 : 0.34), n);
    }
  }
  g.restore();
}

export const MARK = { A: '#2f6fd6', B: '#e08a17', D: '#2f9a63' } as const;
export type Mark = keyof typeof MARK;
/** Merkmal auf der Zelloberfläche: A Dreieck, B Kreis, D Quadrat; Spitze zeigt nach außen */
export function marker(g: Ctx, x: number, y: number, a: number, s: number, kind: Mark): void {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.strokeStyle = '#7d1a1a';
  g.lineWidth = s * 0.3;
  g.beginPath();
  g.moveTo(-s * 0.5, 0);
  g.lineTo(s * 0.4, 0);
  g.stroke();
  g.fillStyle = MARK[kind];
  g.beginPath();
  if (kind === 'A') {
    g.moveTo(s * 1.6, 0);
    g.lineTo(s * 0.3, s * 0.8);
    g.lineTo(s * 0.3, -s * 0.8);
  } else if (kind === 'B') g.arc(s * 1, 0, s * 0.72, 0, TAU);
  else g.rect(s * 0.3, -s * 0.66, s * 1.32, s * 1.32);
  g.closePath();
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}
/** Antikörper als Y, Öffnung nach +x */
export function antibody(g: Ctx, x: number, y: number, a: number, s: number, kind: Mark): void {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.lineCap = 'round';
  for (const [w, c] of [
    [s * 0.62, '#ffffff'],
    [s * 0.4, MARK[kind]],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-s * 1.2, 0);
    g.lineTo(0, 0);
    g.lineTo(s * 0.9, s * 0.85);
    g.moveTo(0, 0);
    g.lineTo(s * 0.9, -s * 0.85);
    g.stroke();
  }
  g.restore();
}
/** rotes Blutkörperchen mit Merkmalen am Rand; Foto oder gezeichnete Scheibe */
export function redCell(v: PanelView, x: number, y: number, r: number, marks: readonly Mark[], turn = 0): void {
  const g = v.g;
  const n = marks.length ? Math.max(6, marks.length * 3) : 0;
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * TAU;
    marker(g, x + Math.cos(a) * r * 0.97, y + Math.sin(a) * r * 0.8, Math.atan2(Math.sin(a) * 0.9, Math.cos(a)), Math.max(4.6, r * 0.2), marks[i % marks.length]!);
  }
  const img = v.image('erythrozyt-rund');
  if (img) g.drawImage(img, x - r * 1.04, y - r * 1.06, r * 2.08, r * 2.08);
  else {
    disc(g, x, y, r, '#c2312f');
    disc(g, x, y, r * 0.45, '#a02222');
  }
}
