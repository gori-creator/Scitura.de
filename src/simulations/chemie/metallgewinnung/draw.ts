/**
 * Zeichnungen: Ofen mit Tiegel, Hochofen im Schnitt, Konverter, Elektrolysezelle.
 * Stoffe tragen ihre echten Farben (Oxide, Metalle, Glut); alles andere kommt
 * aus dem Theme.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawIon, drawSphere, readAtomColors, type AtomColors, type ChemTheme as Theme } from '../../../sim-core/chem';

const paletteCache: { light?: AtomColors; dark?: AtomColors } = {};

/** Atomfarben des Themes (aus den CSS-Variablen `--atom-*`), je Hell/Dunkel einmal gelesen. */
export function atomPalette(t: Theme): AtomColors {
  const k = t.dark ? 'dark' : 'light';
  return (paletteCache[k] ??= readAtomColors());
}

/** Radien (px) der Ionen in der Elektrolysezelle und ihrer Legende. */
export const AL_ION_R = 5.5;
export const O_ION_R = 7.5;

/** Glutfarbe für eine Temperatur in °C (dunkelrot → gelb → weiß) */
export function glowColor(tC: number): string {
  const x = Math.min(1, Math.max(0, (tC - 500) / 1500));
  const r = 255;
  const gg = Math.round(60 + 195 * Math.min(1, x * 1.4));
  const b = Math.round(255 * Math.max(0, x - 0.6) * 2.2);
  return `rgb(${r}, ${gg}, ${Math.min(255, b)})`;
}

/** Wie stark glüht etwas bei tC? (0 unter ≈ 500 °C) */
export const glowAlpha = (tC: number) => Math.min(1, Math.max(0, (tC - 480) / 700));

/** einfache Pfeilspitze */
export function arrow(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, w = 2, head = 7): void {
  const a = Math.atan2(y1 - y0, x1 - x0);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1 - Math.cos(a) * head * 0.6, y1 - Math.sin(a) * head * 0.6);
  g.stroke();
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x1 - Math.cos(a - 0.45) * head, y1 - Math.sin(a - 0.45) * head);
  g.lineTo(x1 - Math.cos(a + 0.45) * head, y1 - Math.sin(a + 0.45) * head);
  g.closePath();
  g.fill();
  g.restore();
}

/** Pseudozufall (gleich bei jedem Bild) */
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ------------------------------------------------------------------ */
/* Laborofen mit Tiegel                                                */
/* ------------------------------------------------------------------ */

export interface CrucibleScene {
  /** Ofentemperatur in °C */
  tC: number;
  /** Farbe des Oxids und des Metalls */
  oxide: string;
  metal: string;
  /** Farbe des Reduktionsmittels (oder null) */
  agent: string | null;
  /** Fortschritt 0–1 */
  progress: number;
  /** reagiert es? */
  works: boolean;
  /** Gas entweicht (Bläschen/Wölkchen) */
  gas: boolean;
  time: number;
}

