/**
 * Gezeichnete Gegenstände: Erbsenpflanze mit Schmetterlingsblüte, Samen, Wunderblume,
 * rote Blutzellen und Allel-Plättchen. Gezeichnet aus Verläufen; Samen und Blüten kommen
 * als Foto, die Zeichnung bleibt als Ersatz, solange das Foto nicht geladen ist.
 */
import { mixColor, withAlpha } from '../../../sim-core';
import { textOn } from '../../../sim-core';
import { label, type BioView } from '../../../sim-core/bio';

export interface Palette {
  purple: string;
  white: string;
  red: string;
  pink: string;
  leaf: string;
  leafDark: string;
  stem: string;
  yellow: string;
  green: string;
  blood: string;
}

export function palette(v: BioView): Palette {
  const [, red, green, orange, violet] = v.th.series as [string, string, string, string, string];
  const white = v.th.dark ? '#e9e6ef' : '#fbf9ff';
  return {
    purple: mixColor(violet, red, 0.28),
    white,
    red: mixColor(red, '#e01818', 0.55),
    pink: mixColor(red, '#ffd3e2', 0.55),
    leaf: mixColor(green, '#8fd35a', v.th.dark ? 0.4 : 0.5),
    leafDark: mixColor(green, '#2f6b1f', 0.45),
    stem: mixColor(green, '#86b53f', 0.55),
    yellow: mixColor(orange, '#ffdc3a', 0.72),
    green: mixColor(green, '#a6d13c', 0.62),
    blood: mixColor(red, '#c4142a', 0.6),
  };
}

/** Farbe je Allel – gleich in allen Ansichten */
export function alleleColor(v: BioView, a: string): string {
  const s = v.th.series;
  switch (a) {
    case 'A':
      return s[0]!;
    case 'a':
      return s[3]!;
    case 'B':
      return s[4]!;
    case 'b':
      return s[1]!;
    case 'R':
      return mixColor(s[1]!, '#d8131c', 0.55);
    case 'W':
      return s[5]!;
    default:
      return mixColor(v.th.muted, v.th.bg, 0.1);
  }
}

const radial = (g: CanvasRenderingContext2D, x: number, y: number, r: number, inner: string, outer: string): CanvasGradient => {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
  gr.addColorStop(0, inner);
  gr.addColorStop(1, outer);
  return gr;
};

/** Ein Allel als Plättchen mit Buchstabe */
export function drawAllele(v: BioView, x: number, y: number, r: number, a: string): void {
  const g = v.g;
  const c = alleleColor(v, a);
  g.save();
  g.fillStyle = radial(g, x, y, r, mixColor(c, '#ffffff', 0.25), mixColor(c, '#000000', 0.12));
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', 0.3);
  g.lineWidth = 1;
  g.stroke();
  label(v, a, x, y + 0.5, { size: Math.max(11, r * 1.25), weight: 800, align: 'center', color: textOn(c, v.th) });
  g.restore();
}

/** Genotyp als zwei (oder vier) Plättchen nebeneinander, zentriert */
export function drawGenotype(v: BioView, cx: number, cy: number, r: number, geno: string): void {
  const step = r * 2 + Math.max(1, r * 0.18);
  const x0 = cx - (step * (geno.length - 1)) / 2;
  for (let i = 0; i < geno.length; i++) drawAllele(v, x0 + i * step, cy, r, geno[i]!);
}

