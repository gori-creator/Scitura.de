/** Birkenspanner, Baumrinde, Finkenkopf und Bakterien. Natürliche Farben, damit die Tarnung zu sehen ist. */
import { seededRandom, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';

export const lightColor = (v: PanelView): string => v.th.series[3]!;
export const darkColor = (v: PanelView): string => v.th.series[4]!;

export type Photo = CanvasImageSource & { width: number; height: number };

/** verkleinerte Kopie je Falterfoto (Ausschnitt mit dem Tier aus 512 × 384) */
const sprites = new WeakMap<object, HTMLCanvasElement>();

function mothSprite(img: Photo): HTMLCanvasElement | null {
  let c = sprites.get(img);
  if (!c) {
    c = document.createElement('canvas');
    c.width = 236;
    c.height = 128;
    const cg = c.getContext('2d');
    if (!cg) return null;
    const k = img.width / 512;
    cg.imageSmoothingQuality = 'high';
    cg.drawImage(img, 21 * k, 65 * k, 471 * k, 255 * k, 0, 0, c.width, c.height);
    sprites.set(img, c);
  }
  return c;
}

/** Falter von oben mit ausgebreiteten Flügeln; r = halbe Spannweite. Foto, sonst gezeichnet. */
export function drawMoth(g: CanvasRenderingContext2D, x: number, y: number, r: number, dark: boolean, rot = 0, alpha = 1, photo: Photo | null = null): void {
  const sprite = photo && mothSprite(photo);
  if (sprite) {
    const w = 2.05 * r;
    const h = (w * 128) / 236;
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.globalAlpha = alpha;
    g.imageSmoothingQuality = 'high';
    g.drawImage(sprite, -w / 2, -h / 2, w, h);
    g.restore();
    return;
  }
  const wing = dark ? '#35302d' : '#e6e1d3';
  const edge = dark ? '#1b1817' : '#a39c89';
  const speck = dark ? '#57504a' : '#3f3a34';
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(r, r);
  g.globalAlpha = alpha;
  g.lineJoin = 'round';
  const rnd = seededRandom(dark ? 5 : 9);
  for (const s of [-1, 1]) {
    g.save();
    g.scale(s, 1);
    const hind = new Path2D('M0.05 0.02 C0.3 0 0.62 0.12 0.66 0.3 C0.66 0.52 0.44 0.62 0.26 0.55 C0.14 0.48 0.06 0.28 0.05 0.02Z');
    const fore = new Path2D('M0.05 -0.2 C0.3 -0.42 0.72 -0.56 0.97 -0.5 C1.02 -0.3 0.9 -0.02 0.72 0.12 C0.5 0.16 0.22 0.12 0.05 0.06Z');
    for (const [k, w] of [hind, fore].entries()) {
      g.fillStyle = mixColor(wing, k ? wing : '#000000', k ? 0 : 0.08);
      g.fill(w);
      g.save();
      g.clip(w);
      // feine Punkte und zwei Wellenlinien
      g.fillStyle = speck;
      for (let i = 0; i < 26; i++) {
        g.globalAlpha = alpha * (0.35 + rnd() * 0.5);
        g.beginPath();
        g.arc(rnd(), k ? -0.52 + rnd() * 0.66 : rnd() * 0.62, 0.012 + rnd() * 0.022, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = alpha * 0.55;
      g.strokeStyle = speck;
      g.lineWidth = 0.03;
      for (const q of [0.34, 0.68]) {
        g.beginPath();
        g.moveTo(q, -0.6);
        g.quadraticCurveTo(q + 0.09, -0.3, q - 0.02, -0.05);
        g.quadraticCurveTo(q - 0.1, 0.2, q - 0.08, 0.6);
        g.stroke();
      }
      g.restore();
      g.strokeStyle = edge;
      g.lineWidth = 0.03;
      g.stroke(w);
    }
    // Fühler
    g.strokeStyle = edge;
    g.lineWidth = 0.028;
    g.beginPath();
    g.moveTo(0.03, -0.32);
    g.quadraticCurveTo(0.12, -0.5, 0.26, -0.56);
    g.stroke();
    g.restore();
  }
  g.fillStyle = mixColor(wing, '#000000', dark ? 0.25 : 0.14);
  g.beginPath();
  g.ellipse(0, 0.08, 0.075, 0.36, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(0, -0.28, 0.075, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Stamm von vorn; `soot` 0 = hell mit Flechten, 1 = dunkel und rußig */
export function drawBark(v: PanelView, r: Rect, soot: number): void {
  const g = v.g;
  const base = mixColor('#d3cebf', '#403a36', soot);
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  const light = v.image('barkLight');
  const dim = v.image('barkDark');
  if (light && dim) {
    // Fotos der Rinde, Ausschnitt füllt den Stamm; dazwischen wird übergeblendet
    const fill = (img: Photo) => {
      const k = Math.max(r.w / img.width, r.h / img.height);
      g.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
    };
    g.imageSmoothingQuality = 'high';
    if (soot < 1) fill(light);
    g.globalAlpha = Math.max(0, Math.min(1, soot));
    if (soot > 0) fill(dim);
    // die dunkle Rinde etwas aufhellen: dunkle Falter sind gut getarnt, bleiben aber zu finden
    g.globalAlpha = 0.34 * Math.max(0, Math.min(1, soot));
    g.fillStyle = '#9a8f86';
    g.fillRect(r.x, r.y, r.w, r.h);
    g.globalAlpha = 1;
    trunkShade(g, r);
    g.restore();
    return;
  }
  g.fillStyle = base;
  g.fillRect(r.x, r.y, r.w, r.h);
  const rnd = seededRandom(77);
  const deep = mixColor('#837a69', '#1d1a18', soot);
  const high = mixColor('#ece8dc', '#544c46', soot);
  g.lineCap = 'round';
  // Risse der Rinde: kurze, leicht gewellte Striche
  for (let i = 0; i < 120; i++) {
    const x = r.x + rnd() * r.w;
    const y = r.y + rnd() * r.h;
    const l = 16 + rnd() * 46;
    const bend = (rnd() - 0.5) * 12;
    g.globalAlpha = 0.25 + rnd() * 0.4;
    g.lineWidth = 1 + rnd() * 2.4;
    for (const [c, off] of [[deep, 0], [high, 2.2]] as const) {
      g.strokeStyle = c;
      g.beginPath();
      g.moveTo(x + off, y);
      g.quadraticCurveTo(x + bend + off, y + l / 2, x + off + bend * 0.3, y + l);
      g.stroke();
    }
  }
  // Flechten
  for (let i = 0; i < 46; i++) {
    const x = r.x + rnd() * r.w;
    const y = r.y + rnd() * r.h;
    const s = 5 + rnd() * 15;
    const tone = ['#e9e8da', '#c3cbb2', '#b7b2a2', '#f1eee4'][i % 4]!;
    for (let k = 0; k < 6; k++) {
      const a = rnd() * Math.PI * 2;
      const q = rnd() * s * 0.6;
      const w = s * (0.35 + rnd() * 0.3);
      const flat = 0.6 + rnd() * 0.3;
      g.globalAlpha = (1 - soot) * 0.62;
      g.fillStyle = tone;
      g.beginPath();
      g.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q, w, w * flat, a, 0, Math.PI * 2);
      if (soot < 0.97) g.fill();
    }
  }
  g.globalAlpha = 1;
  trunkShade(g, r);
  g.restore();
}

/** Rundung des Stamms: Ränder dunkler */
function trunkShade(g: CanvasRenderingContext2D, r: Rect): void {
  const gr = g.createLinearGradient(r.x, 0, r.x + r.w, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0.42)');
  gr.addColorStop(0.16, 'rgba(0,0,0,0.05)');
  gr.addColorStop(0.45, 'rgba(255,255,255,0.08)');
  gr.addColorStop(0.84, 'rgba(0,0,0,0.05)');
  gr.addColorStop(1, 'rgba(0,0,0,0.42)');
  g.fillStyle = gr;
  g.fillRect(r.x, r.y, r.w, r.h);
}

/** Kopf und Brust eines Grundfinken von der Seite, Blick nach rechts; `beak` 0…1 = Höhe des Schnabels */
export function drawFinch(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, beak: number): void {
  g.save();
  g.translate(cx, cy);
  g.scale(r, r);
  const plume = g.createLinearGradient(-0.6, -0.8, 0.3, 1);
  plume.addColorStop(0, '#5b4a3c');
  plume.addColorStop(0.55, '#8a735c');
  plume.addColorStop(1, '#cdbb9f');
  g.fillStyle = plume;
  g.beginPath();
  g.moveTo(-0.98, 1);
  g.bezierCurveTo(-1, 0.35, -0.72, 0.1, -0.66, -0.22);
  g.bezierCurveTo(-0.58, -0.78, 0.16, -0.86, 0.32, -0.34);
  g.bezierCurveTo(0.44, 0.05, 0.36, 0.3, 0.46, 0.55);
  g.bezierCurveTo(0.52, 0.72, 0.54, 0.86, 0.52, 1);
  g.closePath();
  g.fill();
  // Federstriche
  g.strokeStyle = 'rgba(60,44,32,0.5)';
  g.lineWidth = 0.04;
  g.lineCap = 'round';
  const rnd = seededRandom(4);
  for (let i = 0; i < 26; i++) {
    const x = -0.62 + rnd() * 0.92;
    const y = 0.22 + rnd() * 0.72;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 0.03, y + 0.1);
    g.stroke();
  }
  // Schnabel: Höhe wächst, Länge kaum
  const h = 0.13 + 0.25 * beak;
  const len = 0.94 + 0.05 * beak;
  const bill = g.createLinearGradient(0, -0.2 - h, 0, -0.1 + h);
  bill.addColorStop(0, '#6d6257');
  bill.addColorStop(1, '#3a332d');
  g.fillStyle = bill;
  g.beginPath();
  g.moveTo(0.24, -0.16 - h);
  g.quadraticCurveTo(0.62, -0.18 - h * 1.05, len, -0.06);
  g.quadraticCurveTo(0.6, -0.1 + h * 0.75, 0.27, -0.14 + h * 0.95);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(20,15,12,0.75)';
  g.lineWidth = 0.03;
  g.beginPath();
  g.moveTo(0.24, -0.1);
  g.quadraticCurveTo(0.6, -0.14, len, -0.06);
  g.stroke();
  // Auge
  g.fillStyle = '#17120f';
  g.beginPath();
  g.arc(0.04, -0.3, 0.085, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(0.065, -0.33, 0.026, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Stäbchenbakterium; tot = nur noch blasser Umriss */
export function drawCell(g: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, color: string, ring: boolean, dead = 0): void {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.lineCap = 'round';
  g.globalAlpha = 1 - dead * 0.82;
  g.strokeStyle = mixColor(color, '#000000', 0.32);
  g.lineWidth = r * 1.15;
  g.beginPath();
  g.moveTo(-r * 0.62, 0);
  g.lineTo(r * 0.62, 0);
  g.stroke();
  g.strokeStyle = dead > 0.5 ? '#ffffff' : color;
  g.lineWidth = r * 0.8;
  g.stroke();
  if (ring) {
    // Kennzeichen der resistenten Zelle: heller Kern, damit nicht nur die Farbe unterscheidet
    g.strokeStyle = '#ffffff';
    g.lineWidth = r * 0.3;
    g.beginPath();
    g.moveTo(-r * 0.4, 0);
    g.lineTo(r * 0.4, 0);
    g.stroke();
  }
  g.restore();
}