/** Elektrischer Laborofen (Schnitt) mit Tiegel; gibt den Tiegel-Bereich zurück */
export function drawKiln(g: CanvasRenderingContext2D, r: Rect, s: CrucibleScene, t: Theme): Rect {
  const wall = Math.max(10, r.w * 0.09);
  // Gehäuse
  g.save();
  g.fillStyle = t.dark ? '#3b3f46' : '#c9cdd3';
  g.strokeStyle = withAlpha(t.text, 0.45);
  g.lineWidth = 1.5;
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fill();
  g.stroke();
  // Innenraum
  const inner: Rect = { x: r.x + wall, y: r.y + wall, w: r.w - 2 * wall, h: r.h - 2 * wall - 14 };
  const ga = glowAlpha(s.tC);
  g.fillStyle = t.dark ? '#191b1f' : '#2a2c30';
  roundRect(g, inner.x, inner.y, inner.w, inner.h, 4);
  g.fill();
  if (ga > 0) {
    const grad = g.createRadialGradient(inner.x + inner.w / 2, inner.y + inner.h * 0.7, 4, inner.x + inner.w / 2, inner.y + inner.h * 0.6, inner.w * 0.75);
    grad.addColorStop(0, withAlpha(glowColor(s.tC), 0.85 * ga));
    grad.addColorStop(1, withAlpha(glowColor(s.tC - 300), 0.25 * ga));
    g.fillStyle = grad;
    roundRect(g, inner.x, inner.y, inner.w, inner.h, 4);
    g.fill();
  }
  // Heizwendeln an den Seiten
  g.strokeStyle = ga > 0 ? withAlpha(glowColor(s.tC + 100), 0.5 + 0.5 * ga) : withAlpha('#9aa0a6', 0.8);
  g.lineWidth = 2;
  for (const side of [0, 1]) {
    const x = side === 0 ? inner.x + 5 : inner.x + inner.w - 5;
    g.beginPath();
    for (let k = 0; k <= 14; k++) {
      const yy = inner.y + 8 + (k * (inner.h - 16)) / 14;
      const xx = x + (k % 2 === 0 ? -3 : 3);
      if (k === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
  }
  // Bedienfeld
  g.fillStyle = withAlpha(t.text, 0.12);
  g.fillRect(r.x + wall, r.y + r.h - wall - 10, r.w - 2 * wall, 6);
  g.restore();

  // Tiegel (Porzellan)
  const cw = Math.min(inner.w * 0.42, 90);
  const ch = cw * 0.72;
  const cx = inner.x + inner.w / 2;
  const cy = inner.y + inner.h - 8 - ch;
  const cr: Rect = { x: cx - cw / 2, y: cy, w: cw, h: ch };
  drawCrucible(g, cr, s, t);
  return cr;
}

/** Porzellantiegel mit Gemisch */
export function drawCrucible(g: CanvasRenderingContext2D, r: Rect, s: CrucibleScene, t: Theme): void {
  const p = Math.min(1, Math.max(0, s.progress));
  g.save();
  // Körper (Trapez mit Rundung)
  const body = () => {
    g.beginPath();
    g.moveTo(r.x, r.y);
    g.lineTo(r.x + r.w, r.y);
    g.lineTo(r.x + r.w * 0.82, r.y + r.h);
    g.quadraticCurveTo(r.x + r.w / 2, r.y + r.h + r.h * 0.12, r.x + r.w * 0.18, r.y + r.h);
    g.closePath();
  };
  body();
  g.fillStyle = '#f3f1ea';
  g.fill();
  // Inhalt
  g.save();
  body();
  g.clip();
  const top = r.y + r.h * 0.32;
  // Oxid-Pulver, wandelt sich mit dem Fortschritt in Metall
  const n = 70;
  for (let i = 0; i < n; i++) {
    const x = r.x + r.w * (0.12 + 0.76 * rnd(i));
    const y = top + (r.h - (top - r.y)) * rnd(i + 99) * 0.95;
    const isMetal = s.works && rnd(i + 7) < p;
    const isAgent = s.agent && rnd(i + 31) < 0.3 * (1 - (s.works ? p : 0));
    drawSphere(g, x, y, isMetal ? 2.9 : 2.3, isMetal ? s.metal : isAgent ? s.agent! : s.oxide, { dark: t.dark });
  }
  // Glut im Gemisch
  const ga = glowAlpha(s.tC) * (s.works ? 1 : 0.6);
  if (ga > 0) {
    g.fillStyle = withAlpha(glowColor(s.tC), 0.35 * ga);
    g.fillRect(r.x, top - 4, r.w, r.h);
  }
  g.restore();
  body();
  g.strokeStyle = withAlpha('#5b5f66', 0.9);
  g.lineWidth = 1.5;
  g.stroke();
  // Gas
  if (s.gas && s.works && p > 0.02 && p < 0.98) {
    for (let k = 0; k < 6; k++) {
      const ph = (s.time * 0.6 + k / 6) % 1;
      const x = r.x + r.w * (0.3 + 0.4 * rnd(k + 3)) + Math.sin(ph * 6 + k) * 4;
      const y = r.y - ph * r.h * 1.2;
      g.fillStyle = withAlpha(t.dark ? '#e7e7e7' : '#ffffff', 0.45 * (1 - ph));
      g.beginPath();
      g.arc(x, y, 3 + 5 * ph, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Hochofen                                                            */
/* ------------------------------------------------------------------ */

/** Halbe Breite des Hochofens (Anteil an maxW) in der Höhe h (0 oben … 1 unten) */
export function furnaceHalfWidth(h: number): number {
  const pts: [number, number][] = [
    [0, 0.5],
    [0.1, 0.52],
    [0.58, 0.86],
    [0.68, 0.9],
    [0.84, 0.72],
    [0.88, 0.7],
    [1, 0.7],
  ];
  const c = Math.min(1, Math.max(0, h));
  for (let i = 1; i < pts.length; i++) {
    const [h0, w0] = pts[i - 1]!;
    const [h1, w1] = pts[i]!;
    if (c <= h1) return w0 + ((w1 - w0) * (c - h0)) / (h1 - h0);
  }
  return 0.7;
}

export interface FurnaceScene {
  time: number;
  /** Temperatur als Funktion der Höhe */
  tAt: (h: number) => number;
  /** Zonen (von, bis) zum Markieren; ausgewählte Zone */
  zones: { from: number; to: number; id: string }[];
  selected: string | null;
  /** Bewegung an/aus */
  running: boolean;
}

/** Hochofen im Schnitt; gibt Lage der Ofenmitte und eine Abbildung Höhe → y zurück */
export function drawBlastFurnace(g: CanvasRenderingContext2D, r: Rect, s: FurnaceScene, t: Theme): { cx: number; yOf: (h: number) => number; halfW: (h: number) => number } {
  const cx = r.x + r.w / 2;
  const top = r.y + 18;
  const bottom = r.y + r.h - 26;
  const maxHW = Math.min(r.w * 0.36, (bottom - top) * 0.28);
  const yOf = (h: number) => top + h * (bottom - top);
  const halfW = (h: number) => maxHW * furnaceHalfWidth(h);
  const outline = () => {
    g.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const h = i / steps;
      const x = cx - halfW(h);
      if (i === 0) g.moveTo(x, yOf(h));
      else g.lineTo(x, yOf(h));
    }
    for (let i = steps; i >= 0; i--) {
      const h = i / steps;
      g.lineTo(cx + halfW(h), yOf(h));
    }
    g.closePath();
  };
  g.save();
  // Mauerwerk (Außenhaut)
  const brick = 9;
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const h = i / 40;
    const x = cx - halfW(h) - brick;
    if (i === 0) g.moveTo(x, yOf(h) - 4);
    else g.lineTo(x, yOf(h));
  }
  g.lineTo(cx - halfW(1) - brick, yOf(1) + brick);
  g.lineTo(cx + halfW(1) + brick, yOf(1) + brick);
  for (let i = 40; i >= 0; i--) {
    const h = i / 40;
    g.lineTo(cx + halfW(h) + brick, yOf(h) - (i === 0 ? 4 : 0));
  }
  g.closePath();
  g.fillStyle = t.dark ? '#5a3d33' : '#9b5f4b';
  g.fill();
  g.strokeStyle = withAlpha(t.text, 0.4);
  g.lineWidth = 1.2;
  g.stroke();

  // Innenraum: Temperaturverlauf
  g.save();
  outline();
  g.clip();
  const grad = g.createLinearGradient(0, yOf(0), 0, yOf(1));
  for (let k = 0; k <= 10; k++) {
    const h = k / 10;
    const tc = s.tAt(h);
    grad.addColorStop(h, withAlpha(glowColor(tc), 0.18 + 0.55 * glowAlpha(tc)));
  }
  g.fillStyle = t.dark ? '#1c1d20' : '#2b2c30';
  g.fillRect(r.x, yOf(0), r.w, yOf(1) - yOf(0));
  g.fillStyle = grad;
  g.fillRect(r.x, yOf(0), r.w, yOf(1) - yOf(0));

  // Möller: Schichten aus Erz, Koks, Kalk sinken langsam (bis zur Schmelzzone)
  const speed = s.running ? 0.012 : 0;
  const layerH = 0.045;
  const shift = (s.time * speed) % (layerH * 3);
  const kinds = ['#8a3324', '#26272a', '#e6e2d8'];
  for (let k = -3; k < 26; k++) {
    const h0 = k * layerH + shift;
    if (h0 > 0.7) break;
    const kind = ((k % 3) + 3) % 3;
    const h1 = Math.min(0.7, h0 + layerH);
    if (h1 <= 0) continue;
    // Erz wird nach unten dunkler (Eisen) und kleiner
    let col = kinds[kind]!;
    if (kind === 0 && h0 > 0.2) col = h0 > 0.45 ? '#6f7378' : '#5a3a30';
    if (kind === 2 && h0 > 0.3) col = '#f5f3ee';
    const yy0 = yOf(Math.max(0, h0));
    const yy1 = yOf(h1);
    for (let j = 0; j < 22; j++) {
      const hh = Math.max(0, h0) + (h1 - Math.max(0, h0)) * rnd(k * 31 + j);
      const w = halfW(hh);
      const x = cx - w + 2 * w * rnd(k * 17 + j * 3);
      const y = yy0 + (yy1 - yy0) * rnd(k * 13 + j * 7);
      drawSphere(g, x, y, kind === 1 ? 3.4 : 2.8, col, { dark: t.dark, alpha: 0.9 });
    }
  }
  g.globalAlpha = 1;

  // Koksbett unten (toter Mann)
  for (let j = 0; j < 90; j++) {
    const hh = 0.7 + 0.2 * rnd(j + 500);
    const w = halfW(hh) * 0.95;
    const x = cx - w + 2 * w * rnd(j + 700);
    const y = yOf(hh);
    drawSphere(g, x, y, 3.4, '#2a2a2c', { dark: t.dark, alpha: 0.95 });
  }

  // Eisentropfen fallen
  if (s.running)
    for (let k = 0; k < 8; k++) {
      const ph = (s.time * 0.5 + k / 8) % 1;
      const hh = 0.66 + 0.26 * ph;
      const x = cx + (rnd(k + 50) - 0.5) * halfW(hh) * 1.4;
      drawSphere(g, x, yOf(hh), 2.6, glowColor(1600), { dark: t.dark, alpha: 0.95 });
    }

  // Roheisen und Schlacke im Gestell
  const ironTop = yOf(0.955);
  const slagTop = yOf(0.915);
  g.fillStyle = withAlpha('#d9c27a', 0.85);
  g.fillRect(r.x, slagTop, r.w, ironTop - slagTop);
  g.fillStyle = withAlpha(glowColor(1450), 0.95);
  g.fillRect(r.x, ironTop, r.w, yOf(1) - ironTop + 2);
  g.restore();

  // Zonengrenzen und Auswahl
  for (const z of s.zones) {
    const y0 = yOf(z.from);
    const y1 = yOf(z.to);
    if (z.id === s.selected) {
      g.save();
      outline();
      g.clip();
      g.fillStyle = withAlpha(t.series[0]!, 0.22);
      g.fillRect(r.x, y0, r.w, y1 - y0);
      g.restore();
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx - halfW(z.from), y0);
      g.lineTo(cx + halfW(z.from), y0);
      g.moveTo(cx - halfW(z.to), y1);
      g.lineTo(cx + halfW(z.to), y1);
      g.stroke();
    } else if (z.from > 0) {
      g.strokeStyle = withAlpha('#ffffff', 0.25);
      g.setLineDash([3, 4]);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(cx - halfW(z.from), y0);
      g.lineTo(cx + halfW(z.from), y0);
      g.stroke();
      g.setLineDash([]);
    }
  }

  // Gas steigt auf
  if (s.running)
    for (let k = 0; k < 14; k++) {
      const ph = (s.time * 0.35 + k / 14) % 1;
      const hh = 0.86 - 0.84 * ph;
      const x = cx + (rnd(k + 80) - 0.5) * halfW(hh) * 1.5 + Math.sin(ph * 9 + k) * 3;
      g.strokeStyle = withAlpha('#ffffff', 0.5 * Math.sin(ph * Math.PI));
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, yOf(hh) + 5);
      g.lineTo(x, yOf(hh) - 3);
      g.moveTo(x - 3, yOf(hh));
      g.lineTo(x, yOf(hh) - 4);
      g.lineTo(x + 3, yOf(hh));
      g.stroke();
    }

  // Heißwind-Ringleitung und Windformen
  const yt = yOf(0.86);
  g.strokeStyle = t.dark ? '#9aa0a6' : '#6b7178';
  g.lineWidth = 5;
  for (const side of [-1, 1]) {
    const xw = cx + side * (halfW(0.86) + brick);
    g.beginPath();
    g.moveTo(xw, yt);
    g.lineTo(xw + side * 16, yt);
    g.lineTo(xw + side * 16, yt - 26);
    g.stroke();
    if (s.running) {
      const ph = (s.time * 1.6) % 1;
      arrow(g, xw + side * (14 - 10 * ph), yt, xw - side * (2 + 6 * ph), yt, withAlpha(glowColor(1200), 0.9), 2, 6);
    }
  }
  // Ringleitung läuft hinter dem Ofen: nur die Stutzen außen zeichnen
  g.lineWidth = 7;
  for (const side of [-1, 1]) {
    const xw = cx + side * (halfW(0.86) + brick + 16);
    g.beginPath();
    g.moveTo(xw, yt - 26);
    g.lineTo(xw + side * 10, yt - 26);
    g.stroke();
  }

  // Abstichlöcher
  g.fillStyle = withAlpha(glowColor(1450), 0.95);
  g.fillRect(cx + halfW(1) + brick - 2, ironTop + 2, 14, 4);
  g.fillStyle = withAlpha('#d9c27a', 0.95);
  g.fillRect(cx - halfW(1) - brick - 12, slagTop + 3, 14, 4);

  // Gicht: Glocke und Gasabzug
  g.strokeStyle = t.dark ? '#9aa0a6' : '#6b7178';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx - halfW(0) * 0.5, yOf(0) - 6);
  g.lineTo(cx + halfW(0) * 0.5, yOf(0) - 6);
  g.moveTo(cx + halfW(0) + brick, yOf(0.04));
  g.lineTo(cx + halfW(0) + brick + 18, yOf(0.04));
  g.lineTo(cx + halfW(0) + brick + 18, r.y + 2);
  g.stroke();
  if (s.running) {
    const ph = (s.time * 0.8) % 1;
    arrow(g, cx + halfW(0) + brick + 18, r.y + 18 - 8 * ph, cx + halfW(0) + brick + 18, r.y + 4 - 8 * ph, withAlpha(t.text, 0.6), 1.5, 5);
  }
  g.restore();
  return { cx, yOf, halfW };
}

/* ------------------------------------------------------------------ */
/* Konverter                                                           */
/* ------------------------------------------------------------------ */

export interface ConverterScene {
  time: number;
  /** bläst Sauerstoff? */
  blowing: boolean;
  /** Temperatur der Schmelze °C */
  tC: number;
  /** Kohlenstoff in % (für die Stärke der Flamme) */
  c: number;
}

/** Sauerstoffaufblaskonverter im Schnitt (Stahlmantel, Ausmauerung, Schmelze, Lanze) in der Halle */
export function drawConverter(g: CanvasRenderingContext2D, r: Rect, s: ConverterScene, t: Theme): void {
  const cx = r.x + r.w / 2;
  const w = Math.min(r.w * 0.8, r.h * 0.62);
  const top = r.y + r.h * 0.28;
  const floor = r.y + r.h - 6;
  const bottom = floor - Math.max(8, r.h * 0.045);
  const mouth = w * 0.4;
  const th = Math.max(5, w * 0.042);
  const lining = Math.max(7, w * 0.058);
  const shoulder = top + (bottom - top) * 0.34;
  const curve = bottom - w * 0.22;
  /** Birnenform, um dx nach innen versetzt; topY: Höhe der Mündung */
  const shape = (dx: number, topY: number) => {
    g.beginPath();
    g.moveTo(cx - mouth / 2 + dx * 0.9, topY);
    g.lineTo(cx - w / 2 + dx, shoulder);
    g.lineTo(cx - w / 2 + dx, curve);
    g.quadraticCurveTo(cx - w / 2 + dx, bottom - dx, cx, bottom - dx);
    g.quadraticCurveTo(cx + w / 2 - dx, bottom - dx, cx + w / 2 - dx, curve);
    g.lineTo(cx + w / 2 - dx, shoulder);
    g.lineTo(cx + mouth / 2 - dx * 0.9, topY);
    g.closePath();
  };
  /** Verlauf quer über einen Zylinder: dunkle Ränder, Glanzstreifen */
  const metal = (x0: number, x1: number, dark: string, mid: string, shine: string) => {
    const grad = g.createLinearGradient(x0, 0, x1, 0);
    grad.addColorStop(0, dark);
    grad.addColorStop(0.24, shine);
    grad.addColorStop(0.42, mid);
    grad.addColorStop(0.75, mid);
    grad.addColorStop(1, dark);
    return grad;
  };
  const steel = (x0: number, x1: number) => (t.dark ? metal(x0, x1, '#2f343a', '#666d75', '#a9b0b8') : metal(x0, x1, '#4a5057', '#8a9199', '#d6dbe0'));
  g.save();

  // Hallenboden mit Schatten
  const floorW = w * 1.45;
  const floorGrad = g.createLinearGradient(cx - floorW / 2, 0, cx + floorW / 2, 0);
  floorGrad.addColorStop(0, withAlpha(t.text, 0));
  floorGrad.addColorStop(0.18, withAlpha(t.text, 0.2));
  floorGrad.addColorStop(0.82, withAlpha(t.text, 0.2));
  floorGrad.addColorStop(1, withAlpha(t.text, 0));
  g.fillStyle = floorGrad;
  g.fillRect(cx - floorW / 2, floor, floorW, 2);
  g.fillStyle = withAlpha('#000000', t.dark ? 0.45 : 0.18);
  g.beginPath();
  g.ellipse(cx, floor, w * 0.5, Math.max(4, (floor - bottom) * 0.55), 0, 0, Math.PI * 2);
  g.fill();

  // Lagerböcke links und rechts
  const pivot = top + (bottom - top) * 0.5;
  for (const side of [-1, 1]) {
    const x = cx + side * (w / 2 + w * 0.07);
    g.fillStyle = steel(x - w * 0.07, x + w * 0.07);
    g.beginPath();
    g.moveTo(x - w * 0.028, pivot);
    g.lineTo(x + w * 0.028, pivot);
    g.lineTo(x + w * 0.07, floor);
    g.lineTo(x - w * 0.07, floor);
    g.closePath();
    g.fill();
  }

  // Stahlmantel
  shape(0, top);
  g.fillStyle = steel(cx - w / 2, cx + w / 2);
  g.fill();
  g.strokeStyle = withAlpha('#1f2328', 0.7);
  g.lineWidth = 1.2;
  g.stroke();
  // Ausmauerung (feuerfeste Steine)
  shape(th, top);
  g.fillStyle = t.dark ? metal(cx - w / 2, cx + w / 2, '#3f2820', '#6d4637', '#86594a') : metal(cx - w / 2, cx + w / 2, '#7a4434', '#a8654e', '#bd7a61');
  g.fill();
  g.save();
  g.clip();
  g.strokeStyle = withAlpha('#2a140e', 0.45);
  g.lineWidth = 1;
  const brickH = Math.max(7, lining * 0.8);
  for (let y = bottom - th; y > top; y -= brickH) {
    g.beginPath();
    g.moveTo(cx - w / 2, y);
    g.lineTo(cx + w / 2, y);
    g.stroke();
  }
  g.restore();

  // Innenraum
  const inner = th + lining;
  const level = bottom - (bottom - top) * 0.42;
  const glow = glowColor(s.tC);
  shape(inner, top - 0.5);
  const hot = g.createLinearGradient(0, top, 0, level);
  hot.addColorStop(0, '#1d1a19');
  hot.addColorStop(1, s.blowing ? '#8a3d14' : '#5a2a14');
  g.fillStyle = hot;
  g.fill();
  g.save();
  g.clip();
  // Schmelze
  const bath = g.createLinearGradient(0, level, 0, bottom);
  bath.addColorStop(0, '#fff3b0');
  bath.addColorStop(0.18, glow);
  bath.addColorStop(1, glowColor(s.tC - 420));
  g.fillStyle = bath;
  g.fillRect(cx - w / 2, level, w, bottom - level);
  // Schlacke
  const wave = s.blowing ? Math.sin(s.time * 8) * 2 : 0;
  g.fillStyle = withAlpha('#d9c27a', 0.92);
  g.fillRect(cx - w / 2, level - 8 + wave, w, 8);
  g.fillStyle = withAlpha('#8d7640', 0.6);
  for (let k = 0; k < 16; k++) g.fillRect(cx - w / 2 + w * rnd(k + 20), level - 7 + wave + 4 * rnd(k + 60), 4, 2);
  // Blasen (CO)
  if (s.blowing)
    for (let k = 0; k < 22; k++) {
      const ph = (s.time * 1.3 + rnd(k)) % 1;
      const x = cx + (rnd(k + 9) - 0.5) * w * 0.66;
      const y = bottom - 10 - ph * (bottom - level - 6);
      g.strokeStyle = withAlpha('#ffffff', 0.7 * (1 - ph));
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(x, y, 2 + 3 * ph, 0, Math.PI * 2);
      g.stroke();
    }
  g.restore();

  // Tragring mit Zapfen
  const ringH = Math.max(9, (bottom - top) * 0.07);
  g.fillStyle = steel(cx - w / 2 - 6, cx + w / 2 + 6);
  for (const side of [-1, 1]) {
    // im Schnitt: Ring nur außen an der Wand sichtbar
    const x = side < 0 ? cx - w / 2 - 6 : cx + w / 2 - th + 2;
    roundRect(g, x, pivot - ringH / 2, th + 4, ringH, 2);
    g.fill();
  }
  for (const side of [-1, 1]) {
    const x = cx + side * (w / 2 + w * 0.07);
    const rad = Math.max(6, w * 0.045);
    g.fillStyle = steel(x - rad, x + rad);
    g.fillRect(Math.min(x, cx + side * (w / 2 + 5)), pivot - rad * 0.45, Math.abs(x - cx - side * (w / 2 + 5)), rad * 0.9);
    g.beginPath();
    g.arc(x, pivot, rad, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = withAlpha('#1f2328', 0.7);
    g.lineWidth = 1;
    g.stroke();
    g.fillStyle = withAlpha('#1f2328', 0.6);
    g.beginPath();
    g.arc(x, pivot, rad * 0.35, 0, Math.PI * 2);
    g.fill();
  }
  // Mündungsring
  g.fillStyle = steel(cx - mouth / 2 - 4, cx + mouth / 2 + 4);
  for (const side of [-1, 1]) {
    const x = side < 0 ? cx - mouth / 2 - 4 : cx + mouth / 2 - inner - 1;
    roundRect(g, x, top - 4, inner + 5, 8, 2);
    g.fill();
  }

  // Flamme an der Mündung: stark, solange viel Kohlenstoff verbrennt
  const lanceBottom = level - 18;
  const f = s.blowing ? Math.min(1, s.c / 1.2) : 0;
  if (f > 0.02) {
    const fh = (r.h * 0.2 + 6 * Math.sin(s.time * 11)) * (0.4 + 0.6 * f);
    const grad = g.createLinearGradient(0, top, 0, top - fh);
    grad.addColorStop(0, withAlpha('#fff1b8', 0.95 * f));
    grad.addColorStop(0.5, withAlpha('#ff9a2e', 0.75 * f));
    grad.addColorStop(1, withAlpha('#ff5a1f', 0));
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(cx - mouth / 2 + 6, top);
    g.quadraticCurveTo(cx - mouth / 2 - 8, top - fh * 0.5, cx + Math.sin(s.time * 7) * 6, top - fh);
    g.quadraticCurveTo(cx + mouth / 2 + 8, top - fh * 0.5, cx + mouth / 2 - 6, top);
    g.closePath();
    g.fill();
  }

  // Lanze (wassergekühltes Rohr)
  const lw = Math.max(8, w * 0.05);
  g.fillStyle = t.dark ? metal(cx - lw / 2, cx + lw / 2, '#5d636a', '#a9b0b8', '#eef1f4') : metal(cx - lw / 2, cx + lw / 2, '#565c63', '#98a0a8', '#eef1f4');
  g.fillRect(cx - lw / 2, r.y, lw, lanceBottom - r.y);
  g.fillStyle = '#b8662f';
  g.fillRect(cx - lw / 2 - 1.5, lanceBottom - 7, lw + 3, 7);

  if (s.blowing) {
    // Sauerstoffstrahl
    for (let k = 0; k < 3; k++) {
      const ph = (s.time * 3 + k / 3) % 1;
      arrow(g, cx, lanceBottom + ph * 6, cx, lanceBottom + 10 + ph * 6, withAlpha('#bfe0ff', 0.95 * (1 - ph)), 2, 6);
    }
    // Funken aus der Mündung
    g.lineCap = 'round';
    g.lineWidth = 1.8;
    const n = Math.round(6 + 18 * f);
    for (let k = 0; k < n; k++) {
      const ph = (s.time * (0.8 + 0.5 * rnd(k + 2)) + rnd(k + 11)) % 1;
      const vx = (rnd(k + 5) - 0.5) * w * 0.95;
      const vy = r.h * (0.28 + 0.2 * rnd(k + 8));
      const at = (q: number) => ({ x: cx + (rnd(k) - 0.5) * mouth * 0.4 + vx * q, y: top - vy * q + r.h * 0.3 * q * q });
      const p1 = at(ph);
      const p0 = at(Math.max(0, ph - 0.07));
      g.strokeStyle = withAlpha(ph < 0.5 ? '#ffb02e' : '#ff6a1f', 1 - ph * 0.8);
      g.beginPath();
      g.moveTo(p0.x, p0.y);
      g.lineTo(p1.x, p1.y);
      g.stroke();
    }
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Elektrolysezelle (Hall-Héroult)                                     */
/* ------------------------------------------------------------------ */

export interface CellScene {
  time: number;
  running: boolean;
  /** 0–1: wie dick ist die Aluminiumschicht */
  fill: number;
  /** Teilchenansicht an */
  particles: boolean;
}

/** Elektrolysezelle im Schnitt; gibt die Lage von Anode, Schmelze und Aluminium zurück */
export function drawAlCell(g: CanvasRenderingContext2D, r: Rect, s: CellScene, t: Theme): { bath: Rect; anodes: Rect[]; metal: Rect } {
  const g0 = g;
  g0.save();
  const tub: Rect = { x: r.x + 6, y: r.y + r.h * 0.34, w: r.w - 12, h: r.h * 0.62 };
  // Stahlwanne
  g.fillStyle = t.dark ? '#5d636a' : '#8d939b';
  roundRect(g, tub.x, tub.y, tub.w, tub.h, 6);
  g.fill();
  // Kohleauskleidung (Kathode)
  const lin: Rect = { x: tub.x + 8, y: tub.y + 6, w: tub.w - 16, h: tub.h - 14 };
  g.fillStyle = '#2a2a2c';
  roundRect(g, lin.x, lin.y, lin.w, lin.h, 4);
  g.fill();
  // flüssiges Aluminium
  const mh = lin.h * (0.16 + 0.14 * Math.min(1, s.fill));
  const metal: Rect = { x: lin.x + 8, y: lin.y + lin.h - 8 - mh, w: lin.w - 16, h: mh };
  // Schmelze (Kryolith + Al2O3)
  const bath: Rect = { x: lin.x + 8, y: lin.y + 14, w: lin.w - 16, h: metal.y - lin.y - 14 };
  g.fillStyle = withAlpha(glowColor(960), 0.85);
  g.fillRect(bath.x, bath.y, bath.w, bath.h);
  // Kruste
  g.fillStyle = '#d8d4ca';
  g.fillRect(lin.x + 8, lin.y + 6, lin.w - 16, 9);
  g.fillStyle = '#c6cbd0';
  g.fillRect(metal.x, metal.y, metal.w, metal.h);
  g.fillStyle = withAlpha('#ffffff', 0.35);
  g.fillRect(metal.x, metal.y, metal.w, 2);

  // Anoden
  const n = 3;
  const gap = bath.w * 0.06;
  const aw = (bath.w - gap * (n + 1)) / n;
  const anodes: Rect[] = [];
  for (let i = 0; i < n; i++) {
    const ax = bath.x + gap + i * (aw + gap);
    const ay = r.y + r.h * 0.2;
    const ab = bath.y + bath.h * 0.55;
    const a: Rect = { x: ax, y: ay, w: aw, h: ab - ay };
    anodes.push(a);
    g.fillStyle = '#34353a';
    g.fillRect(a.x, a.y, a.w, a.h);
    g.strokeStyle = withAlpha('#ffffff', 0.12);
    g.strokeRect(a.x, a.y, a.w, a.h);
    // Stange
    g.fillStyle = t.dark ? '#b8bcc2' : '#7b8188';
    g.fillRect(a.x + a.w / 2 - 3, r.y + 6, 6, a.y - r.y - 6);
  }
  // Stromschiene
  g.fillStyle = t.dark ? '#c8743c' : '#b8662f';
  g.fillRect(r.x + 6, r.y + 4, r.w - 12, 6);

  // CO2-Blasen unter den Anoden
  if (s.running)
    for (const a of anodes)
      for (let k = 0; k < 6; k++) {
        const ph = (s.time * 0.8 + rnd(k + a.x)) % 1;
        const x = a.x + 4 + (a.w - 8) * rnd(k * 3 + a.x);
        const yb = a.y + a.h;
        const y = ph < 0.6 ? yb + 3 : yb - (ph - 0.6) * 30;
        const xx = ph < 0.6 ? x + (ph / 0.6) * (rnd(k) < 0.5 ? -1 : 1) * a.w * 0.5 : rnd(k) < 0.5 ? a.x - 3 : a.x + a.w + 3;
        g.strokeStyle = withAlpha('#ffffff', 0.7);
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(xx, y, 2.5, 0, Math.PI * 2);
        g.stroke();
      }

  // Teilchen: Al³⁺ zur Kathode, O²⁻ zur Anode
  if (s.particles) {
    for (let k = 0; k < 16; k++) {
      const ph = s.running ? (s.time * 0.25 + rnd(k)) % 1 : rnd(k + 3);
      const x = bath.x + bath.w * (0.05 + 0.9 * rnd(k + 40));
      const isAl = k % 2 === 0;
      const yTop = bath.y + bath.h * 0.6;
      const yBot = bath.y + bath.h - 4;
      const y = isAl ? yTop + (yBot - yTop) * ph : yBot - (yBot - yTop) * ph;
      drawIon(g, { ion: isAl ? 'Al' : 'O', charge: isAl ? 3 : -2, x, y, radius: isAl ? AL_ION_R : O_ION_R, colors: atomPalette(t), theme: t, shadow: false });
    }
  }
  g0.restore();
  return { bath, anodes, metal };
}
