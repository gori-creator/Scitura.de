/** Zeichnungen: Hund mit veränderbaren Beinen, Wiese, Huhn von oben, Ei, Flasche, Zelt, Hütte. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, type PanelView } from '../../../sim-core/bio';
import { hash, type Dog } from './model';

const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
export type Pt = readonly [number, number];
export function clip(v: PanelView, r: Rect, f: () => void, radius = 10): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, radius);
  v.g.clip();
  f();
  v.g.restore();
}
export function tag(v: PanelView, t: string, x: number, y: number, size = 13): void {
  const w = measure(v, t, size, 600) + 12;
  roundRect(v.g, x - w / 2, y - 10, w, 20, 6);
  v.g.fillStyle = withAlpha(v.th.bg, 0.86);
  v.g.fill();
  label(v, t, x, y + 0.5, { size, weight: 600, align: 'center' });
}
const COATS = ['hund-dunkel', 'hund', 'hund-hell'] as const;
/** Teile des Fotos (384 × 384): Rumpf bis 228, Beine bis 303, Pfoten bis 328 */
const CUT = { top: 50, belly: 228, paw: 303, end: 328, mid: 192 };
/** Hund aus dem Foto; nur der Abschnitt der Beine wird gestreckt oder gestaucht. `unit` = Höhe des Ausgangstiers */
export function drawDog(v: PanelView, d: Dog, x: number, ground: number, unit: number): void {
  const img = v.image(COATS[d.coat] ?? 'hund');
  const k = (unit / (CUT.end - CUT.top)) * d.size;
  const g = v.g;
  const legs = (CUT.paw - CUT.belly) * k * d.leg;
  const paws = (CUT.end - CUT.paw) * k;
  const body = (CUT.belly - CUT.top) * k;
  g.save();
  g.beginPath();
  g.ellipse(x - 4 * k, ground - 3 * k, 150 * k, 9 * k, 0, 0, TAU);
  g.fillStyle = 'rgba(20,40,10,0.25)';
  g.fill();
  if (!img) {
    label(v, '?', x, ground - unit / 2, { size: 20, weight: 700, align: 'center' });
    g.restore();
    return;
  }
  const q = img.width / 384;
  const part = (a: number, b: number, y: number, h: number): void => g.drawImage(img, 0, a * q, 384 * q, (b - a) * q, x - CUT.mid * k, y, 384 * k, h);
  part(CUT.paw, CUT.end, ground - paws, paws);
  part(CUT.belly, CUT.paw, ground - paws - legs, legs + 0.6);
  part(CUT.top, CUT.belly, ground - paws - legs - body, body + 0.6);
  g.restore();
}
/** Wiese mit Himmel; `line` = Höhe des Horizonts als Anteil */
export function meadow(v: PanelView, r: Rect, line: number): void {
  const g = v.g;
  const dark = v.th.dark;
  const y = r.y + r.h * line;
  const sky = g.createLinearGradient(0, r.y, 0, y);
  sky.addColorStop(0, dark ? '#1b2f4d' : '#a9d5f2');
  sky.addColorStop(1, dark ? '#3a5470' : '#e6f4fb');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, y - r.y + 1);
  const grass = g.createLinearGradient(0, y, 0, r.y + r.h);
  grass.addColorStop(0, dark ? '#3d5c35' : '#a5cb78');
  grass.addColorStop(1, dark ? '#243d21' : '#6fa44c');
  g.fillStyle = grass;
  g.fillRect(r.x, y, r.w, r.y + r.h - y);
  g.strokeStyle = dark ? 'rgba(150,200,110,0.25)' : 'rgba(50,100,30,0.3)';
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < 70; i++) {
    const x = r.x + r.w * ((i * 0.7549) % 1);
    const yy = y + 5 + (r.y + r.h - y - 6) * ((i * 0.5698) % 1);
    for (const d of [-2, 0, 2]) {
      g.moveTo(x + d * 0.6, yy);
      g.lineTo(x + d * 1.5, yy - 5);
    }
  }
  g.stroke();
}
/** Huhn von oben, Länge `l`, Blickrichtung `a` */
export function henTop(g: G, x: number, y: number, l: number, a: number, white = false): void {
  const c = white ? '#f4f1ea' : '#b8692f';
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const shade = g.createRadialGradient(-l * 0.05, -l * 0.08, l * 0.05, 0, 0, l * 0.5);
  shade.addColorStop(0, mixColor(c, '#ffffff', 0.25));
  shade.addColorStop(1, mixColor(c, '#3a1c08', white ? 0.22 : 0.35));
  // Schwanz
  g.fillStyle = mixColor(c, '#2a1206', white ? 0.25 : 0.5);
  g.beginPath();
  g.moveTo(-l * 0.22, -l * 0.12);
  g.lineTo(-l * 0.52, -l * 0.13);
  g.lineTo(-l * 0.56, 0);
  g.lineTo(-l * 0.52, l * 0.13);
  g.lineTo(-l * 0.22, l * 0.12);
  g.fill();
  g.beginPath();
  g.ellipse(-l * 0.03, 0, l * 0.34, l * 0.22, 0, 0, TAU);
  g.fillStyle = shade;
  g.fill();
  // Flügel
  g.strokeStyle = 'rgba(40,18,6,0.45)';
  g.lineWidth = Math.max(0.7, l * 0.015);
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.ellipse(-l * 0.08, s * l * (0.09 + i * 0.035), l * (0.24 - i * 0.03), l * 0.07, 0, s > 0 ? 0.2 : Math.PI + 0.3, s > 0 ? Math.PI - 0.3 : TAU - 0.2);
      g.stroke();
    }
  // Kopf, Kamm, Schnabel
  g.fillStyle = '#e0a02c';
  g.beginPath();
  g.moveTo(l * 0.44, -l * 0.035);
  g.lineTo(l * 0.53, 0);
  g.lineTo(l * 0.44, l * 0.035);
  g.fill();
  g.beginPath();
  g.ellipse(l * 0.35, 0, l * 0.12, l * 0.095, 0, 0, TAU);
  g.fillStyle = mixColor(c, '#ffffff', 0.12);
  g.fill();
  g.fillStyle = '#c8322b';
  g.beginPath();
  g.ellipse(l * 0.36, 0, l * 0.1, l * 0.028, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#1d1208';
  for (const s of [-1, 1]) {
    g.beginPath();
    g.arc(l * 0.4, s * l * 0.065, Math.max(0.8, l * 0.014), 0, TAU);
    g.fill();
  }
  g.restore();
}
/** Ei aufrecht, Höhe `h` */
export function egg(g: G, x: number, y: number, h: number, c = '#d9a06d'): void {
  const w = h * 0.38;
  g.beginPath();
  g.moveTo(x, y - h / 2);
  g.bezierCurveTo(x + w * 0.85, y - h / 2, x + w * 1.05, y + h * 0.02, x + w, y + h * 0.14);
  g.bezierCurveTo(x + w * 0.9, y + h * 0.62, x - w * 0.9, y + h * 0.62, x - w, y + h * 0.14);
  g.bezierCurveTo(x - w * 1.05, y + h * 0.02, x - w * 0.85, y - h / 2, x, y - h / 2);
  const s = g.createRadialGradient(x - w * 0.35, y - h * 0.16, h * 0.04, x, y, h * 0.62);
  s.addColorStop(0, mixColor(c, '#ffffff', 0.55));
  s.addColorStop(1, mixColor(c, '#5a3014', 0.28));
  g.fillStyle = s;
  g.fill();
}
/** Milchflasche (1 Liter), Füllung 0 bis 1 */
export function bottle(g: G, x: number, ground: number, h: number, fill: number): void {
  const w = h * 0.36;
  const y = ground - h;
  const path = (): void => {
    g.beginPath();
    g.moveTo(x - w * 0.24, y + h * 0.06);
    g.lineTo(x - w * 0.24, y + h * 0.2);
    g.bezierCurveTo(x - w * 0.24, y + h * 0.3, x - w / 2, y + h * 0.3, x - w / 2, y + h * 0.42);
    g.lineTo(x - w / 2, ground - 3);
    g.quadraticCurveTo(x - w / 2, ground, x - w / 2 + 3, ground);
    g.lineTo(x + w / 2 - 3, ground);
    g.quadraticCurveTo(x + w / 2, ground, x + w / 2, ground - 3);
    g.lineTo(x + w / 2, y + h * 0.42);
    g.bezierCurveTo(x + w / 2, y + h * 0.3, x + w * 0.24, y + h * 0.3, x + w * 0.24, y + h * 0.2);
    g.lineTo(x + w * 0.24, y + h * 0.06);
    g.closePath();
  };
  g.save();
  path();
  g.fillStyle = 'rgba(190,215,235,0.45)';
  g.fill();
  g.save();
  path();
  g.clip();
  const mh = h * 0.84 * fill;
  const m = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  m.addColorStop(0, '#e6e3da');
  m.addColorStop(0.35, '#ffffff');
  m.addColorStop(1, '#dcd8cc');
  g.fillStyle = m;
  g.fillRect(x - w, ground - mh, w * 2, mh);
  g.restore();
  path();
  g.strokeStyle = 'rgba(70,95,120,0.7)';
  g.lineWidth = 1.2;
  g.stroke();
  roundRect(g, x - w * 0.29, y, w * 0.58, h * 0.07, 2);
  g.fillStyle = '#c9a227';
  g.fill();
  g.restore();
}
export function tent(g: G, x: number, ground: number, h: number): void {
  g.fillStyle = '#9a7350';
  g.beginPath();
  g.moveTo(x - h * 0.5, ground);
  g.lineTo(x - h * 0.03, ground - h * 0.92);
  g.lineTo(x + h * 0.03, ground - h * 0.92);
  g.lineTo(x + h * 0.5, ground);
  g.fill();
  g.fillStyle = '#7d5a3c';
  g.beginPath();
  g.moveTo(x + h * 0.03, ground - h * 0.92);
  g.lineTo(x + h * 0.5, ground);
  g.lineTo(x + h * 0.14, ground);
  g.fill();
  g.fillStyle = '#33231a';
  g.beginPath();
  g.moveTo(x - h * 0.12, ground);
  g.lineTo(x - h * 0.01, ground - h * 0.48);
  g.lineTo(x + h * 0.11, ground);
  g.fill();
  g.strokeStyle = '#5b402a';
  g.lineWidth = Math.max(1.5, h * 0.025);
  g.lineCap = 'round';
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(x, ground - h * 0.88);
    g.lineTo(x + d * h * 0.09, ground - h * 1.06);
    g.stroke();
  }
}
export function hut(g: G, x: number, ground: number, h: number): void {
  const w = h * 1.35;
  g.fillStyle = '#c49a6c';
  g.fillRect(x - w * 0.42, ground - h * 0.48, w * 0.84, h * 0.48);
  g.strokeStyle = 'rgba(90,60,30,0.5)';
  g.lineWidth = 1.4;
  g.beginPath();
  for (let i = 1; i < 9; i++) {
    const xx = x - w * 0.42 + (i * w * 0.84) / 9;
    g.moveTo(xx, ground - h * 0.48);
    g.lineTo(xx, ground);
  }
  g.stroke();
  g.fillStyle = '#3c2818';
  roundRect(g, x - w * 0.09, ground - h * 0.35, w * 0.18, h * 0.35, 3);
  g.fill();
  const roof = g.createLinearGradient(0, ground - h, 0, ground - h * 0.4);
  roof.addColorStop(0, '#d8b863');
  roof.addColorStop(1, '#a9873d');
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - w * 0.55, ground - h * 0.42);
  g.lineTo(x - w * 0.3, ground - h);
  g.lineTo(x + w * 0.3, ground - h);
  g.lineTo(x + w * 0.55, ground - h * 0.42);
  g.fill();
  g.strokeStyle = 'rgba(110,80,25,0.5)';
  g.beginPath();
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    g.moveTo(x - w * 0.3 + w * 0.6 * t, ground - h);
    g.lineTo(x - w * 0.55 + w * 1.1 * t, ground - h * 0.42 - 2 + 4 * hash(`r${i}`));
  }
  g.stroke();
}
