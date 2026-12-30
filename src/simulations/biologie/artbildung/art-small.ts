/** Frösche, Käfer, Seeigel, Ähren und Finkenköpfe (gezeichnet). */
import { mixColor } from '../../../sim-core/chem';
import { ell, eye, fill, inside, line, lin, rnd, type G } from './art-util';
import { BEAK, type Finch } from './model';

/* ---------- Frösche (Feld 100 × 80, Boden bei y = 74) ---------- */

function frog(g: G, pond: boolean): void {
  const skin = pond ? ['#8cbc36', '#5d8f22', '#3f6a18'] : ['#b98d55', '#94683a', '#6e4827'];
  const far = pond ? '#3f6a18' : '#5e3d20';
  const belly = pond ? '#e8eebf' : '#ecdcb4';
  // ferne Beine
  fill(g, 'M66 56C70 62 70 68 76 72L84 73L72 75L66 72C63 66 62 62 62 58Z', far);
  fill(g, 'M34 52C24 54 24 66 32 70L52 74L30 75C18 72 16 56 30 46Z', far);
  const body = 'M22 58C24 40 42 32 56 28C60 18 70 18 74 24C82 26 92 32 93 37C93 40 88 42 80 44C78 54 72 62 60 64C46 68 28 68 22 58Z';
  fill(g, body, lin(g, 40, 22, 54, 68, skin));
  inside(g, body, () => {
    fill(g, 'M94 40C80 44 72 50 62 56C48 64 30 66 22 60L22 72L96 72Z', belly);
    if (pond) {
      line(g, 'M70 25C56 32 40 40 26 52', '#d6e85a', 2.2);
      for (let i = 0; i < 16; i++) ell(g, 30 + rnd(i, 2) * 44, 32 + rnd(i, 3) * 22, 1.6 + rnd(i, 4) * 2.2, 1.3 + rnd(i, 5) * 1.5, 'rgba(25,45,10,0.8)', rnd(i) * 3);
    } else {
      // dunkler Schläfenfleck
      fill(g, 'M66 28C72 29 80 32 82 34C76 40 68 42 60 40C60 34 62 30 66 28Z', '#4a2a14');
      line(g, 'M58 29C46 34 36 40 26 52', 'rgba(70,40,15,0.6)', 1.4);
      for (let i = 0; i < 12; i++) ell(g, 30 + rnd(i, 6) * 34, 36 + rnd(i, 7) * 18, 1 + rnd(i, 8) * 1.6, 1, 'rgba(60,35,12,0.7)', rnd(i) * 3);
    }
  });
  // Hinterbein, angewinkelt
  const thigh = 'M24 55C28 44 46 42 54 52C60 60 50 66 40 66C34 66 34 68 42 70L62 71L66 74L52 74.5L30 74C20 72 20 62 24 55Z';
  fill(g, thigh, lin(g, 24, 46, 46, 74, [skin[0]!, skin[1]!, skin[2]!]));
  inside(g, thigh, () => {
    for (let i = 0; i < 4; i++) line(g, `M${30 + i * 7} ${45 + i * 1.5}q5 8 -1 18`, pond ? 'rgba(25,45,10,0.75)' : 'rgba(60,35,12,0.75)', 2.4);
  });
  line(g, 'M26 56C32 47 46 47 52 55', 'rgba(255,255,255,0.3)', 1);
  line(g, 'M62 71l8 3M60 72l6 4M56 73l2 3', skin[2]!, 1.8);
  // Vorderbein
  fill(g, 'M62 52C68 56 68 64 70 70L80 73L68 74.5L64 72C61 66 56 62 56 56Z', lin(g, 56, 52, 72, 74, [skin[1]!, skin[2]!]));
  line(g, 'M70 72l9 3M69 73l5 3.5', skin[2]!, 1.6);
  // Maul, Auge, Trommelfell
  line(g, 'M93 38C86 41 80 42 72 41', 'rgba(30,20,5,0.7)', 0.9);
  ell(g, 89, 33, 0.9, 0.7, '#20160a');
  ell(g, 68, 26, 7, 6.4, skin[1]!);
  ell(g, 69, 26, 5.2, 5, '#d8a32a');
  ell(g, 69.5, 26, 3.6, 2.8, '#14100a');
  ell(g, 68, 24.6, 1.1, 1.1, '#ffffff');
  ell(g, 64.5, 36, 3.6, 3.6, pond ? '#7d8f3a' : '#7a522c');
  ell(g, 64.5, 36, 2, 2, pond ? '#a4b85a' : '#9a7044');
}

export const drawGrassFrog = (g: G): void => frog(g, false);
export const drawPondFrog = (g: G): void => frog(g, true);

/* ---------- Käfer von oben ---------- */

