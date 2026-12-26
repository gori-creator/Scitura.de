/**
 * Geräte der Elektrolyse: Labortisch, Netzgerät, Strommesser (Zeiger),
 * U-Rohr mit Elektroden, Hofmann-Apparat und Raffinationswanne.
 *
 * Fotos (Labortisch, Netzgerät, Zeigerinstrument, Elektroden) werden benutzt,
 * wenn sie da sind; sonst zeichnet dieses Modul dieselben Teile. Alles, was
 * sich ändert (Belag, Bläschen, Gase, Schlieren, Indikatorfarben, Gasvolumen,
 * Zeiger, Anzeige, Anodenschlamm), ist immer gezeichnet.
 */
import { drawArrowHead, formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawCable, drawElectrode, drawLabelPill, glassColors, liquidColor, metalSurfaceColor, mixColor, type ChemTheme, type IndicatorPalette } from '../../../sim-core/chem';
import type { Box, Lang } from './util';

export type Img = HTMLImageElement | null;

export interface ApparatusImages {
  bench: Img;
  supply: Img;
  meter: Img;
  graphite: Img;
  pt: Img;
  cu: Img;
  /** Foto der leeren Glaswanne (`wanne.webp`) */
  wanne?: Img;
}

/** Lage der Teile im Netzgerät-Foto (Bildpixel), wie in der Simulation „Ohmsches Gesetz“. */
export const SUPPLY_IMG = { w: 347, h: 251, knob: [63, 76], knobR: 33, display: { x: 134, y: 44, w: 172, h: 68 }, plus: [152, 163], minus: [213, 163], ledRed: [152, 210], ledGreen: [213, 210] } as const;
/** Lage des Zifferblatts im Zeigerinstrument-Foto (Bildpixel). */
export const METER_IMG = { w: 322, h: 321, cx: 161, cy: 161, dialR: 116 } as const;

