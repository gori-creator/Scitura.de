/** Zeichnungen: Bohne mit Keimling, Glas, Kiesel, Virus, Lampe, junger Trieb. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, type PanelView } from '../../../sim-core/bio';

const TAU = Math.PI * 2;
type G = CanvasRenderingContext2D;
export const noise = (i: number): number => (((Math.sin(i * 127.1) * 43758.5453) % 1) + 1) % 1;

export function clip(v: PanelView, r: Rect, f: () => void, radius = 10): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, radius);
  v.g.clip();
  f();
  v.g.restore();
}
export function tag(v: PanelView, t: string, x: number, y: number, size = 13, color?: string): void {
  const w = measure(v, t, size, 600) + 12;
  roundRect(v.g, x - w / 2, y - 10, w, 20, 6);
  v.g.fillStyle = withAlpha(v.th.bg, 0.88);
  v.g.fill();
  label(v, t, x, y + 0.5, { size, weight: 600, align: 'center', color });
}
/** Raum mit Tischplatte; `line` = Höhe der Tischkante als Anteil */
export function desk(v: PanelView, r: Rect, line: number): void {
  const g = v.g;
  const d = v.th.dark;
  const y = r.y + r.h * line;
  const wall = g.createLinearGradient(0, r.y, 0, y);
  wall.addColorStop(0, d ? '#1a2636' : '#dfeaf0');
  wall.addColorStop(1, d ? '#26364a' : '#f3f7f6');
  g.fillStyle = wall;
  g.fillRect(r.x, r.y, r.w, r.h);
  const wood = g.createLinearGradient(0, y, 0, r.y + r.h);
  wood.addColorStop(0, d ? '#6b4b30' : '#cfa373');
  wood.addColorStop(1, d ? '#4a321f' : '#a9794a');
  g.fillStyle = wood;
  g.fillRect(r.x, y, r.w, r.y + r.h - y);
  g.strokeStyle = d ? 'rgba(0,0,0,0.25)' : 'rgba(90,55,25,0.22)';
  g.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const yy = y + ((r.y + r.h - y) * i) / 5;
    g.beginPath();
    for (let x = r.x; x <= r.x + r.w + 12; x += 12) g.lineTo(x, yy + 1.6 * Math.sin(x * 0.02 + i * 2));
    g.stroke();
  }
  g.fillStyle = d ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.5)';
  g.fillRect(r.x, y, r.w, 1.5);
}
const BEAN = '#d9b48a';
/** Bohnensamen, Länge `l`; `a` Drehung */
export function bean(g: G, x: number, y: number, l: number, a = 0, c = BEAN): void {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(-l * 0.5, l * 0.02);
  g.bezierCurveTo(-l * 0.52, -l * 0.36, l * 0.52, -l * 0.36, l * 0.5, l * 0.02);
  g.bezierCurveTo(l * 0.48, l * 0.3, l * 0.2, l * 0.27, 0, l * 0.18);
  g.bezierCurveTo(-l * 0.2, l * 0.27, -l * 0.48, l * 0.3, -l * 0.5, l * 0.02);
  const s = g.createRadialGradient(-l * 0.14, -l * 0.16, l * 0.04, 0, 0, l * 0.58);
  s.addColorStop(0, mixColor(c, '#ffffff', 0.55));
  s.addColorStop(0.6, c);
  s.addColorStop(1, mixColor(c, '#4a2a12', 0.42));
  g.fillStyle = s;
  g.fill();
  g.beginPath();
  g.ellipse(0, l * 0.155, l * 0.085, l * 0.03, 0, 0, TAU);
  g.fillStyle = '#5b3a20';
  g.fill();
  g.restore();
}
/** Laubblatt mit Mittelrippe, Länge `l`, Richtung `a` */
export function leaf(g: G, x: number, y: number, l: number, a: number, c = '#4f9a3a'): void {
  if (l < 1) return;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(l * 0.08, -l * 0.5, l * 0.62, -l * 0.42, l, 0);
  g.bezierCurveTo(l * 0.62, l * 0.42, l * 0.08, l * 0.5, 0, 0);
  const s = g.createLinearGradient(0, -l * 0.4, 0, l * 0.4);
  s.addColorStop(0, mixColor(c, '#ffffff', 0.28));
  s.addColorStop(1, mixColor(c, '#0d2a08', 0.25));
  g.fillStyle = s;
  g.fill();
  g.strokeStyle = mixColor(c, '#eaffd0', 0.5);
  g.lineWidth = Math.max(0.6, l * 0.025);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(l * 0.9, 0);
  for (const t of [0.25, 0.45, 0.65])
    for (const s2 of [-1, 1]) {
      g.moveTo(l * t, 0);
      g.lineTo(l * (t + 0.14), s2 * l * 0.2 * (1.15 - t * 0.6));
    }
  g.stroke();
  g.restore();
}
/** Keimling der Gartenbohne: Wurzel `down` und Spross `up` in cm, `k` Pixel je cm, `l` Länge des Samens in Pixel */
export function seedling(g: G, x: number, y: number, k: number, l: number, down: number, up: number): void {
  const rootC = '#f2ead2';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (down > 0) {
    const e = y + l * 0.1 + down * k;
    const main = (w: number, c: string): void => {
      g.beginPath();
      g.moveTo(x, y + l * 0.1);
      g.bezierCurveTo(x + l * 0.16, y + down * k * 0.4, x - l * 0.12, y + down * k * 0.7, x + l * 0.04, e);
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    };
    const w = Math.max(2.4, l * 0.14);
    for (let i = 0; i < 9; i++) {
      const t = 0.22 + i * 0.075;
      const len = Math.max(0, down * k * 0.34 * (1 - t) - l * 0.12);
      if (len < 2) continue;
      const s = i % 2 ? 1 : -1;
      const yy = y + l * 0.1 + down * k * t;
      g.beginPath();
      g.moveTo(x + l * 0.02, yy);
      g.quadraticCurveTo(x + s * len * 0.7, yy + len * 0.1, x + s * len, yy + len * 0.55);
      g.strokeStyle = '#a58f63';
      g.lineWidth = w * 0.4 + 1;
      g.stroke();
      g.strokeStyle = rootC;
      g.lineWidth = w * 0.4;
      g.stroke();
    }
    main(w + 1.2, '#a58f63');
    main(w, rootC);
  }
  if (up <= 0) {
    bean(g, x, y, l);
    return;
  }
  const h = up * k;
  const hook = Math.max(0, 1 - up / 4);
  const tx = x + l * 0.1;
  const ty = y - h;
  const green = mixColor('#dfe7b4', '#6fa843', Math.min(1, up / 4));
  const stem = (w: number, c: string): void => {
    g.beginPath();
    g.moveTo(x, y + l * 0.1);
    g.bezierCurveTo(x - l * 0.12, y - h * 0.4, x + l * 0.05, y - h * 0.8, tx, ty);
    if (hook > 0.05) g.quadraticCurveTo(tx + l * 0.28 * hook, ty - l * 0.3 * hook, tx + l * 0.5 * hook, ty + l * 0.1 * hook);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  };
  const w = Math.max(2.6, l * 0.15);
  stem(w + 1.2, '#55702f');
  stem(w, green);
  const open = Math.min(1, Math.max(0, (up - 3) / 4));
  const cx = tx + l * 0.5 * hook;
  const cy = ty + l * 0.1 * hook;
  // Laubblätter
  if (open > 0) {
    const s = l * 1.35 * open;
    g.beginPath();
    g.moveTo(tx, ty);
    g.lineTo(tx, ty - l * 0.45 * open);
    g.strokeStyle = green;
    g.lineWidth = w * 0.7;
    g.stroke();
    leaf(g, tx, ty - l * 0.42 * open, s, -0.45);
    leaf(g, tx, ty - l * 0.42 * open, s, Math.PI + 0.45);
  }
  // Keimblätter
  const c = mixColor(BEAN, '#b9c77a', Math.min(1, up / 5));
  const cl = l * (1 - 0.25 * open);
  if (hook > 0.3) bean(g, cx, cy + l * 0.12, l, 1.1, c);
  else {
    bean(g, cx - cl * 0.34, cy, cl * 0.8, -0.5 - open * 0.3, c);
    bean(g, cx + cl * 0.34, cy, cl * 0.8, 0.5 + open * 0.3, c);
  }
}
/** Trinkglas mit Watte; der Inhalt wird dazwischen gezeichnet */
export function tumbler(v: PanelView, r: Rect, wet: boolean, inside: () => void): void {
  const g = v.g;
  const w = r.w;
  const t = w * 0.05;
  const shape = (): void => {
    g.beginPath();
    g.moveTo(r.x, r.y);
    g.lineTo(r.x + t, r.y + r.h - 5);
    g.quadraticCurveTo(r.x + t, r.y + r.h, r.x + t + 6, r.y + r.h);
    g.lineTo(r.x + w - t - 6, r.y + r.h);
    g.quadraticCurveTo(r.x + w - t, r.y + r.h, r.x + w - t, r.y + r.h - 5);
    g.lineTo(r.x + w, r.y);
  };
  g.beginPath();
  g.ellipse(r.x + w / 2, r.y + r.h, w * 0.52, 5, 0, 0, TAU);
  g.fillStyle = 'rgba(30,18,8,0.3)';
  g.fill();
  g.save();
  shape();
  g.closePath();
  g.clip();
  const top = r.y + r.h * 0.14;
  const c = wet ? (v.th.dark ? '#8fa9b8' : '#cfe0e8') : v.th.dark ? '#b9b6ae' : '#f4f1ea';
  g.fillStyle = c;
  g.fillRect(r.x, top, w, r.h);
  for (let i = 0; i < 70; i++) {
    const x = r.x + w * noise(i);
    const y = top + r.h * 0.88 * noise(i + 200);
    const s = w * (0.07 + 0.08 * noise(i + 400));
    const b = g.createRadialGradient(x, y, 0, x, y, s);
    b.addColorStop(0, withAlpha('#ffffff', v.th.dark ? 0.16 : 0.6));
    b.addColorStop(1, withAlpha('#ffffff', 0));
    g.fillStyle = b;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  if (wet) {
    g.fillStyle = withAlpha('#4aa3d8', 0.35);
    g.fillRect(r.x, r.y + r.h * 0.86, w, r.h * 0.14);
  }
  g.restore();
  inside();
  shape();
  g.strokeStyle = v.th.dark ? 'rgba(210,230,245,0.75)' : 'rgba(70,105,130,0.7)';
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.ellipse(r.x + w / 2, r.y, w / 2, Math.min(6, w * 0.07), 0, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.7)';
  g.lineWidth = Math.max(2, w * 0.03);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(r.x + w * 0.1, r.y + r.h * 0.16);
  g.lineTo(r.x + w * 0.13, r.y + r.h * 0.7);
  g.stroke();
}
/** Haufen aus Kieseln */
export function pebbles(g: G, x: number, ground: number, w: number): void {
  const list = [[-0.34, 0.09, 0.15], [-0.05, 0.1, 0.17], [0.27, 0.09, 0.15], [-0.2, 0.24, 0.14], [0.12, 0.25, 0.15], [-0.04, 0.37, 0.11]] as const;
  const cs = ['#9aa0a3', '#b7aa98', '#8c8580', '#c3c1ba', '#a3988c', '#7f8a90'];
  list.forEach(([dx, dy, s], i) => {
    const X = x + dx * w;
    const Y = ground - dy * w;
    const q = s * w;
    const f = g.createRadialGradient(X - q * 0.35, Y - q * 0.35, q * 0.1, X, Y, q * 1.15);
    f.addColorStop(0, mixColor(cs[i]!, '#ffffff', 0.45));
    f.addColorStop(1, mixColor(cs[i]!, '#1d1b1a', 0.35));
    g.fillStyle = f;
    g.beginPath();
    g.ellipse(X, Y, q * 1.12, q * 0.68, (i - 2) * 0.14, 0, TAU);
    g.fill();
  });
}
/** Haufen aus Bohnen; `sprout` mit Keimwurzeln */
export function beans(g: G, x: number, ground: number, w: number, sprout: boolean): void {
  const l = w * 0.2;
  for (let i = 0; i < 17; i++) {
    const row = i < 7 ? 0 : i < 13 ? 1 : 2;
    const n = [7, 6, 4][row]!;
    const k = i - [0, 7, 13][row]!;
    const X = x + (k - (n - 1) / 2) * l * 0.72;
    const Y = ground - l * 0.3 - row * l * 0.48;
    const a = (noise(i) - 0.5) * 1.1;
    if (sprout) {
      const s = i % 2 ? 1 : -1;
      g.beginPath();
      g.moveTo(X, Y);
      g.quadraticCurveTo(X + s * l * 0.5, Y - l * 0.5, X + s * l * (0.5 + 0.4 * noise(i + 9)), Y - l * (0.1 + 0.5 * noise(i + 5)));
      g.lineCap = 'round';
      g.strokeStyle = '#a58f63';
      g.lineWidth = l * 0.16 + 1;
      g.stroke();
      g.strokeStyle = '#f6efda';
      g.lineWidth = l * 0.16;
      g.stroke();
    }
    bean(g, X, Y, l, a);
  }
}
/** Virus mit Hülle und Eiweiß-Fortsätzen (Modellbild) */
export function virus(g: G, x: number, y: number, r: number): void {
  const c = '#c9574f';
  g.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const ex = x + Math.cos(a) * r * 0.94;
    const ey = y + Math.sin(a) * r * 0.94;
    g.strokeStyle = '#8f352f';
    g.lineWidth = Math.max(1, r * 0.05);
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74);
    g.lineTo(ex, ey);
    g.stroke();
    g.fillStyle = '#e48a58';
    g.beginPath();
    g.arc(ex, ey, r * 0.075, 0, TAU);
    g.fill();
  }
  const s = g.createRadialGradient(x - r * 0.28, y - r * 0.3, r * 0.06, x, y, r * 0.78);
  s.addColorStop(0, mixColor(c, '#ffffff', 0.5));
  s.addColorStop(0.6, c);
  s.addColorStop(1, mixColor(c, '#3a0d10', 0.5));
  g.fillStyle = s;
  g.beginPath();
  g.arc(x, y, r * 0.76, 0, TAU);
  g.fill();
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    const q = r * 0.62 * Math.sqrt((i + 0.5) / 14);
    g.fillStyle = '#eda06a';
    g.beginPath();
    g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, r * 0.07, 0, TAU);
    g.fill();
  }
}
/** Hängelampe an der Stelle (x, y), leuchtet nach `a` */
export function lamp(v: PanelView, x: number, y: number, s: number, a: number, reach: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const c = g.createRadialGradient(0, 0, s * 0.2, 0, 0, reach);
  c.addColorStop(0, withAlpha('#ffe38a', v.th.dark ? 0.6 : 0.75));
  c.addColorStop(1, withAlpha('#ffe38a', 0));
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-s * 0.4, 0);
  g.lineTo(-reach * 0.5, reach);
  g.lineTo(reach * 0.5, reach);
  g.lineTo(s * 0.4, 0);
  g.fill();
  const b = g.createRadialGradient(0, s * 0.08, 1, 0, s * 0.08, s * 0.34);
  b.addColorStop(0, '#fffdf0');
  b.addColorStop(1, '#ffd45a');
  g.fillStyle = b;
  g.beginPath();
  g.arc(0, s * 0.1, s * 0.28, 0, TAU);
  g.fill();
  const h = g.createLinearGradient(-s * 0.55, 0, s * 0.55, 0);
  h.addColorStop(0, '#3d4b59');
  h.addColorStop(0.4, '#8496a6');
  h.addColorStop(1, '#2c3742');
  g.fillStyle = h;
  g.beginPath();
  g.moveTo(-s * 0.18, -s * 0.5);
  g.lineTo(s * 0.18, -s * 0.5);
  g.bezierCurveTo(s * 0.3, -s * 0.3, s * 0.55, -s * 0.15, s * 0.56, s * 0.1);
  g.lineTo(-s * 0.56, s * 0.1);
  g.bezierCurveTo(-s * 0.55, -s * 0.15, -s * 0.3, -s * 0.3, -s * 0.18, -s * 0.5);
  g.fill();
  g.restore();
}
/** Topf mit jungem Trieb; `deg` = Krümmung der Spitze, `h` = Höhe des Triebs */
export function pot(g: G, x: number, ground: number, h: number, deg: number): void {
  const w = h * 0.5;
  const ph = h * 0.42;
  const top = ground - ph;
  g.beginPath();
  g.ellipse(x, ground, w * 0.55, 5, 0, 0, TAU);
  g.fillStyle = 'rgba(30,18,8,0.3)';
  g.fill();
  // Stängel aus kurzen Stücken: unten gerade, oben immer stärker gekrümmt
  const end = (deg * Math.PI) / 180;
  const pts: [number, number][] = [[x, top + 4]];
  const n = 24;
  for (let i = 1; i <= n; i++) {
    const a = end * (i / n) ** 1.4;
    const [px, py] = pts[i - 1]!;
    pts.push([px + (Math.sin(a) * h) / n, py - (Math.cos(a) * h) / n]);
  }
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [lw, c] of [[h * 0.055 + 1.4, '#4c6b2a'], [h * 0.055, '#8dbb55']] as const) {
    g.beginPath();
    pts.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y)));
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.stroke();
  }
  const [tx, ty] = pts[n]!;
  const [mx, my] = pts[Math.round(n * 0.62)]!;
  const ma = end * 0.62 ** 1.4;
  leaf(g, mx, my, h * 0.3, ma - 0.35);
  leaf(g, mx, my, h * 0.3, ma + Math.PI + 0.35);
  leaf(g, tx, ty, h * 0.34, end - 0.6, '#63ad45');
  leaf(g, tx, ty, h * 0.34, end + Math.PI + 0.6, '#63ad45');
  const c = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  c.addColorStop(0, '#a4522e');
  c.addColorStop(0.35, '#d98556');
  c.addColorStop(1, '#8a4022');
  g.fillStyle = '#4a3222';
  g.beginPath();
  g.ellipse(x, top + 3, w * 0.46, h * 0.05, 0, 0, TAU);
  g.fill();
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(x - w * 0.44, top + h * 0.06);
  g.lineTo(x + w * 0.44, top + h * 0.06);
  g.lineTo(x + w * 0.32, ground);
  g.lineTo(x - w * 0.32, ground);
  g.fill();
  roundRect(g, x - w * 0.5, top, w, h * 0.1, 3);
  g.fill();
}
/** Flamme mit Fußpunkt (x, y) und Höhe `h` */
export function flame(g: G, x: number, y: number, h: number, sway: number): void {
  const halo = g.createRadialGradient(x, y - h * 0.5, 2, x, y - h * 0.5, h * 1.5);
  halo.addColorStop(0, 'rgba(255,205,90,0.5)');
  halo.addColorStop(1, 'rgba(255,205,90,0)');
  g.fillStyle = halo;
  g.fillRect(x - h * 1.5, y - h * 2, h * 3, h * 3);
  const part = (w: number, k: number, c: string): void => {
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x - h * w, y - h * 0.1 * k, x - h * w * 0.7, y - h * 0.55 * k, x + sway * h * 0.2, y - h * k);
    g.bezierCurveTo(x + h * w * 0.7, y - h * 0.55 * k, x + h * w, y - h * 0.1 * k, x, y);
    g.fillStyle = c;
    g.fill();
  };
  part(0.34, 1, '#f59a23');
  part(0.24, 0.8, '#ffd34f');
  part(0.13, 0.5, '#fff6cf');
}