/** Keimzelle: zarte Hülle mit den Allelen darin */
export function drawGamete(v: BioView, x: number, y: number, r: number, geno: string, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  g.fillStyle = radial(g, x, y, r, withAlpha(v.th.bg, 0.95), mixColor(v.th.series[5]!, v.th.bg, 0.72));
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = mixColor(v.th.series[5]!, v.th.bg, 0.2);
  g.lineWidth = 1.5;
  g.stroke();
  drawGenotype(v, x, y, r * (geno.length === 1 ? 0.62 : 0.45), geno);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Samen                                                               */
/* ------------------------------------------------------------------ */

/**
 * Verkleinerte Kopie je Samenfoto: Viele kleine Samen werden so nicht jedes Bild neu
 * aus dem großen Foto gerechnet. Ausschnitt ist das Quadrat um den Samen im Foto 512 × 384.
 */
const SPRITE = 192;
const sprites = new WeakMap<object, HTMLCanvasElement>();

function seedSprite(v: BioView, yellow: boolean, wrinkled: boolean): HTMLCanvasElement | null {
  const img = v.image(`${yellow ? 'yellow' : 'green'}${wrinkled ? 'Wrinkled' : 'Round'}`);
  if (!img || !(img.width > 0)) return null;
  let c = sprites.get(img);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = SPRITE;
    const cg = c.getContext('2d');
    if (!cg) return null;
    cg.imageSmoothingQuality = 'high';
    const k = img.height / 384;
    cg.drawImage(img, (img.width - 353 * k) / 2, 16 * k, 353 * k, 353 * k, 0, 0, SPRITE, SPRITE);
    sprites.set(img, c);
  }
  return c;
}

