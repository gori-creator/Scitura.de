/**
 * Gezeichnete Gegenstände: Blatt mit Gasaustausch, Blattquerschnitt, Sonne,
 * Wasserpest, Gewächshaus mit Tomatenpflanzen. Moleküle in Modellfarben.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, label, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import type { LeafId, LightColor } from './model';

/** feste Pseudozufallszahl 0…1 */
export const hash = (i: number): number => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const LAMP_COLOR: Record<LightColor, string> = { weiss: '#ffe9b0', rot: '#ff6a5a', gruen: '#6fdc7a', blau: '#6f9dff' };

/** CO₂ (schwarz-rot) oder O₂ (rot) als kleines Kugelmodell */
export function molecule(v: PanelView, kind: 'co2' | 'o2', x: number, y: number, r: number, rot = 0, alpha = 1): void {
  const g = v.g;
  const red = '#d8433b';
  const c = v.th.dark ? '#7d8796' : '#3b434e';
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(rot);
  const ball = (dx: number, rr: number, color: string) => {
    const gr = g.createRadialGradient(dx - rr * 0.35, -rr * 0.4, rr * 0.1, dx, 0, rr);
    gr.addColorStop(0, mixColor(color, '#ffffff', 0.55));
    gr.addColorStop(1, color);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(dx, 0, rr, 0, Math.PI * 2);
    g.fill();
  };
  if (kind === 'co2') {
    ball(-r * 1.25, r * 0.92, red);
    ball(r * 1.25, r * 0.92, red);
    ball(0, r, c);
  } else {
    ball(-r * 0.62, r * 0.92, red);
    ball(r * 0.62, r * 0.92, red);
  }
  g.restore();
}

/** Himmel mit Sonne; `light` 0…1 */
export function drawSky(v: PanelView, r: Rect, light: number, sunX: number, sunY: number, R: number): void {
  const g = v.g;
  const night = v.th.dark ? '#0c1220' : '#5c6b8a';
  const day = v.th.dark ? '#23415f' : '#cfe6fb';
  const k = Math.pow(light, 0.28);
  const sky = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, mixColor(night, day, k));
  sky.addColorStop(1, mixColor(mixColor(night, day, k), v.th.dark ? '#16281f' : '#f4faf0', 0.55));
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  if (k > 0.01) {
    const glow = g.createRadialGradient(sunX, sunY, R * 0.6, sunX, sunY, R * (2.2 + 3.4 * k));
    glow.addColorStop(0, withAlpha('#ffe28a', 0.75 * k));
    glow.addColorStop(1, withAlpha('#ffe28a', 0));
    g.fillStyle = glow;
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  const sun = g.createRadialGradient(sunX - R * 0.3, sunY - R * 0.3, 0, sunX, sunY, R);
  sun.addColorStop(0, mixColor('#8f97a6', '#fff6cf', k));
  sun.addColorStop(1, mixColor('#7b8494', '#ffc53d', k));
  g.fillStyle = sun;
  g.beginPath();
  g.arc(sunX, sunY, R, 0, Math.PI * 2);
  g.fill();
}