/** Kleine, wiederholbare Pseudozufallszahl 0 … 1 (für Bläschen und Kristalle). */
export function hash01(n: number): number {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/* ------------------------------------------------------------------ */
/* Labortisch                                                          */
/* ------------------------------------------------------------------ */

export function drawBench(g: CanvasRenderingContext2D, o: Box & { theme: ChemTheme; image: Img }, base: number): void {
  const t = o.theme;
  const img = o.image;
  if (img) {
    g.save();
    g.beginPath();
    g.rect(o.x, o.y, o.w, o.h);
    g.clip();
    const scale = Math.max(o.w / img.width, (o.h * 1.05) / img.height);
    const iw = img.width * scale;
    const ih = img.height * scale;
    const top = Math.min(o.y, base + ih * 0.06 - ih * 0.75);
    g.globalAlpha = t.dark ? 0.55 : 0.9;
    g.drawImage(img, o.x + (o.w - iw) / 2, top, iw, ih);
    g.restore();
    return;
  }
  g.save();
  const top = base - 4;
  const grad = g.createLinearGradient(0, top, 0, o.y + o.h);
  const desk = mixColor(t.bg, t.muted, t.dark ? 0.2 : 0.12);
  grad.addColorStop(0, mixColor(desk, t.bg, 0.4));
  grad.addColorStop(1, desk);
  g.fillStyle = grad;
  g.fillRect(o.x, top, o.w, o.y + o.h - top);
  g.strokeStyle = withAlpha(t.axis, 0.35);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(o.x, top + 0.5);
  g.lineTo(o.x + o.w, top + 0.5);
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Netzgerät                                                           */
/* ------------------------------------------------------------------ */

export interface Terminals {
  plus: { x: number; y: number };
  minus: { x: number; y: number };
}

/**
 * Netzgerät mit Drehknopf und Anzeige. `fraction` (0–1) dreht den Knopf,
 * `value` steht in der Anzeige (z. B. „6,0 V“), `on` schaltet die grüne Leuchte.
 */
export function drawSupply(g: CanvasRenderingContext2D, o: Box & { theme: ChemTheme; image: Img; value: string; fraction: number; on: boolean; label?: string }): Terminals {
  const t = o.theme;
  const img = o.image;
  const s = Math.min(o.w / SUPPLY_IMG.w, o.h / SUPPLY_IMG.h);
  const iw = SUPPLY_IMG.w * s;
  const ih = SUPPLY_IMG.h * s;
  const x0 = o.x + (o.w - iw) / 2;
  const y0 = o.y + (o.h - ih) / 2;
  const P = (p: readonly [number, number] | readonly number[]) => ({ x: x0 + p[0]! * s, y: y0 + p[1]! * s });
  g.save();
  if (img) g.drawImage(img, x0, y0, iw, ih);
  else {
    // Gehäuse
    const grad = g.createLinearGradient(x0, y0, x0, y0 + ih);
    const c = mixColor(t.bg, t.muted, t.dark ? 0.35 : 0.22);
    grad.addColorStop(0, mixColor(c, t.bg, 0.45));
    grad.addColorStop(1, mixColor(c, t.text, 0.12));
    g.fillStyle = grad;
    roundRect(g, x0, y0, iw, ih, 10 * s);
    g.fill();
    g.strokeStyle = withAlpha(t.axis, 0.5);
    g.lineWidth = 1;
    g.stroke();
    // Drehknopf
    const k = P(SUPPLY_IMG.knob);
    g.fillStyle = mixColor(t.text, t.bg, 0.15);
    g.beginPath();
    g.arc(k.x, k.y, SUPPLY_IMG.knobR * s, 0, Math.PI * 2);
    g.fill();
    // Anzeige
    const d = SUPPLY_IMG.display;
    g.fillStyle = mixColor(t.text, t.bg, 0.1);
    roundRect(g, x0 + d.x * s, y0 + d.y * s, d.w * s, d.h * s, 4 * s);
    g.fill();
    // Buchsen
    for (const [p, col] of [[SUPPLY_IMG.plus, t.series[1]!], [SUPPLY_IMG.minus, t.text]] as const) {
      const q = P(p);
      g.fillStyle = col;
      g.beginPath();
      g.arc(q.x, q.y, 11 * s, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Strich auf dem Knopf (−135° … +135°)
  const k = P(SUPPLY_IMG.knob);
  const a = -Math.PI / 2 + (Math.max(0, Math.min(1, o.fraction)) - 0.5) * Math.PI * 1.5;
  const r = SUPPLY_IMG.knobR * s;
  g.strokeStyle = mixColor(t.bg, t.text, 0.05);
  g.lineWidth = Math.max(2, 4 * s);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(k.x + Math.cos(a) * r * 0.25, k.y + Math.sin(a) * r * 0.25);
  g.lineTo(k.x + Math.cos(a) * r * 0.85, k.y + Math.sin(a) * r * 0.85);
  g.stroke();
  // Anzeige
  const d = SUPPLY_IMG.display;
  const lcd = mixColor(t.series[2]!, t.bg, t.dark ? 0.1 : 0.05);
  subText(g, o.value, x0 + (d.x + d.w - 10) * s, y0 + (d.y + d.h / 2) * s, { size: Math.max(10, d.h * s * 0.55), family: t.font, weight: 700, color: lcd, align: 'right', baseline: 'middle' });
  // Leuchten
  const green = P(SUPPLY_IMG.ledGreen);
  g.fillStyle = o.on ? t.series[2]! : withAlpha(t.muted, 0.5);
  g.beginPath();
  g.arc(green.x, green.y, 6 * s, 0, Math.PI * 2);
  g.fill();
  if (o.label) subText(g, o.label, x0 + iw / 2, y0 + ih + 11, { size: 11, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
  g.restore();
  return { plus: P(SUPPLY_IMG.plus), minus: P(SUPPLY_IMG.minus) };
}

/* ------------------------------------------------------------------ */
/* Strommesser mit Zeiger                                              */
/* ------------------------------------------------------------------ */

/**
 * Zeigerinstrument. Skala 0 … `max` mit Teilstrichen, Zeiger bei `value`
 * (über `max`: am Anschlag). Gibt die Buchsen (unten) zurück.
 */
export function drawNeedleMeter(g: CanvasRenderingContext2D, o: Box & { theme: ChemTheme; image: Img; value: number | null; max: number; unit: string; lang: Lang; hideValue?: boolean }): Terminals {
  const t = o.theme;
  const s = Math.min(o.w / METER_IMG.w, o.h / METER_IMG.h);
  const iw = METER_IMG.w * s;
  const ih = METER_IMG.h * s;
  const x0 = o.x + (o.w - iw) / 2;
  const y0 = o.y + (o.h - ih) / 2;
  const cx = x0 + METER_IMG.cx * s;
  const cy = y0 + METER_IMG.cy * s;
  const R = METER_IMG.dialR * s;
  g.save();
  if (o.image) g.drawImage(o.image, x0, y0, iw, ih);
  else {
    g.fillStyle = mixColor(t.text, t.bg, t.dark ? 0.55 : 0.12);
    roundRect(g, x0, y0, iw, ih, 14 * s);
    g.fill();
    g.fillStyle = t.dark ? mixColor(t.bg, t.text, 0.85) : t.bg;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fill();
  }
  const dialText = mixColor(t.text, t.bg, t.dark ? 0.9 : 0);
  const ink = t.dark ? t.bg : t.text;
  // Skala von −62° bis +62° um die Senkrechte
  const span = (62 * Math.PI) / 180;
  const angle = (v: number) => -Math.PI / 2 + (Math.max(0, Math.min(1.04, v / o.max)) * 2 - 1) * span;
  g.strokeStyle = ink;
  g.lineWidth = Math.max(1, 1.6 * s);
  g.beginPath();
  g.arc(cx, cy, R * 0.78, -Math.PI / 2 - span, -Math.PI / 2 + span);
  g.stroke();
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const a = angle((o.max * i) / steps);
    const long = i % 5 === 0;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78);
    g.lineTo(cx + Math.cos(a) * R * (long ? 0.62 : 0.7), cy + Math.sin(a) * R * (long ? 0.62 : 0.7));
    g.stroke();
    if (long) {
      const v = (o.max * i) / steps;
      subText(g, formatNumber(v, o.lang, { decimals: 2 }), cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92, { size: Math.max(11, R * 0.15), family: t.font, weight: 600, color: ink, baseline: 'middle' });
    }
  }
  subText(g, o.unit, cx, cy - R * 0.32, { size: Math.max(9, R * 0.2), family: t.font, weight: 700, color: ink, baseline: 'middle' });
  if (o.value !== null && !o.hideValue) {
    const a = angle(o.value);
    g.strokeStyle = t.series[1]!;
    g.lineWidth = Math.max(1.4, 2.4 * s);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * R * 0.84, cy + Math.sin(a) * R * 0.84);
    g.stroke();
  } else if (o.hideValue) {
    subText(g, '?', cx, cy - R * 0.62, { size: Math.max(10, R * 0.3), family: t.font, weight: 700, color: t.series[1]!, baseline: 'middle' });
  }
  g.fillStyle = ink;
  g.beginPath();
  g.arc(cx, cy, Math.max(2, 5 * s), 0, Math.PI * 2);
  g.fill();
  void dialText;
  // Buchsen unter dem Zifferblatt (gezeichnet, Bildvorgabe)
  const by = y0 + ih * 0.9;
  const br = Math.max(3, 9 * s);
  const plus = { x: x0 + iw * 0.68, y: by };
  const minus = { x: x0 + iw * 0.32, y: by };
  for (const [p, col] of [[plus, t.series[1]!], [minus, t.text]] as const) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(p.x, p.y, br, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  return { plus, minus };
}

/* ------------------------------------------------------------------ */
/* Elektroden                                                          */
/* ------------------------------------------------------------------ */

export type ElectrodeKind = 'graphite' | 'pt' | 'cu' | 'raw';

/** Farbe des Elektrodenwerkstoffs (für die gezeichnete Ersatzgrafik). */
export function electrodeColor(kind: ElectrodeKind, t: ChemTheme): string {
  if (kind === 'graphite') return mixColor(t.text, t.bg, t.dark ? 0.45 : 0.25);
  if (kind === 'pt') return metalSurfaceColor('Pt', t);
  if (kind === 'raw') return mixColor(metalSurfaceColor('Cu', t), t.text, 0.3);
  return metalSurfaceColor('Cu', t);
}

/** Elektrode (Stab oder Blech) von `top` bis `bottom`, Foto oder Zeichnung. */
export function drawRod(g: CanvasRenderingContext2D, o: { x: number; top: number; bottom: number; w: number; kind: ElectrodeKind; theme: ChemTheme; image: Img }): void {
  const t = o.theme;
  if (o.image && o.kind !== 'raw') {
    g.save();
    g.drawImage(o.image, o.x - o.w / 2, o.top, o.w, o.bottom - o.top);
    g.restore();
    return;
  }
  drawElectrode(g, { x: o.x, top: o.top, bottom: o.bottom, w: o.w, color: electrodeColor(o.kind, t), theme: t });
  if (o.kind === 'raw') {
    // Rohkupfer: dunkle Einschlüsse
    g.save();
    for (let i = 0; i < 14; i++) {
      const yy = o.top + (o.bottom - o.top) * (0.1 + 0.85 * hash01(i * 3.1));
      const xx = o.x - o.w / 2 + o.w * (0.15 + 0.7 * hash01(i * 7.7));
      g.fillStyle = withAlpha(t.text, 0.35);
      g.beginPath();
      g.arc(xx, yy, Math.max(1, o.w * 0.06), 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
}

/** Belag auf der Elektrode: Kupfer (glatt, rotbraun) oder Zink (graue Kristalle). */
export function drawDeposit(g: CanvasRenderingContext2D, o: { x: number; top: number; bottom: number; w: number; amount: number; metal: 'Cu' | 'Zn'; theme: ChemTheme }): void {
  const a = Math.max(0, Math.min(1, o.amount));
  if (a <= 0.001) return;
  const t = o.theme;
  const col = metalSurfaceColor(o.metal, t);
  g.save();
  if (o.metal === 'Cu') {
    const th = 1 + a * o.w * 0.35;
    g.fillStyle = withAlpha(col, 0.35 + 0.6 * a);
    roundRect(g, o.x - o.w / 2 - th, o.top, o.w + 2 * th, o.bottom - o.top + th, th);
    g.fill();
  } else {
    // Zink: nadelige Kristalle wachsen von der Elektrode weg
    const n = Math.round(6 + a * 22);
    g.strokeStyle = mixColor(col, t.text, 0.15);
    g.lineWidth = 1.4;
    for (let i = 0; i < n; i++) {
      const yy = o.top + (o.bottom - o.top) * hash01(i * 5.3 + 1);
      const side = i % 2 === 0 ? -1 : 1;
      const len = (3 + 10 * hash01(i * 2.7)) * a * (o.w / 10);
      const x1 = o.x + (side * o.w) / 2;
      const ang = side * (0.25 + 0.5 * hash01(i * 9.1)) - (side < 0 ? Math.PI : 0);
      g.beginPath();
      g.moveTo(x1, yy);
      g.lineTo(x1 + Math.cos(ang) * len * side * side, yy + Math.sin(ang) * len * 0.4);
      g.stroke();
    }
    g.fillStyle = withAlpha(col, 0.3 + 0.5 * a);
    g.fillRect(o.x - o.w / 2 - 1, o.top, o.w + 2, o.bottom - o.top);
  }
  g.restore();
}

/** Aufsteigende Gasbläschen an einer Elektrode; `rate` 0–1, `time` in s. */
export function drawBubbles(g: CanvasRenderingContext2D, o: { x: number; w: number; from: number; to: number; rate: number; time: number; theme: ChemTheme; seed: number; color?: string }): void {
  if (o.rate <= 0.001) return;
  const t = o.theme;
  const n = Math.round(4 + 20 * Math.min(1, o.rate));
  const speed = 26 + 30 * Math.min(1, o.rate);
  const span = o.from - o.to;
  g.save();
  g.strokeStyle = withAlpha(o.color ?? t.text, t.dark ? 0.75 : 0.55);
  g.fillStyle = withAlpha(t.bg, 0.35);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const phase = hash01(o.seed * 31 + i);
    const y = o.from - ((o.time * speed + phase * span) % span);
    const wob = Math.sin(o.time * 4 + i) * 1.5;
    const x = o.x + (hash01(o.seed * 17 + i * 3) - 0.5) * o.w * 1.6 + wob;
    const r = 1.4 + 2.2 * hash01(o.seed * 13 + i * 7);
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* U-Rohr                                                              */
/* ------------------------------------------------------------------ */

export interface UTubeLayout {
  /** Mitten der beiden Schenkel. */
  left: number;
  right: number;
  top: number;
  /** Unterkante der geraden Schenkel (Beginn des Bogens). */
  bendTop: number;
  /** Tiefster Punkt innen. */
  bottom: number;
  /** Innenweite eines Schenkels. */
  arm: number;
  /** Flüssigkeitsspiegel. */
  level: number;
}

export function uTubeLayout(o: Box): UTubeLayout {
  const arm = Math.max(16, Math.min(o.w * 0.16, 48));
  const d = Math.max(arm * 1.6, o.w * 0.42);
  const cx = o.x + o.w / 2;
  const r = d / 2;
  const top = o.y;
  const bottom = o.y + o.h;
  const bendTop = bottom - r;
  return { left: cx - r, right: cx + r, top, bendTop, bottom, arm, level: top + (bendTop - top) * 0.12 };
}

/** Pfad durch die Mitte des U-Rohrs (für Glas und Füllung als dicke Linie). */
function uPath(u: UTubeLayout): Path2D {
  const p = new Path2D();
  const r = (u.right - u.left) / 2;
  p.moveTo(u.left, u.top);
  p.lineTo(u.left, u.bendTop);
  p.arc(u.left + r, u.bendTop, r, Math.PI, 0, true);
  p.lineTo(u.right, u.top);
  return p;
}

/**
 * U-Rohr mit Lösung. `liquid` ist die Farbe der Lösung, `armTint` färbt einen
 * Schenkel von oben her (Iod, Brom, Indikator); Stärke 0–1.
 */
export function drawUTube(
  g: CanvasRenderingContext2D,
  u: UTubeLayout,
  o: { theme: ChemTheme; liquid: string; leftTint?: { color: string; amount: number }; rightTint?: { color: string; amount: number } },
): void {
  const t = o.theme;
  const c = glassColors(t);
  const path = uPath(u);
  g.save();
  g.lineCap = 'butt';
  g.lineJoin = 'round';
  // Glas
  g.strokeStyle = c.edge;
  g.lineWidth = u.arm + 5;
  g.stroke(path);
  g.strokeStyle = c.fill;
  g.lineWidth = u.arm;
  g.stroke(path);
  // Lösung unterhalb des Spiegels
  g.save();
  g.beginPath();
  g.rect(u.left - u.arm * 2, u.level, u.right - u.left + u.arm * 4, u.bottom - u.level + u.arm * 2);
  g.clip();
  g.strokeStyle = o.liquid;
  g.lineWidth = u.arm - 2;
  g.stroke(path);
  // Schlieren in einem Schenkel
  for (const [x, tint] of [[u.left, o.leftTint], [u.right, o.rightTint]] as const) {
    if (!tint || tint.amount <= 0.01) continue;
    const depth = (u.bendTop - u.level) * (0.25 + 0.75 * Math.min(1, tint.amount));
    const grad = g.createLinearGradient(0, u.level, 0, u.level + depth);
    grad.addColorStop(0, withAlpha(tint.color, 0.2 + 0.7 * Math.min(1, tint.amount)));
    grad.addColorStop(1, withAlpha(tint.color, 0));
    g.fillStyle = grad;
    g.fillRect(x - u.arm / 2 + 1, u.level, u.arm - 2, depth);
  }
  g.restore();
  // Spiegel
  g.strokeStyle = withAlpha(t.axis, 0.45);
  g.lineWidth = 1;
  for (const x of [u.left, u.right]) {
    g.beginPath();
    g.moveTo(x - u.arm / 2 + 1, u.level);
    g.lineTo(x + u.arm / 2 - 1, u.level);
    g.stroke();
  }
  // Glanz
  g.strokeStyle = c.shine;
  g.lineWidth = Math.max(1, u.arm * 0.12);
  g.translate(-u.arm * 0.28, 0);
  g.stroke(path);
  g.restore();
}

/** Gasfarbe über der Lösung (z. B. Chlor gelbgrün) im Schenkel; Stärke 0–1. */
export function drawGasCap(g: CanvasRenderingContext2D, x: number, u: UTubeLayout, color: string, amount: number): void {
  if (amount <= 0.01) return;
  g.save();
  const grad = g.createLinearGradient(0, u.top, 0, u.level);
  grad.addColorStop(0, withAlpha(color, 0));
  grad.addColorStop(1, withAlpha(color, 0.15 + 0.45 * Math.min(1, amount)));
  g.fillStyle = grad;
  g.fillRect(x - u.arm / 2 + 1, u.top, u.arm - 2, u.level - u.top);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Kabel mit Elektronen                                                */
/* ------------------------------------------------------------------ */

/** Kabel (Bézier mit Durchhang) mit wandernden Elektronen; `dir` 1 = von a nach b. */
export function drawWire(
  g: CanvasRenderingContext2D,
  a: { x: number; y: number },
  b: { x: number; y: number },
  o: { color: string; theme: ChemTheme; sag?: number; electrons?: boolean; phase?: number; dir?: 1 | -1 },
): void {
  const sag = o.sag ?? 20;
  drawCable(g, a.x, a.y, b.x, b.y, o.color, sag);
  if (!o.electrons) return;
  const t = o.theme;
  const n = 6;
  g.save();
  for (let i = 0; i < n; i++) {
    let s = (((o.phase ?? 0) + i / n) % 1 + 1) % 1;
    if (o.dir === -1) s = 1 - s;
    const u = 1 - s;
    const p1y = a.y + sag;
    const p2y = b.y + sag;
    const x = u * u * u * a.x + 3 * u * u * s * a.x + 3 * u * s * s * b.x + s * s * s * b.x;
    const y = u * u * u * a.y + 3 * u * u * s * p1y + 3 * u * s * s * p2y + s * s * s * b.y;
    g.fillStyle = t.series[4] ?? t.series[0]!;
    g.beginPath();
    g.arc(x, y, 3.2, 0, Math.PI * 2);
    g.fill();
    subText(g, '−', x, y - 0.5, { size: 7, family: t.font, weight: 800, color: t.bg, baseline: 'middle' });
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Hofmann-Apparat                                                     */
/* ------------------------------------------------------------------ */

export interface HofmannLayout {
  left: number;
  right: number;
  mid: number;
  /** Oberkante der Messrohre (Hahn) und Unterkante (Querrohr). */
  top: number;
  bottom: number;
  /** Innenweite der Messrohre. */
  tube: number;
  /** Skala: y für 0 mL und für `capacity` mL. */
  y0: number;
  yFull: number;
  capacity: number;
}

export function hofmannLayout(o: Box, capacity = 50): HofmannLayout {
  const tube = Math.max(14, Math.min(o.w * 0.11, 34));
  const mid = o.x + o.w / 2;
  const dx = Math.min(o.w * 0.3, tube * 3.2);
  const top = o.y + o.h * 0.14;
  const bottom = o.y + o.h - tube * 0.6;
  const y0 = top + tube * 0.9;
  const yFull = y0 + (bottom - y0) * 0.72;
  return { left: mid - dx, right: mid + dx, mid, top, bottom, tube, y0, yFull, capacity };
}

/**
 * Hofmann-Apparat: zwei Messrohre mit Hahn, ein Vorratsrohr mit Kugel in der
 * Mitte, unten verbunden. Gasvolumen in mL (links, rechts) verdrängen die
 * Lösung; sie steigt im Vorratsrohr. Farben je Rohr (Indikator).
 */
export function drawHofmann(
  g: CanvasRenderingContext2D,
  h: HofmannLayout,
  o: { theme: ChemTheme; lang: Lang; vLeft: number; vRight: number; colors: { left: string; mid: string; right: string }; hideVolumes?: boolean },
): void {
  const t = o.theme;
  const c = glassColors(t);
  const mlY = (v: number) => h.y0 + ((h.yFull - h.y0) * Math.max(0, Math.min(h.capacity, v))) / h.capacity;
  const vMax = Math.max(o.vLeft, o.vRight);
  g.save();
  // Querrohr unten
  const tubePath = (x: number, top: number) => {
    const p = new Path2D();
    p.moveTo(x, top);
    p.lineTo(x, h.bottom);
    return p;
  };
  const cross = new Path2D();
  cross.moveTo(h.left, h.bottom);
  cross.lineTo(h.right, h.bottom);
  const midTop = h.top - h.tube * 1.2;
  const all = [tubePath(h.left, h.top), tubePath(h.right, h.top), tubePath(h.mid, midTop + h.tube), cross];
  g.lineCap = 'round';
  for (const p of all) {
    g.strokeStyle = c.edge;
    g.lineWidth = h.tube + 5;
    g.stroke(p);
  }
  for (const p of all) {
    g.strokeStyle = c.fill;
    g.lineWidth = h.tube;
    g.stroke(p);
  }
  // Kugel des Vorratsrohrs
  const ballR = h.tube * 1.15;
  const ballY = midTop + ballR * 0.6;
  g.fillStyle = c.fill;
  g.strokeStyle = c.edge;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(h.mid, ballY, ballR, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // Lösung: Messrohre unter dem Gas, Vorratsrohr steigt mit dem verdrängten Volumen
  g.lineCap = 'butt';
  const fill = (x: number, from: number, color: string) => {
    g.strokeStyle = color;
    g.lineWidth = h.tube - 3;
    g.beginPath();
    g.moveTo(x, from);
    g.lineTo(x, h.bottom);
    g.stroke();
  };
  fill(h.left, mlY(o.vLeft), o.colors.left);
  fill(h.right, mlY(o.vRight), o.colors.right);
  const rise = ((o.vLeft + o.vRight) / (2 * h.capacity)) * (h.y0 - (ballY + ballR * 0.3));
  const midLevel = Math.max(ballY - ballR * 0.5, h.y0 - Math.max(0, rise));
  fill(h.mid, midLevel, o.colors.mid);
  g.strokeStyle = o.colors.mid;
  g.lineWidth = h.tube - 3;
  g.beginPath();
  g.moveTo(h.left, h.bottom);
  g.lineTo(h.right, h.bottom);
  g.stroke();
  if (midLevel < ballY + ballR) {
    g.save();
    g.beginPath();
    g.arc(h.mid, ballY, ballR - 1.5, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = o.colors.mid;
    g.fillRect(h.mid - ballR, midLevel, ballR * 2, ballY + ballR - midLevel);
    g.restore();
  }
  // Skala an den Messrohren
  for (const x of [h.left, h.right]) {
    for (let v = 0; v <= h.capacity; v += 5) {
      const y = mlY(v);
      const long = v % 10 === 0;
      g.strokeStyle = withAlpha(t.text, 0.65);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x - h.tube / 2 + 1, y);
      g.lineTo(x - h.tube / 2 + (long ? h.tube * 0.45 : h.tube * 0.25), y);
      g.stroke();
      if (long && x === h.left) subText(g, String(v), x - h.tube / 2 - 4, y, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
    }
    // Hahn
    g.fillStyle = mixColor(t.muted, t.bg, 0.3);
    roundRect(g, x - h.tube * 0.9, h.top - h.tube * 0.55, h.tube * 1.8, h.tube * 0.35, 3);
    g.fill();
    g.fillStyle = c.edge;
    g.fillRect(x - 2.5, h.top - h.tube * 1.15, 5, h.tube * 0.6);
  }
  subText(g, 'mL', h.left - h.tube / 2 - 4, h.y0 - 12, { size: 11, family: t.font, weight: 700, color: t.muted, align: 'right', baseline: 'middle' });
  // Gasvolumen als Zahl neben dem Rohr
  if (!o.hideVolumes && vMax > 0.05) {
    for (const [x, v, side] of [[h.left, o.vLeft, -1], [h.right, o.vRight, 1]] as const) {
      if (v < 0.05) continue;
      const y = (h.y0 + mlY(v)) / 2;
      // links außen neben die Skalenzahlen, rechts neben das Rohr
      subText(g, `${formatNumber(v, o.lang, { decimals: 1, fixed: true })}\u00a0mL`, x + side * (h.tube / 2 + (side < 0 ? 22 : 8)), y, { size: 11, family: t.font, weight: 700, color: t.text, align: side < 0 ? 'right' : 'left', baseline: 'middle', halo: t.bg, haloWidth: 3 });
    }
  }
  g.restore();
}

/** Universalindikator: Farbe beim pH-Wert (rot – grün – violett). */
export function universalColor(pal: IndicatorPalette, pH: number, t: ChemTheme): string {
  const water = liquidColor(t);
  const stops: [number, string][] = [
    [2, pal.red],
    [4.5, pal.orange],
    [6, pal.yellow],
    [7, pal.green],
    [9, pal.blue],
    [11, pal.violet],
  ];
  let col = stops[0]![1];
  if (pH >= stops[stops.length - 1]![0]) col = stops[stops.length - 1]![1];
  else
    for (let i = 1; i < stops.length; i++) {
      if (pH <= stops[i]![0]) {
        const [p0, c0] = stops[i - 1]!;
        const [p1, c1] = stops[i]!;
        col = mixColor(c0, c1, Math.max(0, (pH - p0) / (p1 - p0)));
        break;
      }
    }
  return mixColor(water, col, 0.75);
}

/* ------------------------------------------------------------------ */
/* Gasnachweise                                                        */
/* ------------------------------------------------------------------ */

/** Kleines Reagenzglas über dem Hahn mit Flamme (Knallgas) oder glühendem Span (Sauerstoff). */
export function drawGasTest(g: CanvasRenderingContext2D, o: { x: number; y: number; size: number; kind: 'pop' | 'splint'; progress: number; minLabelY?: number; theme: ChemTheme; pal: IndicatorPalette; text: string }): void {
  const t = o.theme;
  const s = o.size;
  const c = glassColors(t);
  g.save();
  // Reagenzglas, Öffnung nach unten über dem Hahn
  g.strokeStyle = c.edge;
  g.fillStyle = c.fill;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(o.x - s * 0.18, o.y);
  g.lineTo(o.x - s * 0.18, o.y - s * 0.9);
  g.arc(o.x, o.y - s * 0.9, s * 0.18, Math.PI, 0);
  g.lineTo(o.x + s * 0.18, o.y);
  g.fill();
  g.stroke();
  const flick = 0.7 + 0.3 * Math.sin(o.progress * 40);
  if (o.kind === 'pop') {
    // kurze Flamme an der Öffnung
    const k = Math.max(0, 1 - o.progress * 1.5) * flick;
    if (k > 0.02) {
      g.fillStyle = withAlpha(o.pal.orange, 0.85 * k);
      g.beginPath();
      g.ellipse(o.x, o.y + s * 0.12, s * 0.22, s * 0.16 * (1 + k), 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = withAlpha(o.pal.yellow, 0.9 * k);
      g.beginPath();
      g.ellipse(o.x, o.y + s * 0.1, s * 0.12, s * 0.09, 0, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    // Glimmspan von unten, Spitze glüht auf
    g.strokeStyle = mixColor(o.pal.orange, t.text, 0.55);
    g.lineWidth = Math.max(2, s * 0.06);
    g.beginPath();
    g.moveTo(o.x + s * 0.5, o.y + s * 0.7);
    g.lineTo(o.x, o.y - s * 0.35);
    g.stroke();
    const glow = Math.min(1, o.progress * 3) * flick;
    g.fillStyle = withAlpha(o.pal.orange, 0.5 + 0.5 * glow);
    g.beginPath();
    g.arc(o.x, o.y - s * 0.35, s * (0.05 + 0.1 * glow), 0, Math.PI * 2);
    g.fill();
    if (glow > 0.5) {
      g.fillStyle = withAlpha(o.pal.yellow, 0.7 * glow);
      g.beginPath();
      g.ellipse(o.x, o.y - s * 0.5, s * 0.08, s * 0.18, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  drawLabelPill(g, t, o.text, o.x, Math.max(o.minLabelY ?? 0, o.y - s * 1.3), o.kind === 'pop' ? t.series[1]! : t.series[3]!, 12);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Raffinationswanne                                                   */
/* ------------------------------------------------------------------ */

export interface TankLayout {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Flüssigkeitsspiegel. */
  level: number;
  anodeX: number;
  cathodeX: number;
  plateTop: number;
  plateBottom: number;
  plateW: number;
  /** Maße der Glaswanne aus dem Foto `wanne.webp` (nur mit Foto); `s` = Maßstab Foto → Bildschirm */
  photo?: { s: number; left: number; right: number; floor: number; top: number };
}

/** Lage der Glaswanne im Foto `wanne.webp` (1024 × 512): Wanne x 23 … 1001, y 111 … 400; Innenraum x 90 … 935, y 140 … 345. */
const TANK_IMG = { x0: 23, x1: 1001, y0: 111, y1: 400, inL: 90, inR: 935, inT: 140, inB: 345, w: 1024, h: 512 } as const;

/** Wanne mit Foto: flacher als die gezeichnete (Seitenverhältnis des Fotos bleibt). */
function tankLayoutPhoto(o: Box): TankLayout {
  const w = Math.min(o.w * 0.86, o.h * 2);
  const s = w / (TANK_IMG.x1 - TANK_IMG.x0);
  const h = (TANK_IMG.y1 - TANK_IMG.y0) * s;
  const x = o.x + (o.w - w) / 2;
  const y = o.y + o.h - h;
  const floor = y + h - (TANK_IMG.y1 - TANK_IMG.inB) * s;
  const top = y + (TANK_IMG.inT - TANK_IMG.y0) * s;
  const level = top + (floor - top) * 0.2;
  const plateW = Math.max(10, w * 0.06);
  return {
    x,
    y,
    w,
    h,
    level,
    anodeX: x + w * 0.3,
    cathodeX: x + w * 0.7,
    plateTop: y - w * 0.14,
    plateBottom: floor - 3 * s,
    plateW,
    photo: { s, left: x + (TANK_IMG.inL - TANK_IMG.x0) * s, right: x + (TANK_IMG.inR - TANK_IMG.x0) * s, floor, top },
  };
}

export function tankLayout(o: Box, photo = false): TankLayout {
  if (photo) return tankLayoutPhoto(o);
  const w = Math.min(o.w * 0.86, o.h * 1.4);
  const h = Math.min(o.h * 0.62, w * 0.62);
  const x = o.x + (o.w - w) / 2;
  const y = o.y + o.h - h;
  const level = y + h * 0.12;
  const plateW = Math.max(10, w * 0.06);
  return { x, y, w, h, level, anodeX: x + w * 0.3, cathodeX: x + w * 0.7, plateTop: y - h * 0.22, plateBottom: y + h * 0.8, plateW };
}

/**
 * Wanne mit Kupfersulfat-Lösung, Rohkupfer-Anode (wird dünner), Reinkupfer-
 * Kathode (wird dicker), Anodenschlamm am Boden unter der Anode.
 */
export function drawTank(
  g: CanvasRenderingContext2D,
  k: TankLayout,
  o: { theme: ChemTheme; liquid: string; anodeScale: number; cathodeScale: number; slime: number; images: ApparatusImages; time: number },
): void {
  const t = o.theme;
  const c = glassColors(t);
  const ph = k.photo;
  const wanne = ph ? o.images.wanne : null;
  // Untergrenzen von Lösung und Schlamm (Innenboden der Wanne)
  const floor = ph && wanne ? ph.floor : k.y + k.h - 3;
  const inL = ph && wanne ? ph.left : k.x + 3;
  const inR = ph && wanne ? ph.right : k.x + k.w - 3;
  g.save();
  // Becken: Foto der leeren Glaswanne wird später über Lösung und Elektroden gelegt
  if (!wanne) {
    g.fillStyle = withAlpha(c.fill, 0.9);
    g.strokeStyle = c.edge;
    g.lineWidth = 3;
    roundRect(g, k.x, k.y, k.w, k.h, 6);
    g.fill();
    g.stroke();
  }
  g.fillStyle = o.liquid;
  g.fillRect(inL, k.level, inR - inL, floor - k.level);
  // Anodenschlamm (Häufchen unter der Anode)
  if (o.slime > 0.001) {
    const sw = k.plateW * (2 + 3 * Math.min(1, o.slime));
    const sh = 3 + 16 * Math.min(1, o.slime);
    const base = floor;
    g.fillStyle = mixColor(t.text, metalSurfaceColor('Au', t), 0.25);
    g.beginPath();
    g.moveTo(k.anodeX - sw, base);
    g.quadraticCurveTo(k.anodeX, base - sh * 2, k.anodeX + sw, base);
    g.closePath();
    g.fill();
    for (let i = 0; i < 10; i++) {
      g.fillStyle = withAlpha(metalSurfaceColor(i % 3 === 0 ? 'Au' : 'Ag', t), 0.9);
      g.beginPath();
      g.arc(k.anodeX + (hash01(i * 4.1) - 0.5) * sw * 1.2, base - 2 - hash01(i * 2.3) * sh * 0.8, 1.3, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Elektroden
  const aw = k.plateW * Math.max(0.25, o.anodeScale);
  drawRod(g, { x: k.anodeX, top: k.plateTop, bottom: k.plateBottom, w: aw, kind: 'raw', theme: t, image: null });
  const cw = k.plateW * 0.45 * Math.max(1, o.cathodeScale);
  drawRod(g, { x: k.cathodeX, top: k.plateTop, bottom: k.plateBottom, w: cw, kind: 'cu', theme: t, image: o.images.cu });
  // fallende Schlammkörnchen
  if (o.slime > 0.001) {
    for (let i = 0; i < 5; i++) {
      const fall = (o.time * 0.4 + hash01(i * 6.6)) % 1;
      const y = k.level + (floor - k.level) * fall;
      g.fillStyle = withAlpha(t.text, 0.6);
      g.beginPath();
      g.arc(k.anodeX - aw / 2 - 3 + (i % 2) * (aw + 6), y, 1.4, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Spiegel und Glanz
  g.strokeStyle = withAlpha(t.axis, 0.4);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(inL, k.level);
  g.lineTo(inR, k.level);
  g.stroke();
  if (ph && wanne) {
    g.drawImage(wanne, k.x - TANK_IMG.x0 * ph.s, k.y - TANK_IMG.y0 * ph.s, TANK_IMG.w * ph.s, TANK_IMG.h * ph.s);
  } else {
    g.strokeStyle = c.shine;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(k.x + 8, k.y + 8);
    g.lineTo(k.x + 8, k.y + k.h - 10);
    g.stroke();
  }
  g.restore();
}

/** Pfeil mit Beschriftung (Ionenwanderung in der Szene). */
export function drawMigrationArrow(g: CanvasRenderingContext2D, t: ChemTheme, x1: number, x2: number, y: number, color: string, text: string): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x1, y);
  g.lineTo(x2, y);
  g.stroke();
  drawArrowHead(g, x2, y, x2 > x1 ? 0 : Math.PI, 8, color);
  subText(g, text, (x1 + x2) / 2, y - 9, { size: 11, family: t.font, weight: 700, color, halo: t.bg, haloWidth: 3 });
  g.restore();
}
