/** Gezeichnete Teile: Fotoausschnitt, Nummern, Knochen im Schraubstock, Modell der Wirbelsäule, Person mit Rucksack. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, type PanelView } from '../../../sim-core/bio';

export const TAU = Math.PI * 2;
export const BONE = '#ece2c4';
const EDGE = '#9c8f6a';
type Pt = readonly [number, number];

/** Ausschnitt eines Fotos (Anteile x0, y0, x1, y1) mittig einpassen; die Rückgabe rechnet Fotoanteile in Punkte um */
export function crop(v: PanelView, key: string, size: Pt, part: readonly [number, number, number, number], r: Rect): { box: Rect; at: (x: number, y: number) => { x: number; y: number } } {
  const [x0, y0, x1, y1] = part;
  const [sw, sh] = [size[0] * (x1 - x0), size[1] * (y1 - y0)];
  const k = Math.min(r.w / sw, r.h / sh);
  const box: Rect = { x: r.x + (r.w - sw * k) / 2, y: r.y + (r.h - sh * k) / 2, w: sw * k, h: sh * k };
  const img = v.image(key);
  if (img) v.g.drawImage(img, x0 * img.width, y0 * img.height, (x1 - x0) * img.width, (y1 - y0) * img.height, box.x, box.y, box.w, box.h);
  return { box, at: (x, y) => ({ x: box.x + ((x - x0) / (x1 - x0)) * box.w, y: box.y + ((y - y0) / (y1 - y0)) * box.h }) };
}
/** runde Nummer auf einem Foto */
export function tag(v: PanelView, x: number, y: number, text: string, on: boolean, color: string, r = 11): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = on ? color : v.th.dark ? '#22303f' : '#ffffff';
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.stroke();
  label(v, text, x, y + 0.5, { size: r * 1.15, weight: 750, align: 'center', color: on ? (v.th.dark ? '#10161f' : '#ffffff') : v.th.text });
}
export function arrow(v: PanelView, x1: number, y1: number, x2: number, y2: number, color: string, w = 4): void {
  const g = v.g;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const s = w * 3;
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = w;
  g.lineCap = 'butt';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - Math.cos(a) * s * 0.8, y2 - Math.sin(a) * s * 0.8);
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - Math.cos(a - 0.5) * s, y2 - Math.sin(a - 0.5) * s);
  g.lineTo(x2 - Math.cos(a + 0.5) * s, y2 - Math.sin(a + 0.5) * s);
  g.closePath();
  g.fill();
}
function shape(v: PanelView, pts: readonly Pt[], fill: string, edge: string, lw = 1.6): void {
  const g = v.g;
  g.beginPath();
  // weiche Form: Mitten der Kanten als Stützpunkte
  const n = pts.length;
  const mid = (i: number): Pt => {
    const [a, b] = [pts[i % n]!, pts[(i + 1) % n]!];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  g.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) g.quadraticCurveTo(...pts[i % n]!, ...mid(i));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = lw;
  g.stroke();
}