/** Blatt (Foto oder gezeichnet), Mitte (x, y), Breite w; Stiel links unten */
export function drawLeaf(v: PanelView, x: number, y: number, w: number, kind: LeafId, light = 1): void {
  const g = v.g;
  const own = v.image(kind === 'sonne' ? 'sunLeaf' : 'shadeLeaf');
  const img = v.image('leaf');
  g.save();
  if (own && own.width > 0) {
    // Fotos 512 × 384, Blatt senkrecht (Stiel unten): schräg gelegt; Sonnenblatt kleiner als Schattenblatt
    const [sx, sw] = kind === 'sonne' ? [148, 216] : [140, 233];
    const k = own.width / 512;
    const s = (w * (kind === 'sonne' ? 0.86 : 0.96)) / 353;
    g.translate(x, y);
    g.rotate(1.05);
    g.shadowColor = 'rgba(0,0,0,0.25)';
    g.shadowBlur = 10;
    g.shadowOffsetY = 4;
    g.drawImage(own, sx * k, 16 * k, sw * k, 353 * k, (-sw * s) / 2, (-353 * s) / 2, sw * s, 353 * s);
    g.restore();
    return;
  }
  if (img) {
    const s = w * (384 / 367);
    g.shadowColor = 'rgba(0,0,0,0.25)';
    g.shadowBlur = 10;
    g.shadowOffsetY = 4;
    g.drawImage(img, x - s / 2, y - s / 2, s, s);
    g.restore();
    return;
  }
  const green = mixColor(v.th.series[2]!, kind === 'schatten' ? '#0d3b1c' : '#ffffff', kind === 'schatten' ? 0.4 : 0.08);
  g.translate(x, y);
  g.rotate(-0.42);
  const p = new Path2D();
  p.moveTo(-w * 0.44, 0);
  p.bezierCurveTo(-w * 0.3, -w * 0.32, w * 0.2, -w * 0.32, w * 0.48, 0);
  p.bezierCurveTo(w * 0.2, w * 0.32, -w * 0.3, w * 0.32, -w * 0.44, 0);
  const gr = g.createLinearGradient(0, -w * 0.25, 0, w * 0.25);
  gr.addColorStop(0, mixColor(green, '#ffffff', 0.2 * light));
  gr.addColorStop(1, mixColor(green, '#000000', 0.25));
  g.fillStyle = gr;
  g.fill(p);
  g.strokeStyle = mixColor(green, '#ffffff', 0.4);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-w * 0.52, 0);
  g.lineTo(w * 0.44, 0);
  for (let i = -2; i <= 3; i++) {
    g.moveTo(i * w * 0.1, 0);
    g.lineTo(i * w * 0.1 + w * 0.1, -w * 0.15);
    g.moveTo(i * w * 0.1, 0);
    g.lineTo(i * w * 0.1 + w * 0.1, w * 0.15);
  }
  g.stroke();
  g.restore();
}

/** Dicker Pfeil mit Schaft der Breite `t` von (x0, y0) nach (x1, y1) */
export function fatArrow(v: PanelView, x0: number, y0: number, x1: number, y1: number, t: number, color: string): void {
  const g = v.g;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const head = Math.min(len * 0.45, t * 0.9 + 9);
  const hw = t / 2 + 6;
  g.save();
  g.translate(x0, y0);
  g.rotate(Math.atan2(y1 - y0, x1 - x0));
  const gr = g.createLinearGradient(0, 0, len, 0);
  gr.addColorStop(0, withAlpha(color, 0.35));
  gr.addColorStop(1, withAlpha(color, 0.92));
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, -t / 2);
  g.lineTo(len - head, -t / 2);
  g.lineTo(len - head, -hw);
  g.lineTo(len, 0);
  g.lineTo(len - head, hw);
  g.lineTo(len - head, t / 2);
  g.lineTo(0, t / 2);
  g.closePath();
  g.fill();
  g.strokeStyle = withAlpha('#ffffff', 0.7);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}