/** Erbsensamen: Foto, sonst rund als glänzende Kugel, kantig mit Dellen und Falten */
export function drawSeed(v: BioView, x: number, y: number, r: number, yellow: boolean, wrinkled: boolean, variant = 0): void {
  if (!(r > 0)) return;
  const g = v.g;
  const p = palette(v);
  const base = yellow ? p.yellow : p.green;
  const radiusAt = (a: number): number => (wrinkled ? r * (0.94 + 0.09 * Math.sin(a * 3 + variant) + 0.07 * Math.sin(a * 5 + 2 * variant + 1)) : r);
  const outline = (): void => {
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const rr = radiusAt(a);
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr * 0.95;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
  };
  g.save();
  // Schlagschatten
  g.fillStyle = withAlpha('#000000', v.th.dark ? 0.35 : 0.16);
  g.beginPath();
  g.ellipse(x + r * 0.12, y + r * 0.92, r * 0.82, r * 0.22, 0, 0, Math.PI * 2);
  g.fill();
  const photo = seedSprite(v, yellow, wrinkled);
  if (photo) {
    g.imageSmoothingQuality = 'high';
    g.drawImage(photo, x - r, y - r, 2 * r, 2 * r);
    g.restore();
    return;
  }
  outline();
  g.fillStyle = radial(g, x, y, r, mixColor(base, '#ffffff', 0.55), mixColor(base, '#5a4300', yellow ? 0.32 : 0.45));
  g.fill();
  g.strokeStyle = mixColor(base, '#000000', 0.4);
  g.lineWidth = Math.max(0.8, r * 0.06);
  g.stroke();
  if (wrinkled) {
    outline();
    g.clip();
    g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = variant * 0.7 + i * 1.7;
      const sx = x + Math.cos(a) * r * 0.85;
      const sy = y + Math.sin(a) * r * 0.85;
      const mx = x + Math.cos(a + 1.1) * r * 0.25;
      const my = y + Math.sin(a + 1.1) * r * 0.25;
      g.strokeStyle = withAlpha('#3a2a00', 0.42);
      g.lineWidth = Math.max(0.8, r * 0.11);
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(x + (sx - x) * 0.2, y + (sy - y) * 0.7, mx, my);
      g.stroke();
      g.strokeStyle = withAlpha('#ffffff', 0.35);
      g.lineWidth = Math.max(0.6, r * 0.05);
      g.beginPath();
      g.moveTo(sx + r * 0.08, sy + r * 0.06);
      g.quadraticCurveTo(x + (sx - x) * 0.2 + r * 0.08, y + (sy - y) * 0.7 + r * 0.06, mx + r * 0.08, my + r * 0.06);
      g.stroke();
    }
  } else {
    g.fillStyle = withAlpha('#ffffff', 0.65);
    g.beginPath();
    g.ellipse(x - r * 0.38, y - r * 0.42, r * 0.2, r * 0.12, -0.7, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Geöffnete Hülse mit Samen; x, y = Mitte, w = Länge */
export function drawPod(v: BioView, x: number, y: number, w: number, seeds: readonly { yellow: boolean; wrinkled: boolean }[], angle = 0): void {
  const g = v.g;
  const p = palette(v);
  const h = w * 0.2;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  /** Linsenförmiger Umriss: oben flach, unten bauchig */
  const lens = (k: number): void => {
    g.beginPath();
    g.moveTo((-w / 2) * k, 0);
    g.bezierCurveTo(-w * 0.3 * k, -h * 1.15 * k, w * 0.3 * k, -h * 1.15 * k, (w / 2) * k, -h * 0.15);
    g.bezierCurveTo(w * 0.3 * k, h * 1.35 * k, -w * 0.3 * k, h * 1.35 * k, (-w / 2) * k, 0);
    g.closePath();
  };
  lens(1);
  g.fillStyle = p.leafDark;
  g.fill();
  lens(0.88);
  g.fillStyle = mixColor(p.leaf, '#ffffff', 0.45);
  g.fill();
  const n = Math.max(1, seeds.length);
  const sr = Math.min(h * 0.62, (w * 0.74) / n / 2);
  seeds.forEach((s, i) => drawSeed(v, -w * 0.37 + (w * 0.74 * (i + 0.5)) / n, 0, sr, s.yellow, s.wrinkled, i));
  // vordere Lippe der Hülse
  g.beginPath();
  g.moveTo(-w / 2, 0);
  g.bezierCurveTo(-w * 0.3, h * 1.35, w * 0.3, h * 1.35, w / 2, -h * 0.15);
  g.bezierCurveTo(w * 0.28, h * 0.5, -w * 0.28, h * 0.6, -w / 2, 0);
  g.closePath();
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, mixColor(p.leaf, '#ffffff', 0.2));
  gr.addColorStop(1, p.leafDark);
  g.fillStyle = gr;
  g.fill();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Schmetterlingsblüte und Pflanze                                     */
/* ------------------------------------------------------------------ */

/** Ausschnitt mit der Blüte im Foto 512 × 384: x, y, Breite, Höhe */
const PEA_CROP = [95, 16, 322, 353] as const;
const WONDER_CROP = [77, 16, 359, 353] as const;
/** Mitte der Blütenkrone der Wunderblume, von oben im Ausschnitt */
const WONDER_MID = 144;

/** verkleinerte Kopie je Blütenfoto */
const blooms = new WeakMap<object, HTMLCanvasElement>();

function bloomSprite(v: BioView, key: string, crop: readonly [number, number, number, number]): HTMLCanvasElement | null {
  const img = v.image(key);
  if (!img || !(img.width > 0)) return null;
  let c = blooms.get(img);
  if (!c) {
    const [x, y, w, h] = crop;
    c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const cg = c.getContext('2d');
    if (!cg) return null;
    const k = img.width / 512;
    cg.imageSmoothingQuality = 'high';
    cg.drawImage(img, x * k, y * k, w * k, h * k, 0, 0, w, h);
    blooms.set(img, c);
  }
  return c;
}

/**
 * Schmetterlingsblüte der Erbse von vorn: oben die große Fahne, seitlich zwei Flügel,
 * unten das Schiffchen (zwei verwachsene Blätter). `s` = halbe Breite.
 */
export function drawPeaFlower(v: BioView, x: number, y: number, s: number, color: string, tilt = 0): void {
  if (!(s > 0)) return;
  const g = v.g;
  const white = color === palette(v).white;
  const photo = bloomSprite(v, white ? 'peaWhite' : 'peaPurple', PEA_CROP);
  if (photo) {
    const h = s * 2.1;
    const w = (h * photo.width) / photo.height;
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.imageSmoothingQuality = 'high';
    g.drawImage(photo, -w / 2, s * 1.04 - h, w, h);
    g.restore();
    return;
  }
  const light = mixColor(color, '#ffffff', white ? 0.6 : 0.42);
  const dark = mixColor(color, white ? '#8a86a8' : '#2a0a4a', white ? 0.35 : 0.32);
  const edge = mixColor(color, '#3a3360', white ? 0.42 : 0.45);
  const fill = (cy: number, r: number): void => {
    const gr = g.createRadialGradient(0, cy, r * 0.1, 0, cy, r);
    gr.addColorStop(0, white ? light : dark);
    gr.addColorStop(0.55, color);
    gr.addColorStop(1, light);
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = Math.max(0.7, s * 0.035);
    g.stroke();
  };
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  // Kelch
  g.fillStyle = palette(v).leafDark;
  g.beginPath();
  g.moveTo(-s * 0.34, s * 0.42);
  g.lineTo(0, s * 1.02);
  g.lineTo(s * 0.34, s * 0.42);
  g.closePath();
  g.fill();
  // Fahne
  g.beginPath();
  g.moveTo(0, s * 0.32);
  g.bezierCurveTo(-s * 1.25, s * 0.2, -s * 1.12, -s * 1.15, -s * 0.12, -s * 0.9);
  g.quadraticCurveTo(0, -s * 0.74, s * 0.12, -s * 0.9);
  g.bezierCurveTo(s * 1.12, -s * 1.15, s * 1.25, s * 0.2, 0, s * 0.32);
  g.closePath();
  fill(s * 0.15, s * 1.25);
  g.strokeStyle = withAlpha(white ? '#8d89ab' : '#3c0f66', 0.35);
  g.lineWidth = Math.max(0.6, s * 0.025);
  for (const k of [-0.55, -0.27, 0, 0.27, 0.55]) {
    g.beginPath();
    g.moveTo(0, s * 0.2);
    g.quadraticCurveTo(k * s * 0.6, -s * 0.25, k * s * 1.2, -s * 0.62 + Math.abs(k) * s * 0.25);
    g.stroke();
  }
  // Flügel
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(d * s * 0.04, s * 0.02);
    g.bezierCurveTo(d * s * 0.92, -s * 0.2, d * s * 0.98, s * 0.62, d * s * 0.28, s * 0.74);
    g.quadraticCurveTo(d * s * 0.02, s * 0.45, d * s * 0.04, s * 0.02);
    g.closePath();
    fill(s * 0.1, s * 1.0);
  }
  // Schiffchen
  g.beginPath();
  g.moveTo(-s * 0.04, s * 0.12);
  g.bezierCurveTo(-s * 0.36, s * 0.34, -s * 0.24, s * 0.8, 0, s * 0.82);
  g.bezierCurveTo(s * 0.24, s * 0.8, s * 0.36, s * 0.34, s * 0.04, s * 0.12);
  g.closePath();
  g.fillStyle = radial(g, 0, s * 0.45, s * 0.4, light, white ? mixColor(color, '#9fbf7a', 0.35) : mixColor(color, '#2a0a4a', 0.2));
  g.fill();
  g.strokeStyle = edge;
  g.stroke();
  g.beginPath();
  g.moveTo(0, s * 0.16);
  g.lineTo(0, s * 0.8);
  g.stroke();
  g.restore();
}

function leaflet(v: BioView, x: number, y: number, len: number, angle: number): void {
  const g = v.g;
  const p = palette(v);
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(len * 0.2, -len * 0.42, len * 0.85, -len * 0.38, len, 0);
  g.bezierCurveTo(len * 0.85, len * 0.34, len * 0.2, len * 0.4, 0, 0);
  const gr = g.createLinearGradient(0, -len * 0.35, 0, len * 0.35);
  gr.addColorStop(0, mixColor(p.leaf, '#ffffff', 0.18));
  gr.addColorStop(0.55, p.leaf);
  gr.addColorStop(1, p.leafDark);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = withAlpha(p.leafDark, 0.9);
  g.lineWidth = Math.max(0.6, len * 0.025);
  g.stroke();
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(len * 0.88, 0);
  g.stroke();
  g.restore();
}

function tendril(v: BioView, x: number, y: number, len: number, dir: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = palette(v).stem;
  g.lineWidth = Math.max(0.8, len * 0.05);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + dir * len * 0.55, y - len * 0.7, x + dir * len * 0.95, y - len * 0.4);
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI * 2.4;
    const r = len * 0.17 * (1 - i / 17);
    g.lineTo(x + dir * (len * 0.95 - r + Math.cos(a) * r), y - len * 0.4 + Math.sin(a) * r);
  }
  g.stroke();
  g.restore();
}

