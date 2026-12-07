/**
 * Geräte für Kalorimetrie-Versuche: Styroporbecher mit Deckel (einfaches
 * Kalorimeter), Spiritusbrenner mit Flamme und Getränkedose als Wassergefäß
 * über der Flamme.
 *
 * Wie bei den Messgeräten (`devices.ts`) nimmt jedes Gerät ein optionales Foto
 * (`image`). Die Lage von Öffnung, Docht und Dosenrand im Foto steht in den
 * `*_IMAGE`-Konstanten (Bildpixel). Ohne Foto zeichnet der Baustein dasselbe
 * Gerät in derselben Geometrie. Flüssigkeit (im Schnitt), Flamme und Ruß sind
 * immer gezeichnet, damit sie sich mit dem Versuch ändern.
 */
import { roundRect, softShadow, withAlpha } from '../../draw';
import type { ChemTheme } from './atoms';
import { mixColor } from './colors';
import { fitImageBox, type DeviceImage, type DevicePoint } from './devices';
import { liquidColor } from './lab';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Innenraum eines Gefäßes: Öffnung oben, Boden unten, halbe Breite oben und unten (px). */
export interface CupInterior {
  top: number;
  bottom: number;
  topHalfWidth: number;
  bottomHalfWidth: number;
  cx: number;
}

/** Halbe Innenbreite in Höhe y (linear zwischen Öffnung und Boden). */
export function cupHalfWidth(c: CupInterior, y: number): number {
  const f = Math.max(0, Math.min(1, (y - c.top) / (c.bottom - c.top)));
  return c.topHalfWidth + (c.bottomHalfWidth - c.topHalfWidth) * f;
}

/** Höhe des Flüssigkeitsspiegels für einen Füllgrad 0 … 1 (bezogen auf die Innenhöhe). */
export function cupLevelY(c: CupInterior, level: number): number {
  const lv = Math.max(0, Math.min(1, level));
  return c.bottom - (c.bottom - c.top) * lv;
}

/* ------------------------------------------------------------------ */
/* Styroporbecher                                                      */
/* ------------------------------------------------------------------ */

/**
 * Styroporbecher `styroporbecher.webp` (Bildpixel): Außenrand oben bei y = top
 * mit halber Breite topHW, Boden bei y = bottom mit halber Breite bottomHW;
 * Wandstärke wall. Der Deckel ist nicht im Foto, er wird gezeichnet.
 */
export const FOAM_CUP_IMAGE = { w: 512, h: 640, cx: 256, top: 70, bottom: 620, topHW: 205, bottomHW: 150, wall: 22 } as const;

function foamInterior(f: { x: number; y: number; s: number }): CupInterior {
  const I = FOAM_CUP_IMAGE;
  const s = f.s;
  return {
    cx: f.x + I.cx * s,
    top: f.y + (I.top + I.wall * 0.6) * s,
    bottom: f.y + (I.bottom - I.wall) * s,
    topHalfWidth: (I.topHW - I.wall) * s,
    bottomHalfWidth: (I.bottomHW - I.wall) * s,
  };
}

/** Anteil der Innenbreite, der als Schnittfenster (Flüssigkeit sichtbar) gezeichnet wird. */
export const FOAM_WINDOW = 0.62;

/** Pfad eines Trapezes (Becherform) mit leicht gerundetem Boden. */
function cupPath(g: CanvasRenderingContext2D, cx: number, top: number, bottom: number, topHW: number, bottomHW: number, r: number): void {
  g.beginPath();
  g.moveTo(cx - topHW, top);
  g.lineTo(cx + topHW, top);
  g.lineTo(cx + bottomHW, bottom - r);
  g.quadraticCurveTo(cx + bottomHW, bottom, cx + bottomHW - r, bottom);
  g.lineTo(cx - bottomHW + r, bottom);
  g.quadraticCurveTo(cx - bottomHW, bottom, cx - bottomHW, bottom - r);
  g.closePath();
}

/**
 * Styroporbecher mit Deckel, vorn aufgeschnitten: Man sieht die Flüssigkeit
 * (Füllgrad `level`) im Inneren. `lid` (Standard ja) zeichnet den Deckel mit
 * Loch für Thermometer und Rührer. Gibt den Innenraum zurück.
 */
