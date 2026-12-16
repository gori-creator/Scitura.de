/**
 * Versuchsaufbauten der Kalorimetrie: Labortisch, Kalorimetergefäße
 * (Becherglas, Styroporbecher, Dewar) auf dem Magnetrührer, Glasthermometer
 * mit Ablesung, Zugabe (Becherglas gießt, Pulver vom Uhrglas, Magnesiumband),
 * Gasblasen, Stativ mit Getränkedose über Spiritusbrenner oder Gaskartusche
 * und Bombenkalorimeter.
 *
 * Fotos sind optional (`images` im Lehrplan-Eintrag der Simulation); ohne Foto
 * zeichnen Kern-Bausteine oder diese Datei dasselbe Gerät. Flüssigkeit,
 * Temperatur, Flamme und Pulver sind immer gezeichnet.
 */
import { drawImageFit, formatNumber, roundRect, softShadow, subText, withAlpha } from '../../../sim-core';
import {
  aqueousColor,
  drawBeaker,
  drawBeverageCan,
  drawCalorimeter,
  drawFlame,
  drawFoamCup,
  drawMagneticStirrer,
  drawSpiritBurner,
  drawStirBar,
  drawThermometer,
  fitImageBox,
  FOAM_WINDOW,
  mixColor,
  type ChemTheme,
  type CupInterior,
} from '../../../sim-core/chem';
import type { VesselKey } from './model';
import type { Box, Lang } from './util';

export type Img = HTMLImageElement | null;

/* ------------------------------------------------------------------ */
/* Labortisch                                                          */
/* ------------------------------------------------------------------ */