export interface PlantOptions {
  color: string;
  /** 0 … 1: wie weit die Pflanze gewachsen ist */
  grow?: number;
  /** Zeit für das leichte Wiegen (0 = still) */
  time?: number;
  phase?: number;
  /** Hülse mit Samen zeigen */
  pod?: readonly { yellow: boolean; wrinkled: boolean }[];
}

/** Erbsenpflanze mit Stängel, Fiederblättern, Ranken und Blüten; Fuß bei (x, baseY), Höhe h */
export function drawPeaPlant(v: BioView, x: number, baseY: number, h: number, o: PlantOptions): void {
  const grow = Math.max(0, Math.min(1, o.grow ?? 1));
  if (grow <= 0 || !(h > 0)) return;
  const g = v.g;
  const p = palette(v);
  const sway = v.still ? 0 : Math.sin(v.time * 1.1 + (o.phase ?? 0)) * h * 0.012;
  const H = h * (0.3 + 0.7 * grow);
  const at = (t: number): { x: number; y: number } => ({ x: x + Math.sin(t * 3.6) * h * 0.04 + sway * t * t * 2, y: baseY - H * t });
  g.save();
  g.fillStyle = withAlpha('#000000', v.th.dark ? 0.35 : 0.12);
  g.beginPath();
  g.ellipse(x, baseY, h * 0.2 * grow, h * 0.025, 0, 0, Math.PI * 2);
  g.fill();
  g.lineCap = 'round';
  for (const [color, width] of [
    [p.leafDark, 0.036],
    [p.stem, 0.022],
  ] as const) {
    g.strokeStyle = color;
    g.lineWidth = Math.max(1, h * width);
    g.beginPath();
    g.moveTo(x, baseY);
    for (let i = 1; i <= 12; i++) {
      const q = at((i / 12) * 0.82);
      g.lineTo(q.x, q.y);
    }
    g.stroke();
  }
  const len = h * 0.23 * (0.4 + 0.6 * grow);
  [0.17, 0.36, 0.55].forEach((t, i) => {
    const q = at(t);
    const d = i % 2 === 0 ? -1 : 1;
    const base = d < 0 ? Math.PI : 0;
    leaflet(v, q.x, q.y, len, base - d * 0.12);
    leaflet(v, q.x, q.y, len * 0.82, base - d * 0.85);
    tendril(v, q.x, q.y, len * 0.8, -d);
    // Nebenblatt
    leaflet(v, q.x, q.y, len * 0.5, (-d < 0 ? Math.PI : 0) + -d * -0.3);
  });
  if (o.pod && grow > 0.7) {
    const q = at(0.45);
    g.strokeStyle = p.stem;
    g.lineWidth = Math.max(1, h * 0.014);
    g.beginPath();
    g.moveTo(q.x, q.y);
    g.quadraticCurveTo(q.x + h * 0.1, q.y - h * 0.03, q.x + h * 0.13, q.y + h * 0.04);
    g.stroke();
    drawPod(v, q.x + h * 0.235, q.y + h * 0.175, h * 0.34, o.pod, 0.9);
  }
  const bloom = Math.max(0, (grow - 0.45) / 0.55);
  const top = at(0.82);
  const stalk = (tx: number, ty: number): void => {
    g.strokeStyle = p.stem;
    g.lineWidth = Math.max(1, h * 0.012);
    g.beginPath();
    g.moveTo(top.x, top.y);
    g.quadraticCurveTo(top.x, ty + h * 0.03, tx, ty);
    g.stroke();
  };
  stalk(top.x - h * 0.13, top.y - h * 0.06);
  stalk(top.x + h * 0.1, top.y - h * 0.11);
  drawPeaFlower(v, top.x - h * 0.13, top.y - h * 0.08, h * 0.105 * bloom, o.color, -0.3);
  drawPeaFlower(v, top.x + h * 0.11, top.y - h * 0.13, h * 0.125 * bloom, o.color, 0.22);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Wunderblume und Blut                                                */
/* ------------------------------------------------------------------ */

/** Wunderblume (Mirabilis jalapa): trichterförmige Blüte mit fünf Zipfeln */
export function drawWonderFlower(v: BioView, x: number, y: number, r: number, color: string, turn = 0): void {
  if (!(r > 0)) return;
  const g = v.g;
  const white = color === palette(v).white;
  const photo = bloomSprite(v, white ? 'wonderWhite' : color === palette(v).red ? 'wonderRed' : 'wonderPink', WONDER_CROP);
  if (photo) {
    // Blütenkrone mit Radius r um (x, y), Röhre und Kelch hängen darunter
    const k = r / (WONDER_CROP[2] / 2);
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.imageSmoothingQuality = 'high';
    g.drawImage(photo, -r, -WONDER_MID * k, 2 * r, photo.height * k);
    g.restore();
    return;
  }
  g.save();
  g.translate(x, y);
  for (const a of [2.4, 0.75]) leaflet(v, 0, 0, r * 1.45, a);
  g.rotate(turn);
  g.beginPath();
  for (let i = 0; i < 5; i++) {
    const a0 = (i / 5) * Math.PI * 2 - Math.PI / 2 - Math.PI / 5;
    const a1 = a0 + (Math.PI * 2) / 5;
    const am = (a0 + a1) / 2;
    if (i === 0) g.moveTo(Math.cos(a0) * r * 0.62, Math.sin(a0) * r * 0.62);
    g.bezierCurveTo(Math.cos(a0) * r * 1.18, Math.sin(a0) * r * 1.18, Math.cos(am - 0.16) * r * 1.12, Math.sin(am - 0.16) * r * 1.12, Math.cos(am) * r * 0.88, Math.sin(am) * r * 0.88);
    g.bezierCurveTo(Math.cos(am + 0.16) * r * 1.12, Math.sin(am + 0.16) * r * 1.12, Math.cos(a1) * r * 1.18, Math.sin(a1) * r * 1.18, Math.cos(a1) * r * 0.62, Math.sin(a1) * r * 0.62);
  }
  g.closePath();
  const gr = g.createRadialGradient(0, 0, r * 0.05, 0, 0, r);
  gr.addColorStop(0, mixColor(color, '#ffd24a', white ? 0.55 : 0.35));
  gr.addColorStop(0.28, mixColor(color, '#4a0010', white ? 0.05 : 0.2));
  gr.addColorStop(1, mixColor(color, '#ffffff', white ? 0.5 : 0.2));
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = mixColor(color, '#40204a', white ? 0.4 : 0.35);
  g.lineWidth = Math.max(0.7, r * 0.035);
  g.stroke();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    g.strokeStyle = withAlpha(mixColor(color, '#300018', 0.45), 0.45);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
    g.stroke();
  }
  const gold = mixColor(v.th.series[3]!, '#ffd21f', 0.7);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + 0.4;
    const px = Math.cos(a) * r * 0.3;
    const py = Math.sin(a) * r * 0.3;
    g.strokeStyle = gold;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(px, py);
    g.stroke();
    g.fillStyle = gold;
    g.beginPath();
    g.arc(px, py, r * 0.065, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Rote Blutzelle mit Merkmalen auf der Oberfläche: A als Dreiecke, B als Kugeln */
export function drawBloodCell(v: BioView, x: number, y: number, r: number, a: boolean, b: boolean): void {
  if (!(r > 0)) return;
  const g = v.g;
  const c = palette(v).blood;
  g.save();
  const n = 10;
  for (let i = 0; i < n; i++) {
    const isA = a && (!b || i % 2 === 0);
    if (!a && !b) break;
    const w = (i / n) * Math.PI * 2 + 0.3;
    const px = x + Math.cos(w) * r * 1.13;
    const py = y + Math.sin(w) * r * 1.13;
    g.fillStyle = alleleColor(v, isA ? 'A' : 'B');
    g.beginPath();
    if (isA) {
      const s = r * 0.19;
      for (let k = 0; k < 3; k++) {
        const q = w + (k * Math.PI * 2) / 3;
        g.lineTo(px + Math.cos(q) * s, py + Math.sin(q) * s);
      }
      g.closePath();
    } else g.arc(px, py, r * 0.13, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = radial(g, x, y, r, mixColor(c, '#ffffff', 0.35), mixColor(c, '#000000', 0.25));
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  const d = g.createRadialGradient(x + r * 0.1, y + r * 0.12, r * 0.05, x, y, r * 0.55);
  d.addColorStop(0, withAlpha('#000000', 0.3));
  d.addColorStop(1, withAlpha('#000000', 0));
  g.fillStyle = d;
  g.beginPath();
  g.arc(x, y, r * 0.55, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