/** Blattquerschnitt im Lupenkreis: Sonnenblatt dick mit zwei Lagen Palisadenzellen, Schattenblatt dünn */
export function drawSection(v: PanelView, cx: number, cy: number, R: number, kind: LeafId): void {
  const g = v.g;
  const c = bioColors(v.th);
  zoomCircle(v, cx, cy, R, () => {
    const dark = v.th.dark;
    g.fillStyle = dark ? '#18222b' : '#eef6fb';
    g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    const H = R * (kind === 'sonne' ? 1.42 : 0.86);
    const top = cy - H / 2;
    const ep = R * 0.15;
    const wall = c.wall;
    const cellFill = mixColor(c.cytoplasm, c.chloroplast, 0.16);
    const cell = (x: number, y: number, w: number, h: number, chloro: number, seed: number, fill = cellFill) => {
      g.fillStyle = fill;
      roundRect(g, x + 0.6, y + 0.6, w - 1.2, h - 1.2, Math.min(w, h) * 0.38);
      g.fill();
      g.strokeStyle = wall;
      g.lineWidth = 1.3;
      g.stroke();
      g.fillStyle = c.chloroplast;
      for (let i = 0; i < chloro; i++) {
        const side = i % 2 ? 0.76 : 0.24;
        g.beginPath();
        g.ellipse(x + w * (side + (hash(seed + i) - 0.5) * 0.1), y + h * ((i + 0.7) / (chloro + 0.4)), Math.max(1.6, w * 0.15), Math.max(1.3, w * 0.1), 0.5, 0, Math.PI * 2);
        g.fill();
      }
    };
    const plain = dark ? '#33414f' : '#ffffff';
    const ew = R * 0.36;
    for (let i = -4; i < 4; i++) {
      cell(cx + i * ew, top, ew, ep, 0, i, plain);
      cell(cx + i * ew + ew * 0.3, top + H - ep, ew, ep, 0, i, plain);
    }
    // Wachsschicht
    g.strokeStyle = withAlpha(v.th.series[3]!, 0.8);
    g.lineWidth = kind === 'sonne' ? 3 : 1.5;
    g.beginPath();
    g.moveTo(cx - R, top - 1);
    g.lineTo(cx + R, top - 1);
    g.stroke();
    const rows = kind === 'sonne' ? 2 : 1;
    const ph = kind === 'sonne' ? R * 0.42 : R * 0.27;
    const pw = R * 0.17;
    for (let row = 0; row < rows; row++) for (let i = -7; i < 7; i++) cell(cx + i * pw + (row ? pw * 0.4 : 0), top + ep + row * ph, pw, ph, kind === 'sonne' ? 8 : 6, i * 10 + row);
    const sy = top + ep + rows * ph;
    const sh = top + H - ep - sy;
    const lay = 1;
    for (let k = 0; k < lay; k++)
      for (let i = -5; i < 6; i++) {
        const w = R * (0.2 + 0.06 * hash(i + 40 + k));
        cell(cx + i * R * 0.27 + (hash(i + 9) - 0.5) * 5, sy + sh * (0.06 + 0.3 * hash(i + 77)), w, Math.min(sh * 0.62, w), 3, i * 7);
      }
  });
}