/* ---------- Versuch mit dem Knochen ---------- */
/** Farbe des Knochens: unbehandelt, aus Essig, geglüht */
export const boneColor = (kind: number): string => [BONE, '#e3c79b', '#f5f4f0'][kind] ?? BONE;
/** Knochen links eingespannt, am rechten Ende hängt ein Gewicht; `deg` Neigung am Ende */
export function clampedBone(v: PanelView, r: Rect, kind: number, deg: number, broken: boolean, load: number, loadText: string): void {
  const g = v.g;
  const len = Math.min(r.w * 0.66, r.h * 1.05);
  const th = Math.max(9, len * 0.075);
  const x0 = r.x + Math.max(44, (r.w - len) * 0.42);
  const y0 = r.y + r.h * 0.26;
  const floor = r.y + r.h - 8;
  const c = boneColor(kind);
  const edge = mixColor(c, '#4a3a1c', 0.5);
  // Tisch
  g.fillStyle = v.th.dark ? '#4a3a2c' : '#c9a77c';
  roundRect(g, r.x, floor, r.w, 7, 3);
  g.fill();
  // Mittellinie mit gleichmäßig zunehmender Neigung
  const line: { x: number; y: number; a: number }[] = [];
  let [px, py] = [x0, y0];
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const a = ((deg * Math.PI) / 180) * (i / N) ** 1.1;
    line.push({ x: px, y: py, a });
    px += (Math.cos(a) * len) / N;
    py += (Math.sin(a) * len) / N;
  }
  const half = (t: number) => th * (0.5 + 0.42 * Math.max(0, 1 - t / 0.16) ** 1.4 + 0.42 * Math.max(0, 1 - (1 - t) / 0.16) ** 1.4);
  const body = (from: number, to: number, jag: boolean) => {
    const pts = line.slice(Math.round(from * N), Math.round(to * N) + 1);
    const t = (i: number) => from + ((to - from) * i) / (pts.length - 1);
    g.beginPath();
    pts.forEach((p, i) => g.lineTo(p.x + Math.sin(p.a) * half(t(i)), p.y - Math.cos(p.a) * half(t(i))));
    if (jag) {
      const e = from === 0 ? pts[pts.length - 1]! : pts[0]!;
      if (from === 0) for (let j = 1; j < 5; j++) g.lineTo(e.x + (j % 2 ? 6 : -4), e.y - th * 0.5 + (j * th) / 5);
    }
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i]!.x - Math.sin(pts[i]!.a) * half(t(i)), pts[i]!.y + Math.cos(pts[i]!.a) * half(t(i)));
    g.closePath();
    const gr = g.createLinearGradient(0, y0 - th, 0, y0 + th);
    gr.addColorStop(0, mixColor(c, '#ffffff', 0.45));
    gr.addColorStop(1, mixColor(c, '#8a7448', 0.3));
    g.fillStyle = deg > 20 ? c : gr;
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = 1.6;
    g.stroke();
  };
  const mass = (x: number, y: number) => {
    if (load <= 0) return;
    const s = 12 + (load / 500) * 15;
    const [w, h] = [s * 1.5, s * 1.35];
    g.fillStyle = '#7b8794';
    roundRect(g, x - w / 2, y - h, w, h, 4);
    g.fill();
    g.strokeStyle = '#46505b';
    g.lineWidth = 1.5;
    g.stroke();
    label(v, loadText, x + w / 2 + 7, y - h / 2, { size: 13, weight: 650 });
  };
  const end = line[N]!;
  if (broken) {
    body(0, 0.45, true);
    // Bruchstück und Krümel auf dem Tisch
    g.save();
    g.translate(x0 + len * 0.64, floor - th * 0.9);
    g.rotate(0.12);
    const [bl, bw] = [len * 0.5, th];
    g.beginPath();
    g.moveTo(-bl / 2, -bw * 0.3);
    g.lineTo(-bl / 2 + 7, -bw * 0.5);
    g.lineTo(bl * 0.34, -bw * 0.5);
    g.arc(bl * 0.42, -bw * 0.3, bw * 0.6, -2, 1);
    g.arc(bl * 0.42, bw * 0.35, bw * 0.55, -1, 2);
    g.lineTo(-bl / 2 - 5, bw * 0.5);
    g.closePath();
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.arc(x0 + len * (0.22 + 0.045 * i), floor - 2 - (i % 3) * 2, 1.5 + (i % 3), 0, TAU);
      g.fillStyle = c;
      g.fill();
      g.strokeStyle = edge;
      g.lineWidth = 0.8;
      g.stroke();
    }
    mass(x0 + len * 1.04, floor);
  } else {
    body(0, 1, false);
    if (load > 0) {
      const wy = Math.min(floor, end.y + Math.max(40, r.h * 0.24) + 8);
      g.strokeStyle = v.th.muted;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(end.x, end.y);
      g.lineTo(end.x, wy - 14);
      g.stroke();
      mass(end.x, wy);
    }
  }
  // Schraubstock
  g.fillStyle = '#5f7387';
  g.strokeStyle = '#37444f';
  g.lineWidth = 1.5;
  for (const q of [
    { x: x0 - 20, y: y0 - th * 1.9, w: 34, h: th * 0.95 },
    { x: x0 - 20, y: y0 + th * 0.95, w: 34, h: th * 0.95 },
    { x: x0 - 32, y: y0 - th * 1.9, w: 14, h: floor - y0 + th * 1.9 },
    { x: x0 - 44, y: floor - 12, w: 50, h: 12 },
  ]) {
    roundRect(g, q.x, q.y, q.w, q.h, 3);
    g.fill();
    g.stroke();
  }
}