export function drawFoamCup(
  g: CanvasRenderingContext2D,
  o: Box & { theme: ChemTheme; image?: DeviceImage; level?: number; liquid?: string; lid?: boolean },
): CupInterior {
  const t = o.theme;
  const I = FOAM_CUP_IMAGE;
  const f = fitImageBox(o, I.w, I.h);
  const s = f.s;
  const cx = f.x + I.cx * s;
  const top = f.y + I.top * s;
  const bottom = f.y + I.bottom * s;
  const inner = foamInterior(f);
  g.save();
  if (o.image) g.drawImage(o.image, f.x, f.y, f.w, f.h);
  else {
    // Styropor: fast weiß, matte Körnung
    // Styropor: cremeweiß, auch auf weißem Hintergrund erkennbar
    const foam = t.dark ? mixColor(t.bg, '#efe9da', 0.78) : '#efe9da';
    g.save();
    softShadow(g, t.dark, 10, 4);
    const grad = g.createLinearGradient(cx - I.topHW * s, 0, cx + I.topHW * s, 0);
    grad.addColorStop(0, mixColor(foam, '#000000', 0.16));
    grad.addColorStop(0.35, foam);
    grad.addColorStop(1, mixColor(foam, '#000000', 0.22));
    g.fillStyle = grad;
    cupPath(g, cx, top, bottom, I.topHW * s, I.bottomHW * s, 12 * s);
    g.fill();
    g.restore();
    g.strokeStyle = withAlpha(t.axis, 0.45);
    g.lineWidth = 1;
    cupPath(g, cx, top, bottom, I.topHW * s, I.bottomHW * s, 12 * s);
    g.stroke();
    // Körnung als feine Punkte in festem Raster (kein Zufall: gleiches Bild bei jedem Zeichnen)
    g.fillStyle = withAlpha(t.muted, 0.3);
    for (let j = 0; j < 14; j++) {
      const y = top + ((j + 0.5) / 14) * (bottom - top);
      const hw = I.topHW * s + ((I.bottomHW - I.topHW) * s * (y - top)) / (bottom - top);
      for (let i = -5; i <= 5; i++) {
        const x = cx + ((i + (j % 2) * 0.5) / 5.6) * hw;
        if (Math.abs(x - cx) > hw - 4 * s) continue;
        g.fillRect(x, y, Math.max(1, 3 * s), Math.max(1, 3 * s));
      }
    }
    // Rand oben
    g.fillStyle = mixColor(foam, '#ffffff', 0.4);
    roundRect(g, cx - (I.topHW + 6) * s, top - 6 * s, (I.topHW + 6) * 2 * s, 16 * s, 8 * s);
    g.fill();
    g.stroke();
  }
  // Aufgeschnittener Innenraum: dunkler Hintergrund, Flüssigkeit davor
  g.save();
  const back = t.dark ? mixColor(t.bg, '#000000', 0.25) : mixColor(t.bg, t.muted, 0.18);
  g.fillStyle = back;
  cupPath(g, inner.cx, inner.top, inner.bottom, inner.topHalfWidth * FOAM_WINDOW, inner.bottomHalfWidth * FOAM_WINDOW, 8 * s);
  g.fill();
  const lv = o.level ?? 0.7;
  if (lv > 0) {
    const ly = cupLevelY(inner, lv);
    g.save();
    cupPath(g, inner.cx, inner.top, inner.bottom, inner.topHalfWidth * FOAM_WINDOW, inner.bottomHalfWidth * FOAM_WINDOW, 8 * s);
    g.clip();
    g.fillStyle = withAlpha(o.liquid ?? liquidColor(t), 0.85);
    g.fillRect(inner.cx - inner.topHalfWidth, ly, inner.topHalfWidth * 2, inner.bottom - ly + 2);
    g.strokeStyle = withAlpha(mixColor(o.liquid ?? liquidColor(t), '#ffffff', 0.5), 0.9);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(inner.cx - inner.topHalfWidth, ly);
    g.lineTo(inner.cx + inner.topHalfWidth, ly);
    g.stroke();
    g.restore();
  }
  g.strokeStyle = withAlpha(t.axis, 0.35);
  g.lineWidth = 1;
  cupPath(g, inner.cx, inner.top, inner.bottom, inner.topHalfWidth * FOAM_WINDOW, inner.bottomHalfWidth * FOAM_WINDOW, 8 * s);
  g.stroke();
  g.restore();
  // Deckel mit Loch
  if (o.lid !== false) {
    const lidY = top - 14 * s;
    const lidW = (I.topHW + 14) * 2 * s;
    g.save();
    softShadow(g, t.dark, 6, 2);
    g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.6) : mixColor(t.bg, '#ffffff', 0.7);
    roundRect(g, cx - lidW / 2, lidY, lidW, 18 * s, 6 * s);
    g.fill();
    g.restore();
    g.strokeStyle = withAlpha(t.axis, 0.45);
    g.lineWidth = 1;
    roundRect(g, cx - lidW / 2, lidY, lidW, 18 * s, 6 * s);
    g.stroke();
  }
  g.restore();
  return inner;
}