/** Tomatenpflanze im Topf; `growth` 0…1 steuert Größe und Zahl der Früchte */
export function drawTomato(v: PanelView, x: number, floor: number, h: number, growth: number, seed = 0): void {
  const g = v.g;
  const green = mixColor(v.th.series[2]!, '#1f6b2f', 0.35);
  const pot = h * 0.2;
  const H = (h - pot) * (0.35 + 0.65 * growth);
  g.save();
  // Stab und Stängel
  g.strokeStyle = v.th.dark ? '#a98d63' : '#b08a55';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x + 3, floor - pot);
  g.lineTo(x + 3, floor - h);
  g.stroke();
  g.strokeStyle = mixColor(green, '#000000', 0.2);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, floor - pot);
  g.quadraticCurveTo(x - 4, floor - pot - H * 0.5, x + 1, floor - pot - H);
  g.stroke();
  const n = Math.max(3, Math.round(4 + 5 * growth));
  for (let i = 0; i < n; i++) {
    const f = (i + 0.6) / n;
    const y = floor - pot - H * f;
    const side = i % 2 ? 1 : -1;
    const lw = h * (0.2 - 0.08 * f) * (0.7 + 0.3 * growth);
    const sway = v.still ? 0 : Math.sin(v.time * 0.8 + i + seed) * 0.05;
    g.save();
    g.translate(x, y);
    g.rotate(side * (0.25 + 0.2 * hash(i + seed)) + sway);
    for (let k = 0; k < 3; k++) {
      const gr = g.createLinearGradient(0, -lw * 0.3, 0, lw * 0.3);
      gr.addColorStop(0, mixColor(green, '#ffffff', 0.25));
      gr.addColorStop(1, mixColor(green, '#000000', 0.15));
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(side * lw * (0.35 + 0.33 * k), (k % 2 ? -1 : 1) * lw * 0.13, lw * 0.3, lw * 0.15, side * (k % 2 ? -0.5 : 0.5), 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  const fruits = Math.round(9 * growth);
  for (let i = 0; i < fruits; i++) {
    const f = 0.18 + 0.62 * hash(i * 3 + seed);
    const fx = x + (i % 2 ? 1 : -1) * h * (0.05 + 0.08 * hash(i + 5 + seed));
    const fy = floor - pot - H * f;
    const r = h * 0.042;
    const gr = g.createRadialGradient(fx - r * 0.4, fy - r * 0.4, 0, fx, fy, r);
    gr.addColorStop(0, '#ff9c86');
    gr.addColorStop(1, '#cf2f25');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(fx, fy, r, 0, Math.PI * 2);
    g.fill();
  }
  // Topf
  const pw = pot * 1.15;
  const pg = g.createLinearGradient(x - pw / 2, 0, x + pw / 2, 0);
  pg.addColorStop(0, '#d9835a');
  pg.addColorStop(1, '#9c4f2f');
  g.fillStyle = pg;
  g.beginPath();
  g.moveTo(x - pw / 2, floor - pot);
  g.lineTo(x + pw / 2, floor - pot);
  g.lineTo(x + pw * 0.36, floor);
  g.lineTo(x - pw * 0.36, floor);
  g.closePath();
  g.fill();
  g.fillRect(x - pw * 0.56, floor - pot, pw * 1.12, pot * 0.22);
  g.restore();
}

export interface HouseState {
  /** Zusatzlicht 0…1 */
  lamp: number;
  heat: number;
  gas: number;
  growth: number;
  hide: boolean;
}

/** Gewächshaus an einem trüben Wintertag mit Lampen, Heizrohr und CO₂-Schlauch */
export function drawHouse(v: PanelView, r: Rect, s: HouseState): void {
  const g = v.g;
  const dark = v.th.dark;
  const floor = r.y + r.h * 0.88;
  const sky = g.createLinearGradient(0, r.y, 0, floor);
  sky.addColorStop(0, dark ? '#1a2230' : '#b8c4d2');
  sky.addColorStop(1, dark ? '#2b3646' : '#e3e9ef');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  // Schnee
  g.fillStyle = dark ? '#8794a6' : '#ffffff';
  g.fillRect(r.x, floor, r.w, r.y + r.h - floor);
  for (let i = 0; i < 26; i++) {
    const fy = ((hash(i) + (v.still ? 0 : v.time * 0.05)) % 1) * (floor - r.y);
    g.beginPath();
    g.arc(r.x + hash(i + 50) * r.w, r.y + fy, 1.6, 0, Math.PI * 2);
    g.fill();
  }
  const x0 = r.x + r.w * 0.07;
  const x1 = r.x + r.w * 0.93;
  const eave = r.y + r.h * 0.34;
  const ridge = r.y + r.h * 0.07;
  const mid = (x0 + x1) / 2;
  const shape = new Path2D();
  shape.moveTo(x0, floor);
  shape.lineTo(x0, eave);
  shape.lineTo(mid, ridge);
  shape.lineTo(x1, eave);
  shape.lineTo(x1, floor);
  shape.closePath();
  g.save();
  g.clip(shape);
  g.fillStyle = mixColor(dark ? '#1d2d2c' : '#e6f1ec', '#ffdf8f', 0.6 * s.lamp);
  g.fillRect(x0, ridge, x1 - x0, floor - ridge);
  g.fillStyle = dark ? '#3f3529' : '#a78a68';
  g.fillRect(x0, floor - 7, x1 - x0, 7);
  // Lampen
  const lampY = eave + 2;
  for (const f of [0.25, 0.5, 0.75]) {
    const lx = x0 + (x1 - x0) * f;
    if (s.lamp > 0.01) {
      const cone = g.createLinearGradient(0, lampY, 0, floor);
      cone.addColorStop(0, withAlpha('#ffe08a', 0.75 * s.lamp));
      cone.addColorStop(1, withAlpha('#ffe08a', 0));
      g.fillStyle = cone;
      g.beginPath();
      g.moveTo(lx - 16, lampY);
      g.lineTo(lx + 16, lampY);
      g.lineTo(lx + (x1 - x0) * 0.17, floor);
      g.lineTo(lx - (x1 - x0) * 0.17, floor);
      g.closePath();
      g.fill();
    }
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(lx, ridge);
    g.lineTo(lx, lampY - 6);
    g.stroke();
    roundRect(g, lx - 18, lampY - 7, 36, 7, 3);
    g.fillStyle = dark ? '#aab4c2' : '#4d5866';
    g.fill();
    g.fillStyle = mixColor(dark ? '#38424f' : '#c7ced8', '#fff0b8', s.lamp > 0 ? 0.4 + 0.6 * s.lamp : 0);
    g.fillRect(lx - 15, lampY - 1, 30, 3);
  }
  // Pflanzen
  const ph = (floor - eave) * 0.84;
  for (const [i, f] of [0.17, 0.39, 0.61, 0.83].entries()) drawTomato(v, x0 + (x1 - x0) * f, floor - 6, ph, s.growth, i * 11);
  // CO₂ aus dem Schlauch
  const count = Math.round(3 + 16 * s.gas);
  for (let i = 0; i < count; i++) {
    const p = (hash(i + 20) + (v.still ? 0 : v.time * (0.03 + 0.02 * hash(i)))) % 1;
    molecule(v, 'co2', x0 + 12 + hash(i + 3) * (x1 - x0 - 24) + Math.sin(p * 9 + i) * 6, floor - 14 - p * (floor - eave) * 0.9, 3.1, i + p * 3, 0.85 * Math.sin(Math.PI * Math.min(1, p + 0.15)));
  }
  // Heizrohr
  const hot = mixColor(dark ? '#6b7584' : '#98a3b1', '#ff5a2e', s.heat);
  for (const dy of [14, 22]) {
    g.strokeStyle = hot;
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(x0, floor - dy);
    g.lineTo(x1, floor - dy);
    g.stroke();
    g.strokeStyle = withAlpha('#ffffff', 0.4);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x0, floor - dy - 1.2);
    g.lineTo(x1, floor - dy - 1.2);
    g.stroke();
  }
  if (s.heat > 0.05 && !v.still)
    for (let i = 0; i < 7; i++) {
      const p = (v.time * 0.35 + i / 7) % 1;
      const hx = x0 + ((i + 0.5) / 7) * (x1 - x0);
      g.strokeStyle = withAlpha('#ff7a45', 0.5 * s.heat * Math.sin(Math.PI * p));
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(hx, floor - 26 - p * 22);
      g.bezierCurveTo(hx - 5, floor - 32 - p * 22, hx + 5, floor - 38 - p * 22, hx, floor - 44 - p * 22);
      g.stroke();
    }
  g.restore();
  // Glas und Rahmen
  g.save();
  g.strokeStyle = dark ? '#c6d0dc' : '#ffffff';
  g.lineWidth = 5;
  g.lineJoin = 'round';
  g.stroke(shape);
  g.strokeStyle = withAlpha(dark ? '#5a6675' : '#7c8a99', 0.9);
  g.lineWidth = 1.4;
  g.stroke(shape);
  g.beginPath();
  for (const f of [0.28, 0.5, 0.72]) {
    const gx = x0 + (x1 - x0) * f;
    g.moveTo(gx, floor);
    g.lineTo(gx, eave - (eave - ridge) * (1 - Math.abs(f - 0.5) * 2));
  }
  g.moveTo(x0, eave);
  g.lineTo(x1, eave);
  g.strokeStyle = withAlpha(dark ? '#c6d0dc' : '#7c8a99', 0.35);
  g.stroke();
  g.restore();
}

/** Wasserpest (Foto oder gezeichnet) aufrecht im Wasser; Spitze oben */
export function drawWeed(v: PanelView, x: number, floor: number, h: number): void {
  const g = v.g;
  const img = v.image('weed');
  const sway = v.still ? 0 : Math.sin(v.time * 0.9) * 0.02;
  g.save();
  g.translate(x, floor);
  for (const [dx, s, a] of [[-0.2, 0.8, -0.1], [0.2, 0.86, 0.1], [0, 1, 0]] as const) {
    g.save();
    g.translate(dx * h * 0.6, 0);
    g.rotate(a + sway);
    const hh = h * s;
    if (img) {
      const ih = (hh * 640) / 576;
      const iw = ih * 0.6;
      g.drawImage(img, -iw / 2, -ih * (608 / 640), iw, ih);
    } else {
      const green = v.th.series[2]!;
      g.strokeStyle = mixColor(green, '#000000', 0.25);
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -hh);
      g.stroke();
      g.fillStyle = green;
      for (let k = 1; k <= hh / 7; k++)
        for (const side of [-1, 1]) {
          g.beginPath();
          g.ellipse(side * 7, -k * 7, 7, 2.2, side * -0.5, 0, Math.PI * 2);
          g.fill();
        }
    }
    g.restore();
  }
  g.restore();
}