/* ---------- Modell der Wirbelsäule ---------- */
/** Höhe des Modells in cm (ohne Kopf) */
export const MODEL_CM = 26;
/** Säule aus acht Wirbeln auf einem Brett; `lift` Höhe über dem Boden und `press` Zusammendrücken in cm, k Punkte je cm */
export function column(v: PanelView, cx: number, floor: number, k: number, o: { curved: boolean; thick: boolean; lift: number; press: number; jolt: number }): void {
  const g = v.g;
  const base = floor - o.lift * k;
  g.fillStyle = '#8a6a48';
  roundRect(g, cx - 5.5 * k, base - 1.1 * k, 11 * k, 1.1 * k, 3);
  g.fill();
  const n = 8;
  const H = MODEL_CM - o.press;
  const gap = (o.thick ? 1.05 : 0.6) * (1 - Math.min(0.45, o.press * 0.11));
  const amp = o.curved ? 2.1 + o.press * 0.45 : 0;
  const X = (u: number) => cx + Math.sin(u * TAU * 0.93 + 0.5) * amp * k * (0.55 + 0.45 * (1 - u));
  const Y = (u: number) => base - 1.1 * k - u * H * k;
  const step = 1 / n;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * step;
    const a = Math.atan2(X(u + 0.02) - X(u - 0.02), Y(u - 0.02) - Y(u + 0.02));
    const w = (5 - i * 0.24) * k;
    const h = (H * step - gap) * k;
    g.save();
    g.translate(X(u), Y(u));
    g.rotate(a);
    // Dornfortsatz nach hinten (links)
    g.beginPath();
    g.moveTo(-w * 0.4, -h * 0.25);
    g.quadraticCurveTo(-w * 1.05, -h * 0.1, -w * 1.1, h * 0.55);
    g.quadraticCurveTo(-w * 0.8, h * 0.5, -w * 0.4, h * 0.3);
    g.closePath();
    g.fillStyle = mixColor(BONE, EDGE, 0.25);
    g.fill();
    g.strokeStyle = EDGE;
    g.lineWidth = 1.2;
    g.stroke();
    // Bandscheibe unter dem Wirbel
    roundRect(g, -w * 0.5, h / 2 - 0.5, w, gap * k + 1, Math.min(4, gap * k * 0.5));
    g.fillStyle = '#6fa9bd';
    g.fill();
    g.strokeStyle = '#3f7488';
    g.stroke();
    roundRect(g, -w / 2, -h / 2, w, h, Math.min(5, h * 0.25));
    const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    gr.addColorStop(0, '#d8cba3');
    gr.addColorStop(0.55, '#f7f0da');
    gr.addColorStop(1, '#d4c69c');
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = EDGE;
    g.stroke();
    g.restore();
  }
  // Kugel als Kopf
  const [hx, hy, hr] = [X(1), Y(1) - 2.9 * k, 3 * k];
  const gr = g.createRadialGradient(hx - hr * 0.35, hy - hr * 0.4, hr * 0.1, hx, hy, hr);
  gr.addColorStop(0, '#ffd9a8');
  gr.addColorStop(1, '#c97b3c');
  g.beginPath();
  g.arc(hx, hy, hr, 0, TAU);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = '#7c4616';
  g.lineWidth = 1.5;
  g.stroke();
  if (o.jolt > 0) {
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2.5;
    const m = hr * (1.25 + 0.16 * o.jolt);
    for (const a of [-2.5, -1.57, -0.64, 0.2, 2.94]) {
      g.beginPath();
      g.moveTo(hx + Math.cos(a) * hr * 1.2, hy + Math.sin(a) * hr * 1.2);
      g.lineTo(hx + Math.cos(a) * m, hy + Math.sin(a) * m);
      g.stroke();
    }
  }
}

