/** Bausteine: Boden, Pfeile, Stationen, Bakterien, Töpfe. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { label, type PanelView } from '../../../sim-core/bio';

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

/** Pfeil in einem Bogen; `bend` Auslenkung zur Seite */
export function arc(v: PanelView, x1: number, y1: number, x2: number, y2: number, bend: number, color: string, width: number, cut = 0): { x: number; y: number } {
  const g = v.g;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const cx = (x1 + x2) / 2 - ((y2 - y1) / len) * bend;
  const cy = (y1 + y2) / 2 + ((x2 - x1) / len) * bend;
  const at = (t: number) => ({ x: (1 - t) ** 2 * x1 + 2 * t * (1 - t) * cx + t * t * x2, y: (1 - t) ** 2 * y1 + 2 * t * (1 - t) * cy + t * t * y2 });
  const t0 = cut / len;
  const t1 = 1 - t0;
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  for (let k = 0; k <= 20; k++) {
    const q = at(t0 + ((t1 - t0) * k) / 20);
    if (k) g.lineTo(q.x, q.y);
    else g.moveTo(q.x, q.y);
  }
  g.stroke();
  const e = at(t1);
  const b = at(t1 - 0.06);
  const a = Math.atan2(e.y - b.y, e.x - b.x);
  const h = 5 + width * 1.9;
  g.beginPath();
  g.moveTo(e.x + Math.cos(a) * h * 0.7, e.y + Math.sin(a) * h * 0.7);
  g.lineTo(e.x + Math.cos(a + 2.5) * h, e.y + Math.sin(a + 2.5) * h);
  g.lineTo(e.x + Math.cos(a - 2.5) * h, e.y + Math.sin(a - 2.5) * h);
  g.closePath();
  g.fill();
  return at(0.5);
}

/** Stickstoffatom als Kugel */
export function atom(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  const c = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  c.addColorStop(0, '#9db8ff');
  c.addColorStop(0.55, '#3f63d8');
  c.addColorStop(1, '#22379a');
  disc(g, x, y, r, '#22379a');
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = c;
  g.fill();
  label(v, 'N', x, y + 0.5, { size: r * 1.15, weight: 750, align: 'center', color: '#ffffff' });
}

/** Stäbchenbakterium; ruhend blass */
export function rod(g: Ctx, x: number, y: number, s: number, turn: number, color: string, active: boolean): void {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.globalAlpha = active ? 1 : 0.35;
  roundRect(g, -s, -s * 0.42, 2 * s, s * 0.84, s * 0.42);
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = mixColor(color, '#1b1b1b', 0.4);
  g.lineWidth = 1.5;
  g.stroke();
  roundRect(g, -s * 0.7, -s * 0.24, s * 1.1, s * 0.2, s * 0.1);
  g.fillStyle = 'rgba(255,255,255,0.45)';
  g.fill();
  g.restore();
}

/** Blumentopf mit Erde, Oberkante der Erde bei y */
export function pot(v: PanelView, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  const c = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  c.addColorStop(0, '#b4562f');
  c.addColorStop(0.35, '#d9794b');
  c.addColorStop(1, '#9c4524');
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x - w * 0.44, y);
  g.lineTo(x + w * 0.44, y);
  g.lineTo(x + w * 0.33, y + h);
  g.lineTo(x - w * 0.33, y + h);
  g.closePath();
  g.fill();
  roundRect(g, x - w / 2, y - 2, w, h * 0.24, 3);
  g.fill();
  g.beginPath();
  g.ellipse(x, y, w * 0.45, Math.max(2, h * 0.07), 0, 0, TAU);
  g.fillStyle = '#4b3423';
  g.fill();
}
/** Grasbüschel; Farbe nach Versorgung */
export function tuft(g: Ctx, x: number, y: number, h: number, color: string, seed: number): void {
  const rnd = seededRandom(seed);
  g.lineCap = 'round';
  for (let i = 0; i < 15; i++) {
    const a = (rnd() - 0.5) * 1.1;
    const k = h * (0.65 + rnd() * 0.35);
    g.strokeStyle = mixColor(color, i % 2 ? '#1f5a24' : '#e6f0a0', 0.18);
    g.lineWidth = Math.max(1.6, h * 0.035);
    g.beginPath();
    g.moveTo(x + a * 7, y);
    g.quadraticCurveTo(x + a * h * 0.25, y - k * 0.6, x + a * h * 0.75, y - k);
    g.stroke();
  }
}
