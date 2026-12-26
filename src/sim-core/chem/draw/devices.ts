/**
 * Elektrische Messgeräte und Hilfsgeräte für Elektrochemie-Versuche:
 * Netzgerät mit Drehknopf, Zeigerinstrument (Strom- oder Spannungsmesser),
 * Digitalwaage, Stoppuhr und Kabel mit wandernden Elektronen.
 *
 * Jedes Gerät nimmt ein optionales Foto (`image`). Die Lage der Anzeigen,
 * Buchsen und Knöpfe im Foto steht in den `*_IMAGE`-Konstanten (Bildpixel),
 * damit gezeichnete Werte genau auf dem Foto sitzen. Ohne Foto zeichnet der
 * Baustein dieselben Teile in derselben Geometrie. Werte, Zeiger und Leuchten
 * sind immer gezeichnet.
 *
 * Die Fotos stammen aus den Physik-Simulationen (Ohmsches Gesetz, Dichte,
 * Messunsicherheit) und werden in den Chemie-Simulationen in den eigenen
 * Bildordner kopiert (Prompts in `docs/BILDER.md`).
 */
import type { Lang } from '../../../i18n/config';
import { roundRect, subText, withAlpha } from '../../draw';
import { formatNumber } from '../../format';
import type { ChemTheme } from './atoms';
import { mixColor } from './colors';
import { drawCable } from './lab';

export type DeviceImage = HTMLImageElement | null;

export interface DevicePoint {
  x: number;
  y: number;
}

/** Anschlussbuchsen eines Geräts. */
export interface PoleTerminals {
  plus: DevicePoint;
  minus: DevicePoint;
}

interface DeviceBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Lage der Teile im Netzgerät-Foto `netzgeraet.webp` (Bildpixel). */
export const POWER_SUPPLY_IMAGE = {
  w: 347,
  h: 251,
  knob: [63, 76],
  knobR: 33,
  display: { x: 134, y: 44, w: 172, h: 68 },
  plus: [152, 163],
  minus: [213, 163],
  ledRed: [152, 210],
  ledGreen: [213, 210],
} as const;

/** Lage des Zifferblatts im Zeigerinstrument-Foto `messgeraet.webp` (Bildpixel). */
export const NEEDLE_METER_IMAGE = { w: 322, h: 321, cx: 161, cy: 161, dialR: 116 } as const;

/** Digitalwaage `digitalwaage.webp`: Anzeigefeld und Waagschale (Bildpixel). */
export const BALANCE_IMAGE = { w: 512, h: 256, display: { x: 125, y: 133, w: 260, h: 61 }, pan: { cx: 256, cy: 52, rx: 140 } } as const;

/** Stoppuhr `stoppuhr.webp`: Anzeigefeld (Bildpixel). */
export const STOPWATCH_IMAGE = { w: 384, h: 448, display: { x: 108, y: 135, w: 172, h: 87 } } as const;

/** Bild in eine Box einpassen (Seitenverhältnis bleibt, zentriert). */
export function fitImageBox(box: DeviceBox, iw: number, ih: number): { x: number; y: number; w: number; h: number; s: number } {
  const s = Math.min(box.w / iw, box.h / ih);
  const w = iw * s;
  const h = ih * s;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h, s };
}

function lcdColor(t: ChemTheme): string {
  return mixColor(t.series[2]!, t.bg, t.dark ? 0.1 : 0.05);
}

/* ------------------------------------------------------------------ */
/* Netzgerät                                                           */
/* ------------------------------------------------------------------ */

/**
 * Netzgerät mit Drehknopf und Anzeige. `fraction` (0–1) dreht den Knopf,
 * `value` steht in der Anzeige (z. B. „6,0 V“), `on` schaltet die grüne Leuchte.
 * Gibt die Buchsen zurück (Plus links, rot; Minus rechts, schwarz).
 */