/** Hintergrund: Wand und Tischplatte ab `base`; mit Foto als Fläche. */
export function drawBench(g: CanvasRenderingContext2D, t: ChemTheme, box: Box, base: number, image: Img): void {
  g.save();
  if (image) {
    g.beginPath();
    g.rect(box.x, box.y, box.w, box.h);
    g.clip();
    drawImageFit(g, image, box, 'cover');
    g.fillStyle = withAlpha(t.bg, t.dark ? 0.35 : 0.2);
    g.fillRect(box.x, box.y, box.w, box.h);
  } else {
    const wall = g.createLinearGradient(0, box.y, 0, base);
    wall.addColorStop(0, mixColor(t.bg, t.muted, t.dark ? 0.05 : 0.03));
    wall.addColorStop(1, mixColor(t.bg, t.muted, t.dark ? 0.12 : 0.08));
    g.fillStyle = wall;
    g.fillRect(box.x, box.y, box.w, base - box.y);
    const top = g.createLinearGradient(0, base, 0, box.y + box.h);
    top.addColorStop(0, mixColor(t.bg, t.muted, t.dark ? 0.32 : 0.22));
    top.addColorStop(1, mixColor(t.bg, t.muted, t.dark ? 0.22 : 0.14));
    g.fillStyle = top;
    g.fillRect(box.x, base, box.w, box.y + box.h - base);
    g.strokeStyle = withAlpha(t.axis, 0.35);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(box.x, base);
    g.lineTo(box.x + box.w, base);
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Thermometer                                                         */
/* ------------------------------------------------------------------ */

/** Thermometer-Foto `thermometer.webp` (Bildpixel): Röhrenmitte, Kugel, Oberkante der Skala. */
export const THERMO_IMAGE = { w: 200, h: 1410, cx: 99.5, bulbY: 1310, bulbR: 100, tubeTop: 60 } as const;

export interface ThermoOptions {
  x: number;
  top: number;
  bottom: number;
  /** Temperatur in °C. */
  T: number;
  min: number;
  max: number;
  image: Img;
}

/** Skala des Thermometers: y zur Temperatur (für Foto und Zeichnung gleich). */
export function thermoScale(o: Pick<ThermoOptions, 'top' | 'bottom' | 'min' | 'max'>): (T: number) => number {
  const H = o.bottom - o.top;
  const y0 = o.bottom - H * 0.13;
  const y1 = o.top + H * 0.06;
  return (T: number) => y0 - ((Math.max(o.min, Math.min(o.max, T)) - o.min) / (o.max - o.min)) * (y0 - y1);
}

/** Schrittweiten der Skala: Striche und Zahlen. */
export function thermoSteps(span: number): { step: number; label: number } {
  if (span <= 6) return { step: 0.5, label: 1 };
  if (span <= 12) return { step: 1, label: 2 };
  if (span <= 30) return { step: 1, label: 5 };
  return { step: 2, label: 10 };
}

/** Glasthermometer (Foto mit gezeichneter Säule oder Kern-Zeichnung) mit Skala. */
export function drawGlassThermometer(g: CanvasRenderingContext2D, t: ChemTheme, lang: Lang, o: ThermoOptions): void {
  const st = thermoSteps(o.max - o.min);
  if (!o.image) {
    drawThermometer(g, { x: o.x, top: o.top, bottom: o.bottom, theme: t, lang, value: o.T, min: o.min, max: o.max, labelStep: st.label, step: st.step, scale: true });
    return;
  }
  const I = THERMO_IMAGE;
  const k = (o.bottom - o.top) / I.h;
  const w = I.w * k;
  g.save();
  g.drawImage(o.image, o.x - I.cx * k, o.top, w, o.bottom - o.top);
  const Y = thermoScale(o);
  const red = t.series[1]!;
  const by = o.top + I.bulbY * k;
  g.fillStyle = withAlpha(red, 0.85);
  g.beginPath();
  g.arc(o.x, by, Math.max(0, I.bulbR * k * 0.72), 0, Math.PI * 2);
  g.fill();
  const cap = Math.max(1.6, w * 0.09);
  g.fillRect(o.x - cap / 2, Y(o.T), cap, by - Y(o.T));
  // Skala rechts neben der Röhre
  const size = Math.max(8, Math.min(10.5, w * 0.5));
  g.strokeStyle = withAlpha(t.text, 0.65);
  g.lineWidth = 1;
  for (let v = Math.ceil(o.min / st.step) * st.step; v <= o.max + 1e-9; v += st.step) {
    const y = Y(v);
    const major = Math.abs(v / st.label - Math.round(v / st.label)) < 1e-9;
    g.beginPath();
    g.moveTo(o.x + w * 0.18, y);
    g.lineTo(o.x + w * (major ? 0.5 : 0.36), y);
    g.stroke();
    if (major) subText(g, formatNumber(v, lang, { decimals: 0 }), o.x + w * 0.55, y, { size, family: t.font, color: t.muted, align: 'left', halo: t.bg, haloWidth: 2 });
  }
  g.restore();
}

/** Ablesung als Schild („ϑ = 21,3 °C“) mit Kasten. */
export function drawReading(g: CanvasRenderingContext2D, t: ChemTheme, lang: Lang, x: number, y: number, T: number, label: string, color?: string): void {
  const text = `${label} = ${formatNumber(T, lang, { decimals: 1 })} °C`;
  g.save();
  g.font = `700 12px ${t.font}`;
  const w = g.measureText(text).width + 18;
  g.restore();
  g.save();
  softShadow(g, t.dark, 6, 2);
  g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.08) : '#ffffff';
  roundRect(g, x - w / 2, y - 12, w, 24, 6);
  g.fill();
  g.restore();
  g.strokeStyle = withAlpha(color ?? t.series[1]!, 0.8);
  g.lineWidth = 1.4;
  roundRect(g, x - w / 2, y - 12, w, 24, 6);
  g.stroke();
  subText(g, text, x, y, { size: 12, family: t.font, weight: 700, color: color ?? t.series[1]!, baseline: 'middle' });
}

/* ------------------------------------------------------------------ */
/* Kalorimetergefäße                                                   */
/* ------------------------------------------------------------------ */

/** Lage der Flüssigkeit im Gefäß (für Rührfisch, Thermometer, Blasen und Lupe). */
export interface LiquidZone {
  cx: number;
  /** Höhe des Spiegels. */
  surface: number;
  bottom: number;
  /** Halbe Breite der Flüssigkeit. */
  hw: number;
  /** Oberkante des Gefäßes (Rand bzw. Deckel). */
  rim: number;
}

/** Dewar-Foto `dewar.webp` (Bildpixel): Öffnung, Boden innen, halbe Innenbreite. */
export const DEWAR_IMAGE = { w: 512, h: 768, cx: 256, top: 120, bottom: 700, hw: 150 } as const;
/** Becherglas-Foto `becherglas.webp` (Bildpixel): Außenkanten der Wände, Rand, Boden. */
export const BEAKER_IMAGE = { w: 816, h: 1000, left: 65, right: 802, top: 2, bottom: 998 } as const;

export interface VesselOptions {
  kind: VesselKey;
  /** Mitte unten (steht auf dem Rührer). */
  cx: number;
  bottom: number;
  /** Höhe des Gefäßes. */
  h: number;
  /** Füllgrad 0 … 1. */
  level: number;
  liquid: string;
  images: { beaker: Img; foam: Img; dewar: Img };
}

/**
 * Kalorimetergefäß zeichnen. Das Dewar-Gefäß ohne Foto kommt aus dem Kern
 * (`drawCalorimeter`, mit eigenem Thermometer: Rückgabe `ownThermometer`).
 */
export function drawCalorimeterVessel(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  lang: Lang,
  o: VesselOptions,
  T: number,
  range: [number, number],
): LiquidZone & { ownThermometer: boolean } {
  const lv = Math.max(0.05, Math.min(1, o.level));
  if (o.kind === 'beaker') {
    const w = o.h * 0.78;
    if (o.images.beaker) {
      // Flüssigkeit zuerst, das Glasfoto liegt darüber
      const B = BEAKER_IMAGE;
      const left = o.cx - w / 2;
      const sx = w / (B.right - B.left);
      const sy = o.h / (B.bottom - B.top);
      const inner = { x: left + w * 0.05, w: w * 0.9, bottom: o.bottom - o.h * 0.04 };
      const surface = inner.bottom - o.h * 0.8 * lv;
      g.fillStyle = withAlpha(o.liquid, 0.8);
      g.fillRect(inner.x, surface, inner.w, inner.bottom - surface);
      g.drawImage(o.images.beaker, left - B.left * sx, o.bottom - o.h - B.top * sy, B.w * sx, B.h * sy);
      return { cx: o.cx, surface, bottom: inner.bottom, hw: inner.w / 2, rim: o.bottom - o.h, ownThermometer: false };
    }
    drawBeaker(g, { x: o.cx, y: o.bottom, h: o.h, theme: t, level: lv, liquid: o.liquid, marks: true, volume: 250, lang });
    return { cx: o.cx, surface: o.bottom - o.h * 0.8 * lv, bottom: o.bottom - 3, hw: w / 2 - 4, rim: o.bottom - o.h, ownThermometer: false };
  }
  if (o.kind === 'foam') {
    const w = (o.h * 512) / 640;
    const c: CupInterior = drawFoamCup(g, { x: o.cx - w / 2, y: o.bottom - o.h, w, h: o.h, theme: t, image: o.images.foam, level: lv, liquid: o.liquid, lid: true });
    const surface = c.bottom - (c.bottom - c.top) * lv;
    const hw = c.topHalfWidth + ((c.bottomHalfWidth - c.topHalfWidth) * (surface - c.top)) / (c.bottom - c.top);
    return { cx: c.cx, surface, bottom: c.bottom, hw: hw * FOAM_WINDOW, rim: c.top - o.h * 0.05, ownThermometer: false };
  }
  // Dewar
  const w = (o.h * DEWAR_IMAGE.w) / DEWAR_IMAGE.h;
  if (o.images.dewar) {
    const f = fitImageBox({ x: o.cx - w / 2, y: o.bottom - o.h, w, h: o.h }, DEWAR_IMAGE.w, DEWAR_IMAGE.h);
    g.drawImage(o.images.dewar, f.x, f.y, f.w, f.h);
    const D = DEWAR_IMAGE;
    const top = f.y + D.top * f.s;
    const bottom = f.y + D.bottom * f.s;
    const hw = D.hw * f.s * 0.8;
    const surface = bottom - (bottom - top) * lv;
    // Schnittfenster mit Flüssigkeit
    g.fillStyle = t.dark ? mixColor(t.bg, '#000000', 0.25) : mixColor(t.bg, t.muted, 0.2);
    roundRect(g, o.cx - hw, top, hw * 2, bottom - top, 8);
    g.fill();
    g.fillStyle = withAlpha(o.liquid, 0.85);
    g.fillRect(o.cx - hw, surface, hw * 2, bottom - surface);
    g.strokeStyle = withAlpha(t.axis, 0.4);
    g.lineWidth = 1;
    roundRect(g, o.cx - hw, top, hw * 2, bottom - top, 8);
    g.stroke();
    return { cx: o.cx, surface, bottom, hw, rim: top, ownThermometer: false };
  }
  const r = drawCalorimeter(g, { x: o.cx, y: o.bottom, w: o.h * 0.62, h: o.h, theme: t, lang, level: lv, liquid: o.liquid, temperature: T, min: range[0], max: range[1] });
  const inner = r.inner;
  const surface = inner.y + inner.h * (1 - lv * 0.95);
  return { cx: o.cx, surface, bottom: inner.y + inner.h, hw: inner.w / 2 - 3, rim: o.bottom - o.h, ownThermometer: true };
}

/** Magnetrührer unter dem Gefäß; gibt die Oberkante der Platte zurück. */
export function drawStirrer(g: CanvasRenderingContext2D, t: ChemTheme, image: Img, x: number, base: number, w: number, on: boolean): number {
  const h = w * 0.5;
  if (image) {
    const f = fitImageBox({ x: x - w / 2, y: base - h, w, h }, 640, 320);
    g.drawImage(image, f.x, f.y, f.w, f.h);
    // Leuchte zeigt, ob der Rührer läuft
    g.fillStyle = on ? t.series[2]! : withAlpha(t.muted, 0.5);
    g.beginPath();
    g.arc(f.x + f.w * 0.5, f.y + f.h * 0.62, Math.max(2, f.w * 0.012), 0, Math.PI * 2);
    g.fill();
    return f.y + f.h * 0.14;
  }
  return drawMagneticStirrer(g, { x, y: base, w, h, theme: t, on }).plateY;
}

/** Rührfisch am Boden der Flüssigkeit (dreht sich, wenn der Rührer läuft). */
export function drawStirBarIn(g: CanvasRenderingContext2D, t: ChemTheme, z: LiquidZone, on: boolean, time: number): void {
  drawStirBar(g, { x: z.cx, y: z.bottom - 2, length: Math.min(z.hw * 0.9, 34), angle: on ? time * 9 : 0.4, theme: t });
}

/* ------------------------------------------------------------------ */
/* Zugabe                                                              */
/* ------------------------------------------------------------------ */

/**
 * Zweites Becherglas mit Lösung: steht zuerst neben dem Kalorimeter, wird beim
 * Gießen gekippt (`pour` 0 … 1: 0 voll und aufrecht, 0,5 halb ausgegossen, 1 leer).
 * Der Ausguss liegt dann über der Öffnung `target`.
 */
export function drawPouringBeaker(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  lang: Lang,
  o: { restX: number; base: number; h: number; target: { x: number; y: number }; pour: number; liquid: string; label: string; done: boolean },
): void {
  const pour = Math.max(0, Math.min(1, o.pour));
  const active = pour > 0 && !o.done;
  const lift = active ? Math.min(1, pour * 4, (1 - pour) * 4 + 0.6) : 0;
  const x = o.restX + (o.target.x + o.h * 0.55 - o.restX) * lift;
  const y = o.base + (o.target.y - o.h * 0.25 - o.base) * lift;
  const angle = active ? -Math.min(1.9, 0.5 + pour * 1.6) * lift : 0;
  const level = o.done ? 0 : 1 - pour;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  drawBeaker(g, { x: 0, y: 0, h: o.h, theme: t, level: level * 0.8, liquid: o.liquid, marks: false, lang });
  g.restore();
  if (active && level > 0.02) {
    // Strahl vom Ausguss in das Kalorimeter
    g.save();
    g.strokeStyle = withAlpha(o.liquid, 0.85);
    g.lineWidth = Math.max(3, o.h * 0.07);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(o.target.x + 4, o.target.y - o.h * 0.35);
    g.quadraticCurveTo(o.target.x, o.target.y - o.h * 0.1, o.target.x - 2, o.target.y + o.h * 0.15);
    g.stroke();
    g.restore();
  }
  if (!active) subText(g, o.label, x, o.base + 13, { size: 10.5, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
}

/**
 * Uhrglas mit Pulver (Feststoff oder Zinkpulver): `amount` 0 … 1 Restmenge,
 * `falling` 0 … 1 lässt Körner in die Öffnung fallen.
 */
export function drawWatchGlass(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  o: { x: number; y: number; w: number; amount: number; powder: string; label: string; falling: number; target: { x: number; y: number }; photo?: Img },
): void {
  const hw = o.w / 2;
  const a = Math.max(0, Math.min(1, o.amount));
  // Foto: Uhrglas samt Probe; beim Ausschütten blasst es mit der Restmenge aus, darunter bleibt das leere Uhrglas
  const photoA = o.photo ? Math.min(1, a * 1.25) : 0;
  g.save();
  // Glasschale (flacher Bogen)
  g.fillStyle = withAlpha(mixColor(t.bg, t.series[5]!, 0.2), 0.6);
  g.strokeStyle = withAlpha(t.axis, 0.55 * (1 - photoA));
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(o.x - hw, o.y - 6);
  g.quadraticCurveTo(o.x, o.y + 8, o.x + hw, o.y - 6);
  g.stroke();
  if (o.photo && photoA > 0.01) {
    const pw = o.w * 1.45;
    const f = fitImageBox({ x: o.x - pw / 2, y: o.y + 6 - pw * 0.8, w: pw, h: pw }, o.photo.width, o.photo.height);
    g.globalAlpha = photoA;
    g.drawImage(o.photo, f.x, f.y, f.w, f.h);
    g.globalAlpha = 1;
  }
  // Pulverhaufen (nur ohne Foto)
  if (!o.photo && a > 0.01) {
    const ph = o.w * 0.22 * Math.sqrt(a);
    const pw = hw * 0.75 * Math.sqrt(a);
    g.fillStyle = o.powder;
    g.beginPath();
    g.moveTo(o.x - pw, o.y);
    g.quadraticCurveTo(o.x, o.y - ph * 2, o.x + pw, o.y);
    g.closePath();
    g.fill();
    g.strokeStyle = withAlpha(t.axis, 0.3);
    g.stroke();
  }
  // Fallende Körner (festes Muster)
  if (o.falling > 0 && o.falling < 1) {
    g.fillStyle = o.powder;
    for (let i = 0; i < 14; i++) {
      const f = (o.falling * 3 + i / 14) % 1;
      const px = o.x + (o.target.x - o.x) * f + Math.sin(i * 2.3) * 5;
      const py = o.y + (o.target.y - o.y) * f * f;
      g.beginPath();
      g.arc(px, py, 1.8, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  subText(g, o.label, o.x, o.y + 15, { size: 10.5, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
}

/** Pulver am Boden (Kupfer aus Zn + Cu²⁺, ungelöster Rest). */
export function drawSediment(g: CanvasRenderingContext2D, z: LiquidZone, color: string, amount: number): void {
  if (amount <= 0.01) return;
  const h = Math.max(2, (z.bottom - z.surface) * 0.08 * Math.min(1, amount));
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(z.cx - z.hw * 0.85, z.bottom);
  g.quadraticCurveTo(z.cx, z.bottom - h * 2, z.cx + z.hw * 0.85, z.bottom);
  g.closePath();
  g.fill();
  g.restore();
}

/** Magnesiumband: hängt über der Öffnung und fällt bei der Zugabe hinein, dann wird es kleiner. */
export function drawRibbon(g: CanvasRenderingContext2D, t: ChemTheme, z: LiquidZone, o: { added: boolean; remaining: number; label: string; restX: number; restY: number; photo?: Img }): void {
  const metal = mixColor(t.muted, '#ffffff', 0.45);
  g.save();
  g.strokeStyle = metal;
  g.lineCap = 'round';
  if (!o.added) {
    if (o.photo) {
      const f = fitImageBox({ x: o.restX - 32, y: o.restY - 50, w: 64, h: 60 }, o.photo.width, o.photo.height);
      g.drawImage(o.photo, f.x, f.y, f.w, f.h);
    } else {
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(o.restX - 22, o.restY);
      g.lineTo(o.restX + 22, o.restY - 6);
      g.stroke();
    }
    subText(g, o.label, o.restX, o.restY + 14, { size: 10.5, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
  } else if (o.remaining > 0.02) {
    const len = 30 * o.remaining;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(z.cx - len / 2, z.bottom - 6);
    g.lineTo(z.cx + len / 2, z.bottom - 9);
    g.stroke();
  }
  g.restore();
}

/** Gasblasen in der Flüssigkeit (Wasserstoff); `rate` 0 … 1. */
export function drawBubbles(g: CanvasRenderingContext2D, t: ChemTheme, z: LiquidZone, rate: number, time: number): void {
  if (rate <= 0.01) return;
  const n = Math.round(4 + 18 * Math.min(1, rate));
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.fillStyle = withAlpha(t.bg, 0.5);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const f = (time * 0.6 + i / n) % 1;
    const x = z.cx + Math.sin(i * 1.7) * z.hw * 0.5 + Math.sin(time * 3 + i) * 2;
    const y = z.bottom - 8 - f * (z.bottom - z.surface - 10);
    const r = 1.5 + (i % 3);
    g.beginPath();
    g.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** Farbe der Lösung im Kalorimeter je Reaktion und Umsatz. */
export function solutionColor(t: ChemTheme, reaction: string, progress: number): string {
  if (reaction === 'zncu') return aqueousColor('blue', 1 - progress, t);
  return aqueousColor('none', 0, t);
}

/* ------------------------------------------------------------------ */
/* Verbrennung: Stativ, Dose, Brenner, Bombe                           */
/* ------------------------------------------------------------------ */

/** Stativ mit Fuß, Stange und Ring (Ring trägt die Dose bei `ringY`). */
export function drawStand(g: CanvasRenderingContext2D, t: ChemTheme, o: { x: number; base: number; top: number; ringX: number; ringY: number; ringW: number }): void {
  const metal = mixColor(t.muted, t.bg, t.dark ? 0.1 : 0.25);
  g.save();
  softShadow(g, t.dark, 6, 2);
  g.fillStyle = mixColor(t.text, t.bg, t.dark ? 0.55 : 0.25);
  roundRect(g, o.x - 30, o.base - 8, 90, 8, 3);
  g.fill();
  g.restore();
  g.save();
  const rod = g.createLinearGradient(o.x - 3, 0, o.x + 3, 0);
  rod.addColorStop(0, mixColor(metal, '#000000', 0.2));
  rod.addColorStop(0.5, mixColor(metal, '#ffffff', 0.5));
  rod.addColorStop(1, mixColor(metal, '#000000', 0.25));
  g.fillStyle = rod;
  g.fillRect(o.x - 3, o.top, 6, o.base - 8 - o.top);
  // Muffe und Arm zum Ring
  g.fillStyle = mixColor(t.text, t.bg, 0.35);
  roundRect(g, o.x - 7, o.ringY - 7, 14, 14, 3);
  g.fill();
  g.strokeStyle = metal;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(o.x + 7, o.ringY);
  g.lineTo(o.ringX - o.ringW / 2, o.ringY);
  g.stroke();
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(o.ringX, o.ringY, o.ringW / 2, Math.max(3, o.ringW * 0.08), 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/** Getränkedose (Kern) mit Ruß und Wasser; gibt den Innenraum zurück. */
export function drawCan(g: CanvasRenderingContext2D, t: ChemTheme, image: Img, o: { cx: number; bottom: number; h: number; level: number; soot: number }): CupInterior {
  const w = (o.h * 384) / 640;
  return drawBeverageCan(g, { x: o.cx - w / 2, y: o.bottom - o.h, w, h: o.h, theme: t, image, level: o.level, liquid: aqueousColor('none', 0, t), soot: o.soot });
}

/** Spiritusbrenner (Kern) mit Flamme; gibt die Flammenspitze zurück. */
export function drawBurner(g: CanvasRenderingContext2D, t: ChemTheme, image: Img, o: { cx: number; bottom: number; h: number; level: number; flame: number; time: number }): number {
  const w = (o.h * 384) / 448;
  return drawSpiritBurner(g, { x: o.cx - w / 2, y: o.bottom - o.h, w, h: o.h, theme: t, image, level: o.level, flame: o.flame, time: o.time, sooty: 0.25 }).flameTop;
}

/** Gaskartusche mit Brennerkopf (Propan), gezeichnet; gibt die Flammenspitze zurück. */
export function drawGasCartridge(g: CanvasRenderingContext2D, t: ChemTheme, o: { cx: number; bottom: number; h: number; flame: number; time: number; image?: CanvasImageSource | null }): number {
  if (o.image) {
    // Foto (384 × 640, Brennerspitze bei 14 px von oben, Flamme aus): Spitze genau dort, wo die gezeichnete Flamme ansetzt
    const tip = o.bottom - o.h * 0.9;
    const ph = (o.h * 0.9) / (1 - 14 / 640);
    const py = tip - (14 / 640) * ph;
    const pw = ph * 0.6;
    g.save();
    softShadow(g, t.dark, 8, 3);
    g.drawImage(o.image, o.cx - pw / 2, py, pw, ph);
    g.restore();
    if (o.flame > 0) drawFlame(g, { x: o.cx, y: tip, h: o.flame, theme: t, time: o.time, sooty: 0.05 });
    return tip - o.flame;
  }
  const w = o.h * 0.62;
  const bodyH = o.h * 0.62;
  g.save();
  softShadow(g, t.dark, 8, 3);
  const body = g.createLinearGradient(o.cx - w / 2, 0, o.cx + w / 2, 0);
  const base = mixColor(t.series[0]!, t.bg, t.dark ? 0.35 : 0.2);
  body.addColorStop(0, mixColor(base, '#000000', 0.25));
  body.addColorStop(0.35, mixColor(base, '#ffffff', 0.35));
  body.addColorStop(1, mixColor(base, '#000000', 0.3));
  g.fillStyle = body;
  roundRect(g, o.cx - w / 2, o.bottom - bodyH, w, bodyH, w * 0.25);
  g.fill();
  g.restore();
  // Ventil und Brennerkopf
  const metal = mixColor(t.muted, '#ffffff', 0.35);
  g.fillStyle = metal;
  roundRect(g, o.cx - w * 0.14, o.bottom - o.h * 0.86, w * 0.28, o.h * 0.26, 3);
  g.fill();
  g.fillStyle = mixColor(t.text, t.bg, 0.3);
  roundRect(g, o.cx - w * 0.22, o.bottom - o.h * 0.9, w * 0.44, o.h * 0.06, 2);
  g.fill();
  const tip = o.bottom - o.h * 0.9;
  if (o.flame > 0) drawFlame(g, { x: o.cx, y: tip, h: o.flame, theme: t, time: o.time, sooty: 0.05 });
  return tip - o.flame;
}

/**
 * Bombenkalorimeter im Schnitt: Wasserbad im Dewar (Kern), darin die
 * Stahlbombe mit Probe und Zünddrähten. `ignited` lässt die Probe aufglühen.
 */
export function drawBombCalorimeter(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  lang: Lang,
  o: { cx: number; bottom: number; h: number; T: number; range: [number, number]; ignited: number; label: string },
): void {
  const r = drawCalorimeter(g, { x: o.cx, y: o.bottom, w: o.h * 0.8, h: o.h, theme: t, lang, level: 0.85, liquid: aqueousColor('none', 0, t), temperature: o.T, min: o.range[0], max: o.range[1] });
  const inner = r.inner;
  const bw = inner.w * 0.42;
  const bh = inner.h * 0.52;
  const bx = inner.x + inner.w * 0.18;
  const by = inner.y + inner.h - bh - 8;
  g.save();
  const steel = g.createLinearGradient(bx, 0, bx + bw, 0);
  const s = mixColor(t.muted, t.bg, 0.2);
  steel.addColorStop(0, mixColor(s, '#000000', 0.3));
  steel.addColorStop(0.4, mixColor(s, '#ffffff', 0.45));
  steel.addColorStop(1, mixColor(s, '#000000', 0.35));
  g.fillStyle = steel;
  roundRect(g, bx, by, bw, bh, 8);
  g.fill();
  g.strokeStyle = withAlpha(t.axis, 0.6);
  g.lineWidth = 1;
  g.stroke();
  // Deckel der Bombe und Zünddrähte nach oben
  g.fillStyle = mixColor(s, '#000000', 0.2);
  roundRect(g, bx - 4, by - 8, bw + 8, 10, 3);
  g.fill();
  g.strokeStyle = t.series[3]!;
  g.lineWidth = 1.5;
  for (const dx of [0.35, 0.65]) {
    g.beginPath();
    g.moveTo(bx + bw * dx, by - 8);
    g.lineTo(bx + bw * dx, o.bottom - o.h - 14);
    g.stroke();
  }
  // Probe im Tiegel (Fenster)
  const px = bx + bw / 2;
  const py = by + bh * 0.62;
  g.fillStyle = withAlpha(t.bg, 0.85);
  roundRect(g, bx + bw * 0.18, by + bh * 0.25, bw * 0.64, bh * 0.55, 5);
  g.fill();
  g.fillStyle = mixColor(t.muted, t.bg, 0.3);
  g.fillRect(px - bw * 0.16, py, bw * 0.32, 5);
  const glow = Math.max(0, Math.min(1, o.ignited));
  if (glow > 0 && glow < 1) {
    const rg = g.createRadialGradient(px, py - 4, 1, px, py - 4, bw * 0.3);
    rg.addColorStop(0, withAlpha('#ffd23f', 0.95 * (1 - glow)));
    rg.addColorStop(1, withAlpha('#ff8c1a', 0));
    g.fillStyle = rg;
    g.beginPath();
    g.arc(px, py - 4, Math.max(0, bw * 0.3), 0, Math.PI * 2);
    g.fill();
  } else if (glow === 0) {
    g.fillStyle = mixColor(t.bg, '#ffffff', 0.6);
    g.beginPath();
    g.arc(px, py - 3, bw * 0.09, Math.PI, 0);
    g.fill();
  }
  g.restore();
  subText(g, o.label, o.cx, o.bottom + 13, { size: 10.5, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
}