/* ------------------------------------------------------------------ */
/* Spiritusbrenner und Flamme                                          */
/* ------------------------------------------------------------------ */

/**
 * Spiritusbrenner `spiritusbrenner.webp` (Bildpixel): Glasbehälter mit
 * Metallkappe, Docht oben in der Mitte (wick), Behälterinneres für den
 * Füllstand (tank).
 */
export const SPIRIT_BURNER_IMAGE = { w: 384, h: 448, wick: [192, 92], tank: { x: 60, y: 200, w: 264, h: 220 } } as const;

/**
 * Flamme über einem Docht: blauer Kern, gelber Mantel; `h` ist die Höhe,
 * `time` lässt sie flackern, `sooty` macht sie gelber (unvollständige Verbrennung).
 */
export function drawFlame(g: CanvasRenderingContext2D, o: { x: number; y: number; h: number; theme: ChemTheme; time?: number; sooty?: number }): void {
  if (o.h <= 0) return;
  const t = o.theme;
  const time = o.time ?? 0;
  const flick = 1 + 0.06 * Math.sin(time * 11) + 0.04 * Math.sin(time * 17 + 1);
  const h = o.h * flick;
  const w = o.h * 0.36;
  const sway = Math.sin(time * 7) * w * 0.12;
  const soot = Math.max(0, Math.min(1, o.sooty ?? 0.3));
  const shape = (scale: number) => {
    g.beginPath();
    g.moveTo(o.x - w * scale * 0.5, o.y);
    g.bezierCurveTo(o.x - w * scale * 0.6, o.y - h * scale * 0.45, o.x + sway - w * scale * 0.15, o.y - h * scale * 0.75, o.x + sway, o.y - h * scale);
    g.bezierCurveTo(o.x + sway + w * scale * 0.15, o.y - h * scale * 0.75, o.x + w * scale * 0.6, o.y - h * scale * 0.45, o.x + w * scale * 0.5, o.y);
    g.quadraticCurveTo(o.x, o.y + w * scale * 0.25, o.x - w * scale * 0.5, o.y);
    g.closePath();
  };
  g.save();
  const yellow = mixColor('#ffd23f', '#ff8c1a', 0.3 + soot * 0.4);
  const outer = g.createLinearGradient(0, o.y - h, 0, o.y);
  outer.addColorStop(0, withAlpha(yellow, 0.1));
  outer.addColorStop(0.45, withAlpha(yellow, 0.75));
  outer.addColorStop(1, withAlpha(mixColor(yellow, '#ffffff', 0.3), 0.9));
  g.fillStyle = outer;
  shape(1);
  g.fill();
  const blue = t.dark ? '#5aa9ff' : '#2f6fdc';
  g.fillStyle = withAlpha(blue, 0.75 - soot * 0.35);
  shape(0.42);
  g.fill();
  g.restore();
}

/**
 * Spiritusbrenner mit Füllstand (`level` 0 … 1, Brennstoff farblos) und
 * brennender Flamme (`flame` = Höhe in px, 0 = aus). Gibt den Docht und die
 * Spitze der Flamme zurück.
 */