export function drawBeetle(g: G, x: number, y: number, s: number, angle: number, color: string, phase: number): void {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(s / 20, s / 20);
  // Schatten
  ell(g, -1, 3, 11, 7.5, 'rgba(0,0,0,0.25)');
  g.strokeStyle = '#1d150e';
  g.lineWidth = 1.4;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i < 3; i++) {
    const swing = Math.sin(phase + i * 2.1) * 1.8;
    for (const side of [-1, 1]) {
      const bx = 3 - i * 4.5;
      g.moveTo(bx, side * 3);
      g.lineTo(bx + 2 - i * 1.6 + swing * side, side * 9);
      g.lineTo(bx + 3 - i * 2.6 + swing * side, side * 11.5);
    }
  }
  g.moveTo(10, -2);
  g.quadraticCurveTo(14, -3, 16, -7);
  g.moveTo(10, 2);
  g.quadraticCurveTo(14, 3, 16, 7);
  g.stroke();
  const shell = g.createRadialGradient(-2, -3, 1, -2, 0, 11);
  shell.addColorStop(0, mixColor(color, '#ffffff', 0.45));
  shell.addColorStop(0.45, color);
  shell.addColorStop(1, mixColor(color, '#000000', 0.5));
  ell(g, -2.5, 0, 9, 6.8, shell);
  ell(g, 6, 0, 3.6, 4.6, mixColor(color, '#000000', 0.35));
  ell(g, 9.8, 0, 2.4, 2.8, '#20170f');
  line(g, 'M3.5 0L-11 0', 'rgba(20,12,6,0.65)', 0.8);
  ell(g, -3, -3.3, 3.6, 1.4, 'rgba(255,255,255,0.4)', -0.15);
  g.restore();
}

/* ---------- Seeigel (Radius 1 in Feldkoordinaten) ---------- */

export function drawUrchin(g: G, x: number, y: number, r: number): void {
  g.save();
  g.translate(x, y);
  g.lineCap = 'round';
  for (let i = 0; i < 54; i++) {
    const a = (i / 54) * Math.PI * 2 + rnd(i, 11) * 0.2;
    const len = r * (0.82 + rnd(i, 12) * 0.25);
    g.strokeStyle = i % 2 ? '#4b2a63' : '#7a4a97';
    g.lineWidth = Math.max(1, r * 0.05);
    g.beginPath();
    g.moveTo(Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35);
    g.lineTo(Math.cos(a) * len, Math.sin(a) * len * 0.9);
    g.stroke();
  }
  const gr = g.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.05, 0, 0, r * 0.55);
  gr.addColorStop(0, '#a877c2');
  gr.addColorStop(1, '#3d2052');
  ell(g, 0, 0, r * 0.55, r * 0.5, gr);
  for (let i = 0; i < 16; i++) {
    const a = rnd(i, 13) * 6.28;
    const k = Math.sqrt(rnd(i, 14)) * r * 0.42;
    g.strokeStyle = 'rgba(214,180,232,0.7)';
    g.lineWidth = Math.max(0.8, r * 0.03);
    g.beginPath();
    g.moveTo(Math.cos(a) * k, Math.sin(a) * k * 0.9);
    g.lineTo(Math.cos(a) * (k + r * 0.22), Math.sin(a) * (k + r * 0.22) * 0.9 - r * 0.04);
    g.stroke();
  }
  g.restore();
}

/* ---------- Ähren (Feld 40 × 100, Halm unten bei x = 20) ---------- */

export type Ear = 'einkorn' | 'wildgras' | 'emmer' | 'ziegengras' | 'weizen';

interface EarStyle {
  n: number;
  spacing: number;
  rx: number;
  ry: number;
  tilt: number;
  off: number;
  awn: number;
  color: readonly [string, string];
}
const EARS: Record<Ear, EarStyle> = {
  einkorn: { n: 14, spacing: 4, rx: 2.3, ry: 5.4, tilt: 0.34, off: 2.4, awn: 26, color: ['#f0d27a', '#b98a2e'] },
  wildgras: { n: 8, spacing: 7.6, rx: 1.9, ry: 6.6, tilt: 0.2, off: 1.3, awn: 14, color: ['#cbd27c', '#8b9140'] },
  emmer: { n: 14, spacing: 4.2, rx: 3.3, ry: 7, tilt: 0.42, off: 3.4, awn: 30, color: ['#f2c766', '#ac7420'] },
  ziegengras: { n: 8, spacing: 7.8, rx: 2.4, ry: 5.2, tilt: 0.04, off: 0.3, awn: 8, color: ['#d8c58c', '#94794a'] },
  weizen: { n: 16, spacing: 3.9, rx: 4.4, ry: 7.4, tilt: 0.56, off: 4.6, awn: 0, color: ['#f6d476', '#bd8526'] },
};