/* ---------- Person mit Rucksack ---------- */
/** Person von der Seite, Wirbelsäule bei x = −8 cm; Rucksack im Abstand `dist` cm davor. Gibt Punkte in der Zeichnung zurück. */
export function lifter(v: PanelView, r: Rect, dist: number, load: number): { spine: { x: number; y: number }; pack: { x: number; y: number; h: number }; k: number } {
  const g = v.g;
  const k = Math.min(r.h / 190, r.w / 150);
  const ox = r.x + r.w * 0.5 - 15 * k;
  const floor = r.y + r.h - 5;
  const P = (x: number, y: number): [number, number] => [ox + x * k, floor - y * k];
  const pts = (...a: Pt[]): Pt[] => a.map(([x, y]) => P(x, y));
  const skin = '#b9805a';
  const skinE = '#7d5236';
  const shirt = '#e7a83b';
  const shirtE = '#a06e14';
  const jeans = '#40618f';
  const jeansE = '#263d5e';
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.beginPath();
  g.ellipse(...P(6, 0), 34 * k, 3.4 * k, 0, 0, TAU);
  g.fill();
  const shoe = (dx: number, c: string) => shape(v, pts([-8 + dx, 0], [-9 + dx, 8], [1 + dx, 11], [6 + dx, 7], [18 + dx, 5], [19 + dx, 0]), c, '#333b46');
  const leg = (dx: number, c: string) => shape(v, pts([-10 + dx / 2, 96], [10 + dx / 2, 96], [9 + dx, 60], [6 + dx, 32], [5 + dx, 8], [-6 + dx, 8], [-7 + dx, 34], [-8 + dx, 62]), c, jeansE);
  shoe(7, '#566072');
  leg(7, mixColor(jeans, '#000000', 0.22));
  shoe(0, '#6b7688');
  leg(0, jeans);
  // Hals, Kopf, Haare
  shape(v, pts([-5, 140], [7, 140], [7, 158], [-4, 158]), skin, skinE);
  shape(v, pts([-6, 152], [6, 149], [13, 152], [15, 160], [17, 163], [13, 168], [12, 178], [0, 181], [-9, 174], [-9, 160]), skin, skinE);
  shape(v, pts([-7, 153], [-2, 158], [1, 166], [6, 173], [14, 174], [12, 182], [0, 185], [-12, 178], [-13, 164]), '#3a2a22', '#241811');
  g.beginPath();
  g.arc(...P(10.5, 165.5), 1.1 * k, 0, TAU);
  g.fillStyle = '#20242b';
  g.fill();
  g.strokeStyle = skinE;
  g.lineWidth = Math.max(1, 0.7 * k);
  g.beginPath();
  g.moveTo(...P(13.4, 156.5));
  g.quadraticCurveTo(...P(11.5, 155), ...P(9.8, 156));
  g.stroke();
  g.beginPath();
  g.ellipse(...P(-0.5, 164), 1.8 * k, 2.8 * k, 0, 0, TAU);
  g.fillStyle = skin;
  g.fill();
  g.stroke();
  // Oberkörper
  shape(v, pts([-9, 148], [8, 149], [14, 132], [13, 112], [12, 92], [-11, 92], [-10, 112], [-14, 132]), shirt, shirtE);
  // Wirbelsäule im Rücken
  for (let i = 0; i < 9; i++) {
    const y = 98 + i * 5.3;
    const x = -7 + Math.sin(i * 0.62 + 0.4) * 1.3;
    const [px, py] = P(x - 2.6, y + 2);
    roundRect(g, px, py, 5.2 * k, 3.9 * k, 1.5 * k);
    g.fillStyle = BONE;
    g.fill();
    g.strokeStyle = EDGE;
    g.lineWidth = 1;
    g.stroke();
  }
  // Rucksack
  const xp = -8 + dist;
  const hp = 24 + load * 0.9;
  const top = 108;
  const img = v.image('rucksack');
  const [w, h] = [hp * 0.78 * k, hp * k];
  const [bx, by] = P(xp, top);
  if (img) v.g.drawImage(img, bx - w / 2, by, w, h);
  else {
    roundRect(g, bx - w / 2, by, w, h, 6);
    g.fillStyle = '#2f6fb5';
    g.fill();
  }
  // Arm: Schulter, Ellenbogen, Hand
  const [sx, sy, hx, hy] = [-1, 141, xp - 1, top - 1];
  const [dx, dy] = [hx - sx, hy - sy];
  const d = Math.min(57.5, Math.hypot(dx, dy));
  const [a1, a2] = [30, 28];
  const base = Math.atan2(dy, dx);
  const inner = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + d * d - a2 * a2) / (2 * a1 * d))));
  const [ex, ey] = [sx + Math.cos(base - inner) * a1, sy + Math.sin(base - inner) * a1];
  const limb = (x1: number, y1: number, x2: number, y2: number, lw: number, c: string, e: string) => {
    g.lineCap = 'round';
    for (const [q, col] of [
      [lw + 2.4 / k, e],
      [lw, c],
    ] as const) {
      g.strokeStyle = col;
      g.lineWidth = q * k;
      g.beginPath();
      g.moveTo(...P(x1, y1));
      g.lineTo(...P(x2, y2));
      g.stroke();
    }
  };
  limb(ex, ey, hx, hy, 6.4, skin, skinE);
  limb(sx, sy, ex, ey, 9, shirt, shirtE);
  g.beginPath();
  g.arc(...P(hx, hy), 4.1 * k, 0, TAU);
  g.fillStyle = skin;
  g.fill();
  g.strokeStyle = skinE;
  g.lineWidth = 1.3;
  g.stroke();
  const [qx, qy] = P(-8, 101);
  return { spine: { x: qx, y: qy }, pack: { x: bx, y: by, h }, k };
}