export function drawSpiritBurner(
  g: CanvasRenderingContext2D,
  o: Box & { theme: ChemTheme; image?: DeviceImage; level?: number; flame?: number; time?: number; sooty?: number },
): { wick: DevicePoint; flameTop: number } {
  const t = o.theme;
  const I = SPIRIT_BURNER_IMAGE;
  const f = fitImageBox(o, I.w, I.h);
  const s = f.s;
  const P = (p: readonly number[]): DevicePoint => ({ x: f.x + p[0]! * s, y: f.y + p[1]! * s });
  const wick = P(I.wick);
  const tank = { x: f.x + I.tank.x * s, y: f.y + I.tank.y * s, w: I.tank.w * s, h: I.tank.h * s };
  g.save();
  if (o.image) g.drawImage(o.image, f.x, f.y, f.w, f.h);
  else {
    // Glasbauch
    g.save();
    softShadow(g, t.dark, 8, 3);
    g.fillStyle = t.dark ? withAlpha(mixColor(t.bg, '#ffffff', 0.25), 0.8) : withAlpha(mixColor(t.bg, t.series[5]!, 0.1), 0.9);
    g.beginPath();
    g.ellipse(f.x + 192 * s, f.y + 320 * s, 150 * s, 115 * s, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    g.strokeStyle = withAlpha(t.axis, 0.55);
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(f.x + 192 * s, f.y + 320 * s, 150 * s, 115 * s, 0, 0, Math.PI * 2);
    g.stroke();
    // Hals und Metallkappe
    const metal = g.createLinearGradient(f.x + 140 * s, 0, f.x + 244 * s, 0);
    metal.addColorStop(0, mixColor(t.muted, '#000000', 0.2));
    metal.addColorStop(0.45, mixColor(t.muted, '#ffffff', 0.55));
    metal.addColorStop(1, mixColor(t.muted, '#000000', 0.25));
    g.fillStyle = metal;
    roundRect(g, f.x + 140 * s, f.y + 150 * s, 104 * s, 66 * s, 8 * s);
    g.fill();
    g.stroke();
    roundRect(g, f.x + 168 * s, f.y + 104 * s, 48 * s, 50 * s, 5 * s);
    g.fill();
    g.stroke();
    // Docht
    g.fillStyle = mixColor(t.text, t.bg, 0.25);
    roundRect(g, f.x + 184 * s, f.y + 88 * s, 16 * s, 20 * s, 3 * s);
    g.fill();
  }
  // Füllstand im Bauch (Brennstoff, leicht bläulich)
  const lv = Math.max(0, Math.min(1, o.level ?? 0.6));
  if (lv > 0) {
    g.save();
    g.beginPath();
    g.ellipse(f.x + 192 * s, f.y + 320 * s, 138 * s, 103 * s, 0, 0, Math.PI * 2);
    g.clip();
    const ly = tank.y + tank.h * (1 - lv);
    g.fillStyle = withAlpha(mixColor(t.series[0]!, t.bg, 0.55), 0.55);
    g.fillRect(tank.x, ly, tank.w, tank.y + tank.h - ly);
    g.strokeStyle = withAlpha(t.series[0]!, 0.6);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(tank.x, ly);
    g.lineTo(tank.x + tank.w, ly);
    g.stroke();
    g.restore();
  }
  const fh = o.flame ?? 0;
  if (fh > 0) drawFlame(g, { x: wick.x, y: wick.y, h: fh, theme: t, time: o.time, sooty: o.sooty });
  g.restore();
  return { wick, flameTop: wick.y - fh };
}

/* ------------------------------------------------------------------ */
/* Getränkedose                                                        */
/* ------------------------------------------------------------------ */

/**
 * Getränkedose `getraenkedose.webp` (Bildpixel), oben offen: Rand bei y = top,
 * Boden bei y = bottom, halbe Breite hw (Zylinder).
 */
export const CAN_IMAGE = { w: 384, h: 640, cx: 192, top: 40, bottom: 610, hw: 150 } as const;

/**
 * Getränkedose als Wassergefäß über der Flamme, vorn aufgeschnitten: Wasser
 * mit Füllgrad `level`, Ruß am Boden (`soot` 0 … 1). Gibt den Innenraum zurück.
 */
export function drawBeverageCan(
  g: CanvasRenderingContext2D,
  o: Box & { theme: ChemTheme; image?: DeviceImage; level?: number; liquid?: string; soot?: number },
): CupInterior {
  const t = o.theme;
  const I = CAN_IMAGE;
  const f = fitImageBox(o, I.w, I.h);
  const s = f.s;
  const cx = f.x + I.cx * s;
  const top = f.y + I.top * s;
  const bottom = f.y + I.bottom * s;
  const hw = I.hw * s;
  const inner: CupInterior = { cx, top: top + 14 * s, bottom: bottom - 26 * s, topHalfWidth: hw - 14 * s, bottomHalfWidth: hw - 14 * s };
  g.save();
  if (o.image) g.drawImage(o.image, f.x, f.y, f.w, f.h);
  else {
    g.save();
    softShadow(g, t.dark, 8, 3);
    const al = g.createLinearGradient(cx - hw, 0, cx + hw, 0);
    const base = t.dark ? mixColor(t.bg, '#ffffff', 0.45) : mixColor(t.bg, t.muted, 0.3);
    al.addColorStop(0, mixColor(base, '#000000', 0.3));
    al.addColorStop(0.3, mixColor(base, '#ffffff', 0.6));
    al.addColorStop(0.55, base);
    al.addColorStop(1, mixColor(base, '#000000', 0.35));
    g.fillStyle = al;
    roundRect(g, cx - hw, top, hw * 2, bottom - top, 18 * s);
    g.fill();
    g.restore();
    // Farbband ohne Aufschrift
    g.fillStyle = withAlpha(t.series[0]!, 0.55);
    g.fillRect(cx - hw, top + (bottom - top) * 0.3, hw * 2, (bottom - top) * 0.32);
    g.strokeStyle = withAlpha(t.axis, 0.5);
    g.lineWidth = 1;
    roundRect(g, cx - hw, top, hw * 2, bottom - top, 18 * s);
    g.stroke();
    // Rand
    g.fillStyle = mixColor(t.muted, '#ffffff', 0.4);
    roundRect(g, cx - hw - 3 * s, top - 6 * s, (hw + 3 * s) * 2, 14 * s, 6 * s);
    g.fill();
    g.stroke();
  }
  // Aufgeschnitten: Wasser
  g.save();
  const win = { x: cx - inner.topHalfWidth * 0.8, y: inner.top, w: inner.topHalfWidth * 1.6, h: inner.bottom - inner.top };
  g.fillStyle = t.dark ? mixColor(t.bg, '#000000', 0.25) : mixColor(t.bg, t.muted, 0.18);
  roundRect(g, win.x, win.y, win.w, win.h, 8 * s);
  g.fill();
  const lv = o.level ?? 0.7;
  if (lv > 0) {
    const ly = cupLevelY(inner, lv);
    g.save();
    roundRect(g, win.x, win.y, win.w, win.h, 8 * s);
    g.clip();
    g.fillStyle = withAlpha(o.liquid ?? liquidColor(t), 0.85);
    g.fillRect(win.x, ly, win.w, win.y + win.h - ly);
    g.restore();
  }
  g.strokeStyle = withAlpha(t.axis, 0.35);
  g.lineWidth = 1;
  roundRect(g, win.x, win.y, win.w, win.h, 8 * s);
  g.stroke();
  g.restore();
  // Ruß am Boden
  const soot = Math.max(0, Math.min(1, o.soot ?? 0));
  if (soot > 0) {
    const rg = g.createRadialGradient(cx, bottom, 2, cx, bottom, hw * 1.1);
    rg.addColorStop(0, withAlpha('#1a1a1a', 0.85 * soot));
    rg.addColorStop(1, withAlpha('#1a1a1a', 0));
    g.fillStyle = rg;
    g.fillRect(cx - hw, bottom - hw * 0.6, hw * 2, hw * 0.6 + 4 * s);
  }
  g.restore();
  return inner;
}