export function drawEar(g: G, kind: Ear): void {
  const s = EARS[kind];
  const stalk = '#b39a4c';
  line(g, 'M20 100C20 90 20 82 20 76', stalk, 1.8);
  line(g, 'M20 92C14 84 12 74 6 66', '#9aa152', 1.4);
  const base = 76;
  const top = base - s.n * s.spacing;
  line(g, `M20 ${base}L20 ${top + 4}`, stalk, 1.4);
  for (let i = 0; i <= s.n; i++) {
    const side = i % 2 ? 1 : -1;
    const y = base - i * s.spacing;
    const tip = i === s.n;
    const x = tip ? 20 : 20 + side * s.off;
    const a = tip ? 0 : side * s.tilt;
    const tx = x + Math.sin(a) * s.ry;
    const ty = y - Math.cos(a) * s.ry;
    if (s.awn && (kind !== 'ziegengras' || i > s.n - 3))
      line(g, `M${tx} ${ty}Q${tx + side * s.awn * 0.12} ${ty - s.awn * 0.5} ${tx + side * s.awn * 0.22 * (tip ? 0 : 1)} ${ty - s.awn * (tip ? 1 : 0.9)}`, s.color[1], 0.55);
    const gr = g.createLinearGradient(x - s.rx, y - s.ry, x + s.rx, y + s.ry);
    gr.addColorStop(0, s.color[0]);
    gr.addColorStop(1, s.color[1]);
    ell(g, x, y, s.rx, s.ry, gr, a);
    g.strokeStyle = 'rgba(100,65,10,0.55)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.ellipse(x, y, s.rx, s.ry, a, 0, Math.PI * 2);
    g.stroke();
    line(g, `M${x - Math.sin(a) * s.ry * 0.6} ${y + Math.cos(a) * s.ry * 0.6}L${tx} ${ty}`, 'rgba(110,75,15,0.45)', 0.5);
  }
}

/* ---------- Finkenkopf (Feld −1,5 … 1,7 × −1 … 1,2) ---------- */

const PLUMAGE: Record<Finch, readonly [string, string, string]> = {
  gross: ['#4a4a52', '#1f1f25', '#0f0f13'],
  klein: ['#57535a', '#2b282d', '#16141a'],
  kaktus: ['#514b4a', '#262222', '#131010'],
  specht: ['#a19a72', '#77704c', '#565030'],
  saenger: ['#aaa992', '#7f7e66', '#5f5e48'],
};

export function drawFinchHead(g: G, finch: Finch, tool = true): void {
  const beak = BEAK[finch];
  const plume = PLUMAGE[finch];
  const body = 'M-1.35 1.15C-1.3 0.5 -0.95 0.3 -0.85 -0.05C-0.8 -0.62 -0.4 -0.82 -0.02 -0.8C0.36 -0.76 0.52 -0.5 0.56 -0.2C0.6 0.15 0.45 0.38 0.45 0.55C0.45 0.75 0.6 0.95 0.55 1.15Z';
  fill(g, body, lin(g, -0.6, -0.8, 0.3, 1.1, plume));
  inside(g, body, () => {
    if (finch === 'specht' || finch === 'saenger') fill(g, 'M0.7 0C0.2 0.3 -0.2 0.5 -0.3 1.2L0.8 1.2Z', finch === 'specht' ? '#d8cf9f' : '#d9d8c4');
    for (let i = 0; i < 30; i++) line(g, `M${-1 + rnd(i, 31) * 1.4} ${0.25 + rnd(i, 32) * 0.85}l0.03 0.1`, 'rgba(255,255,255,0.16)', 0.03);
  });
  // Schnabel
  const h = beak.depth * 0.72;
  const x0 = 0.42;
  const y0 = -0.22;
  const tipX = x0 + beak.length;
  const tipY = y0 + beak.curve * beak.length;
  const top = `M${x0} ${y0 - h * 0.55}C${x0 + beak.length * 0.45} ${y0 - h * 0.6} ${x0 + beak.length * 0.85} ${tipY - h * 0.3} ${tipX} ${tipY}L${x0 + 0.08} ${y0 + 0.02}Z`;
  const low = `M${x0 + 0.08} ${y0 + 0.02}L${tipX} ${tipY}C${x0 + beak.length * 0.7} ${tipY + h * 0.14} ${x0 + beak.length * 0.3} ${y0 + h * 0.52} ${x0 + 0.04} ${y0 + h * 0.5}Z`;
  const dark = finch === 'saenger' ? ['#8a7258', '#5a4736'] : ['#7d6e5c', '#3b312a'];
  fill(g, top, lin(g, 0, y0 - h, 0, y0 + 0.1, dark));
  fill(g, low, lin(g, 0, y0, 0, y0 + h, [dark[1]!, '#2a221d']));
  line(g, `M${x0 + 0.08} ${y0 + 0.02}L${tipX - 0.02} ${tipY}`, 'rgba(10,6,4,0.8)', 0.028);
  line(g, `M${x0 + 0.06} ${y0 - h * 0.4}Q${x0 + beak.length * 0.45} ${y0 - h * 0.42} ${x0 + beak.length * 0.75} ${tipY - h * 0.18}`, 'rgba(255,255,255,0.35)', 0.03);
  // Spechtfink: Kaktusstachel als Werkzeug
  if (finch === 'specht' && tool) line(g, `M${tipX - 0.55} ${tipY + 0.2}L${tipX + 0.42} ${tipY - 0.18}`, '#c9a96a', 0.055);
  eye(g, 0.08, -0.34, 0.11);
}