/** kleines Zeichen für einen Faktor: Sonne, CO₂, Thermometer */
export function factorIcon(v: PanelView, f: 'I' | 'C' | 'T', x: number, y: number, r: number): void {
  const g = v.g;
  if (f === 'C') return molecule(v, 'co2', x, y, r * 0.5);
  g.save();
  if (f === 'I') {
    g.strokeStyle = '#f0a81c';
    g.lineWidth = r * 0.2;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.moveTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78);
      g.lineTo(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05);
    }
    g.stroke();
    g.fillStyle = '#ffc53d';
    g.beginPath();
    g.arc(x, y, r * 0.55, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillStyle = v.th.dark ? '#dfe6ee' : '#ffffff';
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.4;
    roundRect(g, x - r * 0.24, y - r, r * 0.48, r * 1.6, r * 0.24);
    g.fill();
    g.stroke();
    g.fillStyle = '#d8433b';
    g.beginPath();
    g.arc(x, y + r * 0.65, r * 0.38, 0, Math.PI * 2);
    g.fill();
    g.fillRect(x - r * 0.09, y - r * 0.35, r * 0.18, r);
  }
  g.restore();
}

export const factorColor = (v: PanelView, f: 'I' | 'C' | 'T'): string => (f === 'I' ? v.th.series[3]! : f === 'C' ? v.th.series[0]! : v.th.series[1]!);

/** Beschriftung auf hellem Grund, für Text über Bildern */
export function tag(v: PanelView, s: string, x: number, y: number, size: number, o: { align?: 'left' | 'center' | 'right'; color?: string; width: number }): void {
  const g = v.g;
  const w = o.width + 14;
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  g.save();
  roundRect(g, x0, y - size * 0.8, w, size * 1.6, 6);
  g.fillStyle = withAlpha(v.th.dark ? '#121a26' : '#ffffff', 0.86);
  g.fill();
  g.restore();
  label(v, s, x0 + 7, y + 0.5, { size, weight: 650, color: o.color });
}