export function drawPowerSupply(
  g: CanvasRenderingContext2D,
  o: DeviceBox & { theme: ChemTheme; image?: DeviceImage; value: string; fraction: number; on: boolean; label?: string },
): PoleTerminals {
  const t = o.theme;
  const I = POWER_SUPPLY_IMAGE;
  const f = fitImageBox(o, I.w, I.h);
  const s = f.s;
  const P = (p: readonly number[]): DevicePoint => ({ x: f.x + p[0]! * s, y: f.y + p[1]! * s });
  g.save();
  if (o.image) g.drawImage(o.image, f.x, f.y, f.w, f.h);
  else {
    const grad = g.createLinearGradient(f.x, f.y, f.x, f.y + f.h);
    const c = mixColor(t.bg, t.muted, t.dark ? 0.35 : 0.22);
    grad.addColorStop(0, mixColor(c, t.bg, 0.45));
    grad.addColorStop(1, mixColor(c, t.text, 0.12));
    g.fillStyle = grad;
    roundRect(g, f.x, f.y, f.w, f.h, 10 * s);
    g.fill();
    g.strokeStyle = withAlpha(t.axis, 0.5);
    g.lineWidth = 1;
    g.stroke();
    const k = P(I.knob);
    g.fillStyle = mixColor(t.text, t.bg, 0.15);
    g.beginPath();
    g.arc(k.x, k.y, I.knobR * s, 0, Math.PI * 2);
    g.fill();
    const d = I.display;
    g.fillStyle = mixColor(t.text, t.bg, 0.1);
    roundRect(g, f.x + d.x * s, f.y + d.y * s, d.w * s, d.h * s, 4 * s);
    g.fill();
    for (const [p, col] of [[I.plus, t.series[1]!], [I.minus, t.text]] as const) {
      const q = P(p);
      g.fillStyle = col;
      g.beginPath();
      g.arc(q.x, q.y, 11 * s, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Strich auf dem Knopf (−135° … +135°)
  const k = P(I.knob);
  const a = -Math.PI / 2 + (Math.max(0, Math.min(1, o.fraction)) - 0.5) * Math.PI * 1.5;
  const r = I.knobR * s;
  g.strokeStyle = mixColor(t.bg, t.text, 0.05);
  g.lineWidth = Math.max(2, 4 * s);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(k.x + Math.cos(a) * r * 0.25, k.y + Math.sin(a) * r * 0.25);
  g.lineTo(k.x + Math.cos(a) * r * 0.85, k.y + Math.sin(a) * r * 0.85);
  g.stroke();
  const d = I.display;
  subText(g, o.value, f.x + (d.x + d.w - 10) * s, f.y + (d.y + d.h / 2) * s, { size: Math.max(10, d.h * s * 0.55), family: t.font, weight: 700, color: lcdColor(t), align: 'right', baseline: 'middle' });
  const green = P(I.ledGreen);
  g.fillStyle = o.on ? t.series[2]! : withAlpha(t.muted, 0.5);
  g.beginPath();
  g.arc(green.x, green.y, 6 * s, 0, Math.PI * 2);
  g.fill();
  if (o.label) subText(g, o.label, f.x + f.w / 2, f.y + f.h + 11, { size: 11, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
  g.restore();
  return { plus: P(I.plus), minus: P(I.minus) };
}

/* ------------------------------------------------------------------ */
/* Zeigerinstrument                                                    */
/* ------------------------------------------------------------------ */

/** Winkel des Zeigers für den Wert `v` bei Vollausschlag `max` (Skala ±62° um die Senkrechte, bis 4 % über `max`). */
export function needleAngle(v: number, max: number): number {
  const span = (62 * Math.PI) / 180;
  const f = max > 0 ? Math.max(0, Math.min(1.04, v / max)) : 0;
  return -Math.PI / 2 + (f * 2 - 1) * span;
}

/**
 * Zeigerinstrument mit Skala 0 … `max` (zehn Teilstriche) und Einheit.
 * Über `max` steht der Zeiger am Anschlag. `hideValue` zeigt „?“ statt des
 * Zeigers. Gibt die Buchsen unter dem Zifferblatt zurück.
 */
export function drawNeedleMeter(
  g: CanvasRenderingContext2D,
  o: DeviceBox & { theme: ChemTheme; image?: DeviceImage; value: number | null; max: number; unit: string; lang: Lang; hideValue?: boolean; label?: string },
): PoleTerminals {
  const t = o.theme;
  const I = NEEDLE_METER_IMAGE;
  const f = fitImageBox(o, I.w, I.h);
  const s = f.s;
  const cx = f.x + I.cx * s;
  const cy = f.y + I.cy * s;
  const R = I.dialR * s;
  g.save();
  if (o.image) g.drawImage(o.image, f.x, f.y, f.w, f.h);
  else {
    g.fillStyle = mixColor(t.text, t.bg, t.dark ? 0.55 : 0.12);
    roundRect(g, f.x, f.y, f.w, f.h, 14 * s);
    g.fill();
    g.fillStyle = t.dark ? mixColor(t.bg, t.text, 0.85) : t.bg;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fill();
  }
  const ink = t.dark ? t.bg : t.text;
  const span = (62 * Math.PI) / 180;
  g.strokeStyle = ink;
  g.lineWidth = Math.max(1, 1.6 * s);
  g.beginPath();
  g.arc(cx, cy, R * 0.78, -Math.PI / 2 - span, -Math.PI / 2 + span);
  g.stroke();
  // So viele Nachkommastellen, dass die Zahl in der Skalenmitte stimmt (0,25 statt 0,3)
  const digits = [0, 1, 2].find((d) => Math.abs(Math.round((o.max / 2) * 10 ** d) - (o.max / 2) * 10 ** d) < 1e-6) ?? 3;
  for (let i = 0; i <= 10; i++) {
    const v = (o.max * i) / 10;
    const a = needleAngle(v, o.max);
    const long = i % 5 === 0;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78);
    g.lineTo(cx + Math.cos(a) * R * (long ? 0.62 : 0.7), cy + Math.sin(a) * R * (long ? 0.62 : 0.7));
    g.stroke();
    if (long) subText(g, formatNumber(v, o.lang, { decimals: i === 0 ? 0 : digits }), cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92, { size: Math.max(8, R * 0.15), family: t.font, weight: 600, color: ink, baseline: 'middle' });
  }
  subText(g, o.unit, cx, cy - R * 0.32, { size: Math.max(9, R * 0.2), family: t.font, weight: 700, color: ink, baseline: 'middle' });
  if (o.hideValue) subText(g, '?', cx, cy - R * 0.62, { size: Math.max(10, R * 0.3), family: t.font, weight: 700, color: t.series[1]!, baseline: 'middle' });
  else if (o.value !== null) {
    const a = needleAngle(o.value, o.max);
    g.strokeStyle = t.series[1]!;
    g.lineWidth = Math.max(1.4, 2.4 * s);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * R * 0.84, cy + Math.sin(a) * R * 0.84);
    g.stroke();
  }
  g.fillStyle = ink;
  g.beginPath();
  g.arc(cx, cy, Math.max(2, 5 * s), 0, Math.PI * 2);
  g.fill();
  const by = f.y + f.h * 0.9;
  const br = Math.max(3, 9 * s);
  const plus = { x: f.x + f.w * 0.68, y: by };
  const minus = { x: f.x + f.w * 0.32, y: by };
  for (const [p, col] of [[plus, t.series[1]!], [minus, t.text]] as const) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(p.x, p.y, br, 0, Math.PI * 2);
    g.fill();
  }
  if (o.label) subText(g, o.label, f.x + f.w / 2, f.y + f.h + 11, { size: 11, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
  g.restore();
  return { plus, minus };
}

/* ------------------------------------------------------------------ */
/* Digitalwaage                                                        */
/* ------------------------------------------------------------------ */

/**
 * Digitalwaage mit Anzeige. `value` ist der fertig formatierte Wert (z. B.
 * „25,432 g“) oder leer. Gibt die Mitte der Waagschale zurück: Dort steht
 * der Boden eines aufgelegten Gegenstands.
 */
export function drawDigitalBalance(
  g: CanvasRenderingContext2D,
  o: DeviceBox & { theme: ChemTheme; image?: DeviceImage; value: string; label?: string },
): { pan: DevicePoint; panWidth: number } {
  const t = o.theme;
  const I = BALANCE_IMAGE;
  const f = fitImageBox(o, I.w, I.h);
  const s = f.s;
  g.save();
  if (o.image) g.drawImage(o.image, f.x, f.y, f.w, f.h);
  else {
    // Gehäuse (trapezförmig von vorn), Füße und Schale
    const body = mixColor(t.bg, t.muted, t.dark ? 0.3 : 0.12);
    g.fillStyle = mixColor(t.text, t.bg, 0.3);
    g.fillRect(f.x + 70 * s, f.y + 228 * s, 50 * s, 20 * s);
    g.fillRect(f.x + 392 * s, f.y + 228 * s, 50 * s, 20 * s);
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(f.x + 100 * s, f.y + 40 * s);
    g.lineTo(f.x + 412 * s, f.y + 40 * s);
    g.lineTo(f.x + 456 * s, f.y + 232 * s);
    g.lineTo(f.x + 56 * s, f.y + 232 * s);
    g.closePath();
    g.fill();
    g.strokeStyle = withAlpha(t.axis, 0.45);
    g.lineWidth = 1;
    g.stroke();
    const p = I.pan;
    const grad = g.createLinearGradient(f.x + (p.cx - p.rx) * s, 0, f.x + (p.cx + p.rx) * s, 0);
    grad.addColorStop(0, mixColor(t.muted, t.bg, 0.2));
    grad.addColorStop(0.5, mixColor(t.muted, t.bg, 0.65));
    grad.addColorStop(1, mixColor(t.muted, t.bg, 0.25));
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(f.x + p.cx * s, f.y + p.cy * s, p.rx * s, 38 * s, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    const d = I.display;
    g.fillStyle = mixColor(t.text, t.bg, 0.08);
    roundRect(g, f.x + d.x * s, f.y + d.y * s, d.w * s, d.h * s, 3 * s);
    g.fill();
  }
  const d = I.display;
  if (o.value) subText(g, o.value, f.x + (d.x + d.w - 14) * s, f.y + (d.y + d.h / 2) * s, { size: Math.max(10, d.h * s * 0.55), family: t.font, weight: 700, color: lcdColor(t), align: 'right', baseline: 'middle' });
  if (o.label) subText(g, o.label, f.x + f.w / 2, f.y + f.h + 11, { size: 11, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
  g.restore();
  return { pan: { x: f.x + I.pan.cx * s, y: f.y + I.pan.cy * s }, panWidth: 2 * I.pan.rx * s };
}

/* ------------------------------------------------------------------ */
/* Stoppuhr                                                            */
/* ------------------------------------------------------------------ */

/** Zeit für eine Stoppuhr-Anzeige: „m:ss“ bis eine Stunde, darüber „h:mm:ss“. */
export function stopwatchText(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${two(m)}:${two(sec)}` : `${m}:${two(sec)}`;
}

/** Stoppuhr mit Anzeige (`seconds`); `running` lässt einen Punkt blinken. */
export function drawStopwatch(
  g: CanvasRenderingContext2D,
  o: DeviceBox & { theme: ChemTheme; image?: DeviceImage; seconds: number; running: boolean; time?: number; label?: string },
): void {
  const t = o.theme;
  const I = STOPWATCH_IMAGE;
  const f = fitImageBox(o, I.w, I.h);
  const s = f.s;
  g.save();
  if (o.image) g.drawImage(o.image, f.x, f.y, f.w, f.h);
  else {
    const body = mixColor(t.text, t.bg, t.dark ? 0.6 : 0.15);
    g.fillStyle = body;
    g.beginPath();
    g.ellipse(f.x + 192 * s, f.y + 190 * s, 150 * s, 160 * s, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = t.series[1]!;
    roundRect(g, f.x + 160 * s, f.y + 16 * s, 64 * s, 26 * s, 6 * s);
    g.fill();
    const d = I.display;
    g.fillStyle = mixColor(t.bg, t.series[2]!, 0.12);
    roundRect(g, f.x + d.x * s, f.y + d.y * s, d.w * s, d.h * s, 10 * s);
    g.fill();
  }
  const d = I.display;
  const ink = '#1f2a1f';
  subText(g, stopwatchText(o.seconds), f.x + (d.x + d.w / 2) * s, f.y + (d.y + d.h / 2) * s, { size: Math.max(10, d.h * s * 0.5), family: t.font, weight: 700, color: ink, baseline: 'middle' });
  if (o.running && Math.floor((o.time ?? 0) * 2) % 2 === 0) {
    g.fillStyle = ink;
    g.beginPath();
    g.arc(f.x + (d.x + 14) * s, f.y + (d.y + 14) * s, Math.max(1.5, 5 * s), 0, Math.PI * 2);
    g.fill();
  }
  if (o.label) subText(g, o.label, f.x + f.w / 2, f.y + f.h + 11, { size: 11, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Kabel mit Elektronen                                                */
/* ------------------------------------------------------------------ */

/** Punkt auf dem Kabel (kubische Bézierkurve wie `drawCable`) bei s = 0 … 1. */
export function cablePoint(a: DevicePoint, b: DevicePoint, sag: number, s: number): DevicePoint {
  const u = 1 - s;
  return {
    x: u * u * u * a.x + 3 * u * u * s * a.x + 3 * u * s * s * b.x + s * s * s * b.x,
    y: u * u * u * a.y + 3 * u * u * s * (a.y + sag) + 3 * u * s * s * (b.y + sag) + s * s * s * b.y,
  };
}

/**
 * Kabel von `a` nach `b` (Durchhang `sag`). Mit `electrons` wandern kleine
 * Elektronen von a nach b (`dir` −1: von b nach a); `phase` (0–1) verschiebt sie.
 */
export function drawCurrentCable(
  g: CanvasRenderingContext2D,
  a: DevicePoint,
  b: DevicePoint,
  o: { color: string; theme: ChemTheme; sag?: number; electrons?: boolean; phase?: number; dir?: 1 | -1; count?: number },
): void {
  const sag = o.sag ?? 20;
  drawCable(g, a.x, a.y, b.x, b.y, o.color, sag);
  if (!o.electrons) return;
  const t = o.theme;
  const n = o.count ?? 6;
  g.save();
  for (let i = 0; i < n; i++) {
    let s = ((((o.phase ?? 0) + i / n) % 1) + 1) % 1;
    if (o.dir === -1) s = 1 - s;
    const p = cablePoint(a, b, sag, s);
    g.fillStyle = t.series[4] ?? t.series[0]!;
    g.beginPath();
    g.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
    g.fill();
    subText(g, '−', p.x, p.y - 0.5, { size: 7, family: t.font, weight: 800, color: t.bg, baseline: 'middle' });
  }
  g.restore();
}
