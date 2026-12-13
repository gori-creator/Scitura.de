/**
 * Laborgeräte als Vektorzeichnungen im Stil von `drawLabStand`: Glas mit
 * leichtem Verlauf, Glanzlicht und weichem Schatten, Kunststoffteile mit
 * Volumen (nicht flach). Flüssigkeiten in Themefarben, Füllstand als Parameter.
 *
 * Gefäße werden aus einem Umriss (Profil) gebaut: halbe Breite über der Höhe,
 * von unten nach oben. Daraus entstehen Glas, Flüssigkeit (mit Meniskus) und Rand.
 */
import type { Lang } from '../../../i18n/config';
import { roundRect, softShadow, subText, withAlpha } from '../../draw';
import { formatNumber } from '../../format';
import type { ChemTheme } from './atoms';
import { mixColor } from './colors';

/** Profilpunkt: halbe Breite `hw` in Höhe `h` über dem Boden (px). */
export type ProfilePoint = readonly [hw: number, h: number];

/* ------------------------------------------------------------------ */
/* Farben aus dem Theme                                                */
/* ------------------------------------------------------------------ */

/** Glasfarben: Füllung, Kante, Glanz. */
export function glassColors(t: ChemTheme): { fill: string; edge: string; shine: string; tint: string } {
  const tint = mixColor(t.series[5]!, t.bg, t.dark ? 0.55 : 0.72);
  return {
    tint,
    fill: withAlpha(tint, t.dark ? 0.22 : 0.32),
    edge: withAlpha(mixColor(t.axis, t.series[5]!, 0.25), t.dark ? 0.85 : 0.8),
    shine: t.dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.75)',
  };
}

/** Standardflüssigkeit (Wasser, Lösung): helles Blau aus Reihenfarbe 1. */
export function liquidColor(t: ChemTheme, index = 0): string {
  return mixColor(t.series[index]!, t.bg, t.dark ? 0.25 : 0.45);
}

/** Kunststoff-Verlauf für Gehäuse (hell, leicht gewölbt). */
function plasticGradient(g: CanvasRenderingContext2D, x: number, y: number, _w: number, h: number, t: ChemTheme, base?: string): CanvasGradient {
  const c = base ?? (t.dark ? mixColor(t.bg, t.muted, 0.32) : mixColor(t.bg, t.muted, 0.12));
  const grad = g.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, mixColor(c, '#ffffff', t.dark ? 0.12 : 0.6));
  grad.addColorStop(0.45, c);
  grad.addColorStop(1, mixColor(c, '#000000', t.dark ? 0.35 : 0.18));
  return grad;
}

/* ------------------------------------------------------------------ */
/* Allgemeines Glasgefäß                                               */
/* ------------------------------------------------------------------ */

/** Halbe Breite des Profils in Höhe h (linear zwischen den Punkten). */
export function profileHalfWidth(profile: readonly ProfilePoint[], h: number): number {
  if (h <= profile[0]![1]) return profile[0]![0];
  for (let i = 1; i < profile.length; i++) {
    const [w1, h1] = profile[i]!;
    const [w0, h0] = profile[i - 1]!;
    if (h <= h1) return h1 === h0 ? Math.max(w0, w1) : w0 + ((w1 - w0) * (h - h0)) / (h1 - h0);
  }
  return profile[profile.length - 1]![0];
}

/** Profil mit abgerundeten Ecken (Punkte in den Ecken durch kurze Bögen ersetzt). */
export function roundProfile(profile: readonly ProfilePoint[], radius: number, steps = 4): ProfilePoint[] {
  if (profile.length < 3 || radius <= 0) return [...profile];
  const out: ProfilePoint[] = [profile[0]!];
  for (let i = 1; i < profile.length - 1; i++) {
    const p = profile[i - 1]!;
    const c = profile[i]!;
    const n = profile[i + 1]!;
    const d1 = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const d2 = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const r = Math.min(radius, d1 / 2, d2 / 2);
    const a: ProfilePoint = [c[0] + ((p[0] - c[0]) * r) / d1, c[1] + ((p[1] - c[1]) * r) / d1];
    const b: ProfilePoint = [c[0] + ((n[0] - c[0]) * r) / d2, c[1] + ((n[1] - c[1]) * r) / d2];
    for (let k = 0; k <= steps; k++) {
      const s = k / steps;
      const u = 1 - s;
      out.push([u * u * a[0] + 2 * u * s * c[0] + s * s * b[0], u * u * a[1] + 2 * u * s * c[1] + s * s * b[1]]);
    }
  }
  out.push(profile[profile.length - 1]!);
  return out;
}

function profilePath(profile: readonly ProfilePoint[], x: number, y: number, inset = 0, closeTop = true): Path2D {
  const p = new Path2D();
  const n = profile.length;
  // links von oben nach unten, dann rechts von unten nach oben
  for (let i = n - 1; i >= 0; i--) {
    const [hw, h] = profile[i]!;
    const px = x - Math.max(0, hw - inset);
    const py = y - h - (i === 0 ? -inset : 0);
    if (i === n - 1) p.moveTo(px, py);
    else p.lineTo(px, py);
  }
  for (let i = 0; i < n; i++) {
    const [hw, h] = profile[i]!;
    p.lineTo(x + Math.max(0, hw - inset), y - h - (i === 0 ? -inset : 0));
  }
  if (closeTop) p.closePath();
  return p;
}

export interface VesselOptions {
  /** Mitte unten (Boden) */
  x: number;
  y: number;
  theme: ChemTheme;
  /** Füllhöhe in px über dem Boden (0 = leer) */
  fillHeight?: number;
  /** Flüssigkeitsfarbe (Standard `liquidColor(theme)`) */
  liquid?: string;
  /** Schatten (Standard ja) */
  shadow?: boolean;
  /** Wulstrand oben (Standard ja) */
  rim?: boolean;
}

/** Zeichnet ein Glasgefäß aus einem Profil (von unten nach oben). */
export function drawVessel(g: CanvasRenderingContext2D, profile: readonly ProfilePoint[], o: VesselOptions): void {
  const t = o.theme;
  const c = glassColors(t);
  const outer = profilePath(profile, o.x, o.y);
  const top = profile[profile.length - 1]!;
  const height = top[1];
  const maxHw = Math.max(...profile.map((p) => p[0]));
  g.save();
  // Glaskörper mit Schatten
  g.save();
  if (o.shadow !== false) softShadow(g, t.dark, 10, 3);
  const grad = g.createLinearGradient(o.x - maxHw, 0, o.x + maxHw, 0);
  grad.addColorStop(0, withAlpha(c.tint, t.dark ? 0.4 : 0.55));
  grad.addColorStop(0.3, c.fill);
  grad.addColorStop(0.7, c.fill);
  grad.addColorStop(1, withAlpha(c.tint, t.dark ? 0.45 : 0.6));
  g.fillStyle = grad;
  g.fill(outer);
  g.restore();
  // Flüssigkeit
  const fh = Math.max(0, Math.min(height - 2, o.fillHeight ?? 0));
  if (fh > 0.5) {
    const liquid = o.liquid ?? liquidColor(t);
    const inner = profilePath(profile, o.x, o.y, 1.6);
    g.save();
    g.clip(inner);
    const ly = o.y - fh;
    const hw = profileHalfWidth(profile, fh);
    const m = Math.min(4, Math.max(1, hw * 0.14));
    const lg = g.createLinearGradient(o.x - maxHw, 0, o.x + maxHw, 0);
    lg.addColorStop(0, mixColor(liquid, '#000000', 0.18));
    lg.addColorStop(0.35, liquid);
    lg.addColorStop(0.65, liquid);
    lg.addColorStop(1, mixColor(liquid, '#000000', 0.22));
    g.fillStyle = lg;
    g.globalAlpha = t.dark ? 0.82 : 0.78;
    g.beginPath();
    g.moveTo(o.x - maxHw - 2, ly - m);
    g.quadraticCurveTo(o.x, ly + m, o.x + maxHw + 2, ly - m);
    g.lineTo(o.x + maxHw + 2, o.y + 2);
    g.lineTo(o.x - maxHw - 2, o.y + 2);
    g.closePath();
    g.fill();
    // Oberfläche (Meniskus) heller
    g.globalAlpha = 1;
    g.strokeStyle = mixColor(liquid, '#ffffff', 0.45);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(o.x - hw - 1, ly - m);
    g.quadraticCurveTo(o.x, ly + m, o.x + hw + 1, ly - m);
    g.stroke();
    g.restore();
  }
  // Glanzstreifen links
  g.save();
  g.clip(outer);
  g.strokeStyle = c.shine;
  g.lineCap = 'round';
  g.lineWidth = Math.max(1.5, maxHw * 0.08);
  g.beginPath();
  let started = false;
  for (const [hw, h] of profile) {
    if (h < height * 0.08 || h > height * 0.92) continue;
    const px = o.x - hw * 0.72;
    if (!started) g.moveTo(px, o.y - h);
    else g.lineTo(px, o.y - h);
    started = true;
  }
  g.stroke();
  g.restore();
  // Umriss (offen oben) und Rand
  const edge = profilePath(profile, o.x, o.y, 0, false);
  g.strokeStyle = c.edge;
  g.lineWidth = 1.6;
  g.lineJoin = 'round';
  g.stroke(edge);
  if (o.rim !== false) {
    g.lineCap = 'round';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(o.x - top[0] - 1.2, o.y - height);
    g.lineTo(o.x - top[0] + 1.5, o.y - height);
    g.moveTo(o.x + top[0] - 1.5, o.y - height);
    g.lineTo(o.x + top[0] + 1.2, o.y - height);
    g.stroke();
  }
  g.restore();
}

/** Skalenstriche an einem Gefäß (links, mit Zahlen rechts daneben). */
function drawMarks(g: CanvasRenderingContext2D, profile: readonly ProfilePoint[], x: number, y: number, marks: readonly { h: number; label?: string }[], t: ChemTheme): void {
  const c = glassColors(t);
  g.save();
  g.strokeStyle = withAlpha(t.text, t.dark ? 0.65 : 0.55);
  g.lineWidth = 1;
  for (const m of marks) {
    const hw = profileHalfWidth(profile, m.h);
    const long = !!m.label;
    g.beginPath();
    g.moveTo(x - hw + 3, y - m.h);
    g.lineTo(x - hw + 3 + (long ? hw * 0.35 : hw * 0.2), y - m.h);
    g.stroke();
    if (m.label) subText(g, m.label, x - hw + 5 + hw * 0.35, y - m.h, { size: Math.max(8, Math.min(11, hw * 0.22)), family: t.font, color: t.muted, align: 'left', halo: c.tint, haloWidth: 2 });
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Bechergläser und Kolben                                             */
/* ------------------------------------------------------------------ */

export interface GlassOptions {
  /** Mitte unten */
  x: number;
  y: number;
  /** Höhe in px */
  h: number;
  theme: ChemTheme;
  /** Füllstand 0…1 (Anteil des Nennvolumens) */
  level?: number;
  liquid?: string;
  /** Skalenstriche (Standard ja) */
  marks?: boolean;
  /** Nennvolumen für die Beschriftung der Skala (z. B. 250 → 50 … 250 ml) */
  volume?: number;
  lang?: Lang;
}

/** Profil eines Becherglases (niedrige Form). */
export function beakerProfile(h: number, w = h * 0.78): ProfilePoint[] {
  const hw = w / 2;
  return roundProfile([[0, 0], [hw, 0], [hw, h]], Math.min(8, h * 0.08));
}

/** Becherglas mit Skala. Nennvolumen bei 80 % der Höhe. */
export function drawBeaker(g: CanvasRenderingContext2D, o: GlassOptions): void {
  const profile = beakerProfile(o.h);
  const full = o.h * 0.8;
  drawVessel(g, profile, { x: o.x, y: o.y, theme: o.theme, fillHeight: (o.level ?? 0) * full, liquid: o.liquid });
  // Ausguss links oben
  const hw = profile[profile.length - 1]![0];
  const c = glassColors(o.theme);
  g.save();
  g.strokeStyle = c.edge;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(o.x - hw, o.y - o.h + 6);
  g.quadraticCurveTo(o.x - hw, o.y - o.h, o.x - hw - 5, o.y - o.h - 2);
  g.stroke();
  g.restore();
  if (o.marks !== false) {
    const v = o.volume;
    const marks = [0.2, 0.4, 0.6, 0.8, 1].map((f) => ({ h: f * full, label: v && o.lang ? formatNumber(v * f, o.lang, { decimals: 0 }) : undefined }));
    drawMarks(g, profile, o.x, o.y, marks, o.theme);
  }
}

/** Profil eines Erlenmeyerkolbens. */
export function erlenmeyerProfile(h: number, w = h * 0.8): ProfilePoint[] {
  const hw = w / 2;
  const neck = Math.max(4, w * 0.15);
  return roundProfile([[0, 0], [hw, 0], [neck, h * 0.72], [neck, h]], Math.min(6, h * 0.06));
}

/** Erlenmeyerkolben. Nennvolumen bei 55 % der Höhe. */
export function drawErlenmeyer(g: CanvasRenderingContext2D, o: GlassOptions): void {
  const profile = erlenmeyerProfile(o.h);
  const full = o.h * 0.55;
  drawVessel(g, profile, { x: o.x, y: o.y, theme: o.theme, fillHeight: (o.level ?? 0) * full, liquid: o.liquid });
  if (o.marks !== false) {
    const v = o.volume;
    // Im engen oberen Teil nur jeden zweiten Strich beschriften
    const marks = [0.25, 0.5, 0.75, 1].map((f) => ({ h: f * full, label: v && o.lang && (f === 0.5 || f === 1) ? formatNumber(v * f, o.lang, { decimals: 0 }) : undefined }));
    drawMarks(g, profile, o.x, o.y, marks, o.theme);
  }
}

/** Profil eines Messkolbens (Kugel mit flachem Boden, langer Hals). */
export function volumetricFlaskProfile(h: number): ProfilePoint[] {
  const R = h * 0.26;
  const neck = Math.max(3, R * 0.2);
  const pts: ProfilePoint[] = [[0, 0], [R * 0.55, 0]];
  // Kugel: Mittelpunkt auf Höhe R·0,85
  const cy = R * 0.85;
  const a0 = Math.asin((0 - cy) / R);
  for (let k = 0; k <= 14; k++) {
    const a = a0 + ((Math.PI / 2 - a0) * k) / 14;
    pts.push([R * Math.cos(a), cy + R * Math.sin(a)]);
  }
  // Übergang in den Hals
  pts.push([neck * 1.6, cy + R * 1.04]);
  pts.push([neck, cy + R * 1.18]);
  pts.push([neck, h]);
  return pts.filter((p, i) => i === 0 || p[1] >= pts[i - 1]![1]);
}

/** Höhe der Ringmarke eines Messkolbens. */
export function volumetricFlaskMark(h: number): number {
  return h * 0.78;
}

/** Messkolben mit Ringmarke; `level` 1 = bis zur Marke gefüllt. */
export function drawVolumetricFlask(g: CanvasRenderingContext2D, o: GlassOptions & { stopper?: boolean }): void {
  const profile = volumetricFlaskProfile(o.h);
  const mark = volumetricFlaskMark(o.h);
  drawVessel(g, profile, { x: o.x, y: o.y, theme: o.theme, fillHeight: (o.level ?? 0) * mark, liquid: o.liquid });
  const neck = profileHalfWidth(profile, mark);
  g.save();
  g.strokeStyle = o.theme.text;
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(o.x, o.y - mark, neck, Math.max(1.2, neck * 0.3), 0, 0, Math.PI * 2);
  g.stroke();
  if (o.volume && o.lang) subText(g, `${formatNumber(o.volume, o.lang, { decimals: 0 })} ml`, o.x, o.y - o.h * 0.2, { size: Math.max(8, o.h * 0.055), family: o.theme.font, color: o.theme.muted });
  if (o.stopper) {
    const sw = neck * 1.5;
    g.fillStyle = plasticGradient(g, o.x - sw, o.y - o.h - 8, sw * 2, 10, o.theme, o.theme.series[0]);
    roundRect(g, o.x - sw, o.y - o.h - 8, sw * 2, 10, 3);
    g.fill();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Bürette und Pipette                                                 */
/* ------------------------------------------------------------------ */

export interface BuretteOptions {
  /** Mitte der Röhre */
  x: number;
  /** Oberkante */
  top: number;
  /** Gesamthöhe (mit Hahn und Spitze) */
  h: number;
  theme: ChemTheme;
  lang: Lang;
  /** Ablesung in ml (0 oben) */
  reading: number;
  /** Fassungsvermögen in ml (Standard 50) */
  capacity?: number;
  liquid?: string;
  /** Hahn offen (Griff längs) oder zu (quer) */
  open?: boolean;
  /** Breite der Röhre (Standard h/28) */
  width?: number;
}

/** Lage der Skala einer Bürette: y von 0 ml und von `capacity` ml. */
export function buretteScale(o: Pick<BuretteOptions, 'top' | 'h'>): { y0: number; y1: number } {
  return { y0: o.top + o.h * 0.06, y1: o.top + o.h * 0.78 };
}

/** y-Position einer Ablesung (ml) an der Bürette. */
export function buretteY(o: Pick<BuretteOptions, 'top' | 'h' | 'capacity'>, ml: number): number {
  const { y0, y1 } = buretteScale(o);
  const cap = o.capacity ?? 50;
  return y0 + (Math.max(0, Math.min(cap, ml)) / cap) * (y1 - y0);
}

/** Bürette mit Skala (ml), Meniskus, Hahn und Spitze. */
export function drawBurette(g: CanvasRenderingContext2D, o: BuretteOptions): void {
  const t = o.theme;
  const cap = o.capacity ?? 50;
  const w = o.width ?? Math.max(8, o.h / 28);
  const hw = w / 2;
  const tubeBottom = o.top + o.h * 0.84;
  const tubeH = tubeBottom - o.top;
  const { y0, y1 } = buretteScale(o);
  const level = tubeBottom - buretteY(o, o.reading);
  drawVessel(g, [[hw, 0], [hw, tubeH]], { x: o.x, y: tubeBottom, theme: t, fillHeight: level, liquid: o.liquid, rim: true });
  // Skala: Striche je ml (bei Platz) und Zahlen alle 5 ml
  const pxPerMl = (y1 - y0) / cap;
  const step = pxPerMl >= 3 ? 1 : pxPerMl >= 1.2 ? 2 : 5;
  const size = Math.max(8, Math.min(11, w * 0.95));
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.7);
  g.lineWidth = 1;
  for (let v = 0; v <= cap + 1e-9; v += step) {
    const y = y0 + v * pxPerMl;
    const major = Math.abs(v % 5) < 1e-9;
    g.beginPath();
    g.moveTo(o.x - hw, y);
    g.lineTo(o.x - hw + (major ? w * 0.85 : w * 0.45), y);
    g.stroke();
    if (major && (v % 10 === 0 || pxPerMl * 5 >= size * 1.2)) {
      subText(g, formatNumber(v, o.lang, { decimals: 0 }), o.x - hw - 3, y, { size, family: t.font, color: t.muted, align: 'right' });
    }
  }
  g.restore();
  // Hahn (Kunststoffküken) und Auslaufspitze
  const cockY = tubeBottom + o.h * 0.05;
  const c = glassColors(t);
  g.save();
  g.fillStyle = c.fill;
  g.strokeStyle = c.edge;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(o.x - hw * 0.5, tubeBottom);
  g.lineTo(o.x - hw * 0.5, o.top + o.h * 0.95);
  g.lineTo(o.x - 1, o.top + o.h);
  g.lineTo(o.x + 1, o.top + o.h);
  g.lineTo(o.x + hw * 0.5, o.top + o.h * 0.95);
  g.lineTo(o.x + hw * 0.5, tubeBottom);
  g.fill();
  g.stroke();
  // Küken
  const kw = w * 1.3;
  const kh = w * 0.9;
  g.fillStyle = plasticGradient(g, o.x - kw / 2, cockY - kh / 2, kw, kh, t, t.series[0]);
  roundRect(g, o.x - kw / 2, cockY - kh / 2, kw, kh, kh * 0.4);
  g.fill();
  // Griff
  const gl = w * 2.6;
  const gt = Math.max(3, w * 0.42);
  g.save();
  g.translate(o.x + kw / 2 + gl * 0.05, cockY);
  if (o.open) g.rotate(Math.PI / 2);
  g.fillStyle = plasticGradient(g, 0, -gt / 2, gl, gt, t, t.series[0]);
  roundRect(g, 0, -gt / 2, gl, gt, gt / 2);
  g.fill();
  g.restore();
  g.restore();
}

/**
 * Lupe auf die Skala der Bürette: Ausschnitt um die Ablesung mit Strichen je
 * 0,1 ml, Zahlen je ml und dem Meniskus (Ablesung am tiefsten Punkt).
 */
export function drawBuretteZoom(
  g: CanvasRenderingContext2D,
  o: { cx: number; cy: number; r: number; reading: number; theme: ChemTheme; lang: Lang; liquid?: string; capacity?: number },
): void {
  const t = o.theme;
  const cap = o.capacity ?? 50;
  const reading = Math.max(0, Math.min(cap, o.reading));
  const pxPerMl = o.r * 0.8; // ±1,25 ml sichtbar
  const Y = (v: number) => o.cy + (v - reading) * pxPerMl;
  const tubeHw = o.r * 0.42;
  const liquid = o.liquid ?? liquidColor(t);
  const c = glassColors(t);
  g.save();
  softShadow(g, t.dark, 12, 3);
  g.fillStyle = t.bg;
  g.beginPath();
  g.arc(o.cx, o.cy, o.r, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.save();
  g.beginPath();
  g.arc(o.cx, o.cy, o.r - 1, 0, Math.PI * 2);
  g.clip();
  // Röhre
  g.fillStyle = c.fill;
  g.fillRect(o.cx - tubeHw, o.cy - o.r, tubeHw * 2, o.r * 2);
  // Flüssigkeit unterhalb des Meniskus (Meniskus nach unten gewölbt)
  const m = tubeHw * 0.35;
  g.fillStyle = withAlpha(liquid, 0.85);
  g.beginPath();
  g.moveTo(o.cx - tubeHw, o.cy - m);
  g.quadraticCurveTo(o.cx, o.cy + m, o.cx + tubeHw, o.cy - m);
  g.lineTo(o.cx + tubeHw, o.cy + o.r);
  g.lineTo(o.cx - tubeHw, o.cy + o.r);
  g.closePath();
  g.fill();
  g.strokeStyle = mixColor(liquid, '#000000', 0.35);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(o.cx - tubeHw, o.cy - m);
  g.quadraticCurveTo(o.cx, o.cy + m, o.cx + tubeHw, o.cy - m);
  g.stroke();
  // Wände
  g.strokeStyle = c.edge;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(o.cx - tubeHw, o.cy - o.r);
  g.lineTo(o.cx - tubeHw, o.cy + o.r);
  g.moveTo(o.cx + tubeHw, o.cy - o.r);
  g.lineTo(o.cx + tubeHw, o.cy + o.r);
  g.stroke();
  // Striche 0,1 ml
  const size = Math.max(9, o.r * 0.17);
  g.strokeStyle = t.text;
  for (let k = Math.floor((reading - 1.4) * 10); k <= Math.ceil((reading + 1.4) * 10); k++) {
    const v = k / 10;
    if (v < 0 || v > cap) continue;
    const y = Y(v);
    const whole = k % 10 === 0;
    const half = k % 5 === 0;
    g.lineWidth = whole ? 1.6 : 1;
    g.beginPath();
    g.moveTo(o.cx - tubeHw, y);
    g.lineTo(o.cx - tubeHw + tubeHw * (whole ? 1.3 : half ? 0.9 : 0.55), y);
    g.stroke();
    if (whole) subText(g, formatNumber(v, o.lang, { decimals: 0 }), o.cx + tubeHw * 0.5, y, { size, family: t.font, weight: 600, color: t.text, align: 'left', halo: t.bg, haloWidth: 3 });
  }
  // Ableselinie am tiefsten Punkt des Meniskus
  g.strokeStyle = t.series[1]!;
  g.setLineDash([4, 3]);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(o.cx - o.r, o.cy);
  g.lineTo(o.cx + o.r, o.cy);
  g.stroke();
  g.restore();
  g.save();
  g.strokeStyle = t.axis;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(o.cx, o.cy, o.r, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/** Vollpipette: dünnes Rohr mit Bauch, Ringmarke oben; `level` 1 = bis zur Marke. */
export function drawPipette(g: CanvasRenderingContext2D, o: { x: number; top: number; h: number; theme: ChemTheme; level?: number; liquid?: string; volume?: number; lang?: Lang }): void {
  const t = o.theme;
  const w = Math.max(3, o.h * 0.022);
  const bw = Math.max(8, o.h * 0.075);
  const H = o.h;
  // Profil von der Spitze (unten) nach oben
  const profile: ProfilePoint[] = roundProfile(
    [
      [w * 0.25, 0],
      [w * 0.5, H * 0.08],
      [w * 0.5, H * 0.3],
      [bw, H * 0.38],
      [bw, H * 0.52],
      [w * 0.5, H * 0.6],
      [w * 0.5, H],
    ],
    6,
  );
  const mark = H * 0.82;
  drawVessel(g, profile, { x: o.x, y: o.top + H, theme: t, fillHeight: (o.level ?? 0) * mark, liquid: o.liquid, shadow: true, rim: false });
  g.save();
  g.strokeStyle = t.text;
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(o.x, o.top + H - mark, w * 0.6, 1.4, 0, 0, Math.PI * 2);
  g.stroke();
  if (o.volume && o.lang) subText(g, `${formatNumber(o.volume, o.lang, { decimals: 0 })} ml`, o.x + bw + 4, o.top + H * 0.55, { size: Math.max(8, Math.min(11, bw * 0.9)), family: t.font, color: t.muted, align: 'left' });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Magnetrührer und Rührfisch                                          */
/* ------------------------------------------------------------------ */

/** Magnetrührer (Gehäuse mit Heizplatte, Drehknöpfen und Leuchte). Oberkante der Platte bei `y - h`. */
export function drawMagneticStirrer(
  g: CanvasRenderingContext2D,
  o: {
    x: number;
    y: number;
    w: number;
    h: number;
    theme: ChemTheme;
    on?: boolean;
    /**
     * Foto des Geräts (Vorderansicht, auf den Inhalt zugeschnitten). Es wird so breit wie `w`
     * gezeichnet und steht unten auf `y`; die Höhe folgt dem Seitenverhältnis des Fotos, die
     * Stellfläche liegt bei `plateTop` (Anteil der Fotohöhe von oben, Standard 0,05).
     */
    image?: (CanvasImageSource & { width: number; height: number }) | null;
    plateTop?: number;
  },
): { plateY: number } {
  const t = o.theme;
  const x = o.x - o.w / 2;
  if (o.image) {
    const ih = (o.w * o.image.height) / o.image.width;
    g.drawImage(o.image, x, o.y - ih, o.w, ih);
    return { plateY: o.y - ih + ih * (o.plateTop ?? 0.05) };
  }
  const plateH = Math.max(4, o.h * 0.16);
  const bodyY = o.y - o.h + plateH;
  g.save();
  softShadow(g, t.dark, 12, 4);
  g.fillStyle = plasticGradient(g, x, bodyY, o.w, o.h - plateH, t);
  roundRect(g, x, bodyY, o.w, o.h - plateH, Math.min(10, o.h * 0.18));
  g.fill();
  g.restore();
  // Platte (Keramik/Metall), leicht gewölbt
  g.save();
  const pg = g.createLinearGradient(0, o.y - o.h, 0, bodyY + 2);
  pg.addColorStop(0, mixColor(t.bg, t.muted, t.dark ? 0.5 : 0.1));
  pg.addColorStop(1, mixColor(t.bg, t.muted, t.dark ? 0.7 : 0.35));
  g.fillStyle = pg;
  roundRect(g, x + o.w * 0.04, o.y - o.h, o.w * 0.92, plateH + 2, 3);
  g.fill();
  g.strokeStyle = withAlpha(t.axis, 0.5);
  g.lineWidth = 1;
  g.stroke();
  // Drehknöpfe
  const kr = Math.min(o.h * 0.2, o.w * 0.08);
  for (const [k, fx] of [[0, 0.28], [1, 0.72]] as const) {
    const kx = x + o.w * fx;
    const ky = bodyY + (o.h - plateH) * 0.55;
    const kg = g.createRadialGradient(kx - kr * 0.3, ky - kr * 0.3, kr * 0.1, kx, ky, kr);
    kg.addColorStop(0, mixColor(t.text, '#ffffff', 0.5));
    kg.addColorStop(1, mixColor(t.text, '#000000', 0.2));
    g.fillStyle = kg;
    g.beginPath();
    g.arc(kx, ky, kr, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = t.bg;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(kx, ky);
    g.lineTo(kx + kr * 0.8 * Math.cos(-Math.PI / 2 + k), ky + kr * 0.8 * Math.sin(-Math.PI / 2 + k));
    g.stroke();
  }
  // Leuchte
  const lx = x + o.w * 0.5;
  const ly = bodyY + (o.h - plateH) * 0.55;
  g.fillStyle = o.on ? t.series[3]! : withAlpha(t.muted, 0.6);
  g.beginPath();
  g.arc(lx, ly, Math.max(2, kr * 0.28), 0, Math.PI * 2);
  g.fill();
  g.restore();
  return { plateY: o.y - o.h };
}

/**
 * Rührfisch (PTFE-Stäbchen). `angle` ist die Drehung um die senkrechte Achse;
 * gezeichnet wird die Projektion (Länge · |cos|) wie von schräg oben.
 */
export function drawStirBar(g: CanvasRenderingContext2D, o: { x: number; y: number; length: number; angle: number; theme: ChemTheme }): void {
  const t = o.theme;
  const len = o.length;
  const th = Math.max(3, len * 0.22);
  // Projektion: Ellipse der Drehung (flach, Verhältnis 0,3)
  const dx = Math.cos(o.angle) * len * 0.5;
  const dy = Math.sin(o.angle) * len * 0.5 * 0.3;
  const ang = Math.atan2(dy, dx);
  const l = Math.hypot(dx, dy) * 2;
  g.save();
  g.translate(o.x, o.y - th / 2);
  g.rotate(ang);
  // PTFE: fast weiß
  const base = mixColor(t.bg, '#ffffff', t.dark ? 0.75 : 0.5);
  const grad = g.createLinearGradient(0, -th / 2, 0, th / 2);
  grad.addColorStop(0, mixColor(base, '#ffffff', 0.5));
  grad.addColorStop(0.5, base);
  grad.addColorStop(1, mixColor(base, '#000000', 0.25));
  g.fillStyle = grad;
  roundRect(g, -Math.max(l, th) / 2, -th / 2, Math.max(l, th), th, th / 2);
  g.fill();
  g.strokeStyle = withAlpha(t.axis, 0.6);
  g.lineWidth = 0.8;
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Elektrochemie                                                       */
/* ------------------------------------------------------------------ */

/** Elektrode (Metallblech) mit Anschlussklemme; Farbe z. B. `atomColor(colors, 'Cu')`. */
export function drawElectrode(g: CanvasRenderingContext2D, o: { x: number; top: number; bottom: number; w: number; color: string; theme: ChemTheme; label?: string }): void {
  const t = o.theme;
  const x = o.x - o.w / 2;
  g.save();
  softShadow(g, t.dark, 6, 2);
  const grad = g.createLinearGradient(x, 0, x + o.w, 0);
  grad.addColorStop(0, mixColor(o.color, '#000000', 0.25));
  grad.addColorStop(0.35, mixColor(o.color, '#ffffff', 0.35));
  grad.addColorStop(0.6, o.color);
  grad.addColorStop(1, mixColor(o.color, '#000000', 0.35));
  g.fillStyle = grad;
  g.fillRect(x, o.top, o.w, o.bottom - o.top);
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(mixColor(o.color, '#000000', 0.5), 0.7);
  g.lineWidth = 1;
  g.strokeRect(x + 0.5, o.top + 0.5, o.w - 1, o.bottom - o.top - 1);
  // Klemme
  const cw = o.w * 0.9;
  const ch = Math.max(6, o.w * 0.5);
  g.fillStyle = plasticGradient(g, o.x - cw / 2, o.top - ch * 0.6, cw, ch, t, t.series[1]);
  roundRect(g, o.x - cw / 2, o.top - ch * 0.6, cw, ch, 2);
  g.fill();
  if (o.label) subText(g, o.label, o.x, o.top + (o.bottom - o.top) * 0.28, { size: Math.max(11, Math.min(15, o.w * 0.8)), family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 4 });
  g.restore();
}

/** Salzbrücke: umgedrehtes U-Rohr mit Elektrolyt und Wattestopfen an den Enden. */
export function drawSaltBridge(g: CanvasRenderingContext2D, o: { x1: number; x2: number; top: number; bottom: number; w: number; theme: ChemTheme; liquid?: string }): void {
  const t = o.theme;
  const c = glassColors(t);
  const liquid = o.liquid ?? mixColor(t.series[3]!, t.bg, t.dark ? 0.3 : 0.5);
  const r = (o.x2 - o.x1) / 2;
  const cx = (o.x1 + o.x2) / 2;
  const path = new Path2D();
  path.moveTo(o.x1, o.bottom);
  path.lineTo(o.x1, o.top + r);
  path.arc(cx, o.top + r, r, Math.PI, 0);
  path.lineTo(o.x2, o.bottom);
  g.save();
  g.lineCap = 'butt';
  softShadow(g, t.dark, 6, 2);
  g.strokeStyle = c.edge;
  g.lineWidth = o.w + 3;
  g.stroke(path);
  g.restore();
  g.save();
  g.lineCap = 'butt';
  g.strokeStyle = withAlpha(liquid, 0.9);
  g.lineWidth = o.w;
  g.stroke(path);
  g.strokeStyle = c.shine;
  g.lineWidth = Math.max(1, o.w * 0.2);
  g.stroke(path);
  // Wattestopfen
  for (const x of [o.x1, o.x2]) {
    g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.8) : mixColor(t.bg, t.muted, 0.06);
    roundRect(g, x - o.w / 2, o.bottom - o.w * 0.9, o.w, o.w * 0.9, o.w * 0.3);
    g.fill();
    g.strokeStyle = withAlpha(t.axis, 0.4);
    g.lineWidth = 0.8;
    g.stroke();
  }
  g.restore();
}

/** Kabel als weich hängende Kurve. */
export function drawCable(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, sag = 20): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.bezierCurveTo(x1, y1 + sag, x2, y2 + sag, x2, y2);
  g.stroke();
  g.restore();
}

/**
 * Messgerät mit Digitalanzeige (Voltmeter, pH-Meter). `value` ist der fertig
 * formatierte Wert (z. B. aus `formatNumber`). Gibt die Lage der Buchsen zurück.
 */
export function drawMeter(
  g: CanvasRenderingContext2D,
  o: { x: number; y: number; w: number; h: number; value: string; unit: string; theme: ChemTheme; label?: string },
): { minus: { x: number; y: number }; plus: { x: number; y: number } } {
  const t = o.theme;
  const x = o.x - o.w / 2;
  const y = o.y - o.h / 2;
  g.save();
  softShadow(g, t.dark, 12, 4);
  g.fillStyle = plasticGradient(g, x, y, o.w, o.h, t);
  roundRect(g, x, y, o.w, o.h, Math.min(12, o.h * 0.14));
  g.fill();
  g.restore();
  g.save();
  // Anzeige
  const dx = x + o.w * 0.1;
  const dy = y + o.h * 0.12;
  const dw = o.w * 0.8;
  const dh = o.h * 0.42;
  const lcd = t.dark ? mixColor(t.series[2]!, '#000000', 0.55) : mixColor(t.series[2]!, '#ffffff', 0.82);
  g.fillStyle = lcd;
  roundRect(g, dx, dy, dw, dh, 4);
  g.fill();
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 1.2;
  g.stroke();
  const size = Math.min(dh * 0.62, dw / Math.max(4, o.value.length + o.unit.length * 0.6) * 1.5);
  g.font = `600 ${size}px ${t.font}`;
  g.fillStyle = t.dark ? mixColor(t.series[2]!, '#ffffff', 0.6) : t.text;
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  g.font = `500 ${size * 0.55}px ${t.font}`;
  const uw = g.measureText(o.unit).width;
  g.fillText(o.unit, dx + dw - 6, dy + dh * 0.58);
  g.font = `600 ${size}px ${t.font}`;
  g.fillText(o.value, dx + dw - 10 - uw, dy + dh * 0.55);
  if (o.label) subText(g, o.label, o.x, y + o.h * 0.66, { size: Math.max(9, o.h * 0.1), family: t.font, weight: 600, color: t.text });
  // Buchsen
  const by = y + o.h * 0.84;
  const br = Math.max(3, o.h * 0.07);
  const minus = { x: x + o.w * 0.28, y: by };
  const plus = { x: x + o.w * 0.72, y: by };
  for (const [p, col] of [[minus, t.text], [plus, t.series[1]!]] as const) {
    const bg = g.createRadialGradient(p.x - br * 0.3, p.y - br * 0.3, br * 0.1, p.x, p.y, br);
    bg.addColorStop(0, mixColor(col, '#ffffff', 0.4));
    bg.addColorStop(1, col);
    g.fillStyle = bg;
    g.beginPath();
    g.arc(p.x, p.y, br, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  return { minus, plus };
}

/** Anschlüsse eines Verbrauchers (links, rechts) für `drawCable`. */
export interface DeviceTerminals {
  left: { x: number; y: number };
  right: { x: number; y: number };
}

/** Sockel mit zwei Klemmen; gemeinsam für Lampe, Motor und Widerstand. */
function drawDeviceBase(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: ChemTheme): DeviceTerminals {
  g.save();
  softShadow(g, t.dark, 8, 3);
  g.fillStyle = plasticGradient(g, x - w / 2, y - h, w, h, t);
  roundRect(g, x - w / 2, y - h, w, h, Math.min(6, h * 0.3));
  g.fill();
  g.restore();
  const r = Math.max(3, h * 0.2);
  const left = { x: x - w / 2 + r * 1.8, y: y - h / 2 };
  const right = { x: x + w / 2 - r * 1.8, y: y - h / 2 };
  g.save();
  for (const [p, col] of [[left, t.text], [right, t.series[1]!]] as const) {
    const bg = g.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
    bg.addColorStop(0, mixColor(col, '#ffffff', 0.4));
    bg.addColorStop(1, col);
    g.fillStyle = bg;
    g.beginPath();
    g.arc(p.x, p.y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  return { left, right };
}

/**
 * Glühlampe in Fassung auf einem Sockel. `brightness` 0 (aus) bis 1 (hell):
 * Glühwendel und Schein werden heller. `y` ist die Unterkante des Sockels.
 */
export function drawLightBulb(g: CanvasRenderingContext2D, o: { x: number; y: number; size: number; theme: ChemTheme; brightness?: number }): DeviceTerminals {
  const t = o.theme;
  const s = o.size;
  const b = Math.max(0, Math.min(1, o.brightness ?? 0));
  const baseH = s * 0.28;
  const terminals = drawDeviceBase(g, o.x, o.y, s * 1.3, baseH, t);
  const capTop = o.y - baseH - s * 0.32;
  const cx = o.x;
  const cy = capTop - s * 0.36;
  const r = s * 0.42;
  const warm = t.series[3]!;
  g.save();
  // Schein
  if (b > 0.02) {
    const halo = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * (1.6 + b));
    halo.addColorStop(0, withAlpha(mixColor(warm, '#ffffff', 0.55), 0.55 * b));
    halo.addColorStop(1, withAlpha(warm, 0));
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, r * (1.6 + b), 0, Math.PI * 2);
    g.fill();
  }
  // Gewinde/Fassung
  const capW = r * 0.95;
  g.fillStyle = plasticGradient(g, cx - capW / 2, capTop, capW, s * 0.32, t, t.muted);
  roundRect(g, cx - capW / 2, capTop, capW, s * 0.32, 2);
  g.fill();
  g.strokeStyle = withAlpha(t.bg, 0.5);
  g.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const yy = capTop + (s * 0.32 * i) / 4;
    g.beginPath();
    g.moveTo(cx - capW / 2, yy);
    g.lineTo(cx + capW / 2, yy);
    g.stroke();
  }
  // Glaskolben
  const glass = glassColors(t);
  const path = new Path2D();
  path.moveTo(cx - capW / 2, capTop);
  path.bezierCurveTo(cx - capW / 2, capTop - r * 0.3, cx - r, cy + r * 0.6, cx - r, cy);
  path.arc(cx, cy, r, Math.PI, 0);
  path.bezierCurveTo(cx + r, cy + r * 0.6, cx + capW / 2, capTop - r * 0.3, cx + capW / 2, capTop);
  path.closePath();
  g.fillStyle = b > 0.02 ? withAlpha(mixColor(warm, '#ffffff', 0.7), 0.25 + 0.5 * b) : glass.fill;
  g.fill(path);
  g.strokeStyle = glass.edge;
  g.lineWidth = 1.4;
  g.stroke(path);
  // Glühwendel
  const fy = cy + r * 0.05;
  g.strokeStyle = b > 0.02 ? mixColor(warm, '#ffffff', 0.25 + 0.5 * b) : t.muted;
  g.lineWidth = b > 0.02 ? 1.6 + b : 1.2;
  g.beginPath();
  g.moveTo(cx - capW * 0.25, capTop);
  g.lineTo(cx - r * 0.35, fy);
  for (let i = 0; i <= 6; i++) g.lineTo(cx - r * 0.35 + (r * 0.7 * i) / 6, fy + (i % 2 ? -r * 0.12 : 0));
  g.lineTo(cx + capW * 0.25, capTop);
  g.stroke();
  // Glanz
  g.strokeStyle = glass.shine;
  g.lineWidth = Math.max(1.5, r * 0.08);
  g.beginPath();
  g.arc(cx, cy, r * 0.72, Math.PI * 1.15, Math.PI * 1.45);
  g.stroke();
  // Zuleitungen zum Sockel
  g.strokeStyle = t.muted;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(cx - capW * 0.3, capTop + s * 0.32);
  g.lineTo(terminals.left.x, o.y - baseH);
  g.moveTo(cx + capW * 0.3, capTop + s * 0.32);
  g.lineTo(terminals.right.x, o.y - baseH);
  g.stroke();
  g.restore();
  return terminals;
}

/**
 * Kleiner Elektromotor mit Propeller auf einem Sockel. `angle` dreht den
 * Propeller (rad), die Simulation zählt ihn mit der Drehzahl hoch.
 */
export function drawMotor(g: CanvasRenderingContext2D, o: { x: number; y: number; size: number; theme: ChemTheme; angle?: number }): DeviceTerminals {
  const t = o.theme;
  const s = o.size;
  const baseH = s * 0.28;
  const terminals = drawDeviceBase(g, o.x, o.y, s * 1.3, baseH, t);
  const bodyW = s * 0.62;
  const bodyH = s * 0.5;
  const bx = o.x - bodyW / 2;
  const by = o.y - baseH - bodyH;
  g.save();
  // Gehäuse (Zylinder, liegend von vorn als abgerundetes Rechteck)
  softShadow(g, t.dark, 6, 2);
  const grad = g.createLinearGradient(0, by, 0, by + bodyH);
  const c = t.dark ? mixColor(t.bg, '#ffffff', 0.45) : mixColor(t.bg, t.muted, 0.45);
  grad.addColorStop(0, mixColor(c, '#ffffff', 0.45));
  grad.addColorStop(0.5, c);
  grad.addColorStop(1, mixColor(c, '#000000', 0.3));
  g.fillStyle = grad;
  roundRect(g, bx, by, bodyW, bodyH, bodyH * 0.25);
  g.fill();
  g.restore();
  g.save();
  // Achse und Propeller (von vorn: zwei Flügel)
  const ax = o.x;
  const ay = by - s * 0.12;
  g.strokeStyle = t.muted;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(ax, by);
  g.lineTo(ax, ay);
  g.stroke();
  const a = o.angle ?? 0;
  const len = s * 0.55;
  g.fillStyle = withAlpha(t.series[0]!, 0.85);
  for (const k of [0, Math.PI]) {
    const ca = Math.cos(a + k);
    // Flügel als flache Ellipse, horizontal verkürzt (Drehung um die senkrechte Achse)
    g.beginPath();
    g.ellipse(ax + (ca * len) / 2, ay, Math.abs(ca) * len * 0.5 + 1, s * 0.07, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = t.text;
  g.beginPath();
  g.arc(ax, ay, Math.max(2, s * 0.05), 0, Math.PI * 2);
  g.fill();
  // Zuleitungen
  g.strokeStyle = t.muted;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(bx + bodyW * 0.2, by + bodyH);
  g.lineTo(terminals.left.x, o.y - baseH);
  g.moveTo(bx + bodyW * 0.8, by + bodyH);
  g.lineTo(terminals.right.x, o.y - baseH);
  g.stroke();
  g.restore();
  return terminals;
}

/**
 * Widerstand (Bauteil mit Farbringen) auf einem Sockel, z. B. als Verbraucher
 * mit festem Wert. `label` steht darunter (z. B. „10 Ω“).
 */
export function drawResistor(g: CanvasRenderingContext2D, o: { x: number; y: number; size: number; theme: ChemTheme; label?: string }): DeviceTerminals {
  const t = o.theme;
  const s = o.size;
  const baseH = s * 0.28;
  const terminals = drawDeviceBase(g, o.x, o.y, s * 1.3, baseH, t);
  const w = s * 0.7;
  const h = s * 0.24;
  const cy = o.y - baseH - s * 0.3;
  g.save();
  g.strokeStyle = t.muted;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(terminals.left.x, o.y - baseH);
  g.lineTo(terminals.left.x, cy);
  g.lineTo(o.x - w / 2, cy);
  g.moveTo(o.x + w / 2, cy);
  g.lineTo(terminals.right.x, cy);
  g.lineTo(terminals.right.x, o.y - baseH);
  g.stroke();
  const body = mixColor(t.series[3]!, t.bg, t.dark ? 0.35 : 0.55);
  g.fillStyle = plasticGradient(g, o.x - w / 2, cy - h / 2, w, h, t, body);
  roundRect(g, o.x - w / 2, cy - h / 2, w, h, h * 0.45);
  g.fill();
  const rings = [t.series[4]!, t.text, t.series[1]!, t.series[3]!];
  rings.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect(o.x - w * 0.3 + i * w * 0.16, cy - h / 2 + 1, w * 0.06, h - 2);
  });
  if (o.label) subText(g, o.label, o.x, o.y + s * 0.18, { size: Math.max(10, s * 0.16), family: t.font, weight: 600, color: t.text, halo: t.bg, haloWidth: 3 });
  g.restore();
  return terminals;
}

/**
 * Gaselektrode (z. B. Standard-Wasserstoff-Halbzelle): platiniertes
 * Platinblech in einer Glasglocke mit seitlichem Gaseinlass, unten offen.
 * `bubbles` (0–1) zeigt aufsteigende Gasbläschen, `time` bewegt sie.
 * Gibt den Anschlusspunkt oben zurück.
 */
export function drawGasElectrode(
  g: CanvasRenderingContext2D,
  o: { x: number; top: number; bottom: number; w: number; theme: ChemTheme; color: string; gas?: string; bubbles?: number; time?: number },
): { terminal: { x: number; y: number } } {
  const t = o.theme;
  const glass = glassColors(t);
  const H = o.bottom - o.top;
  const bellW = o.w;
  const bellTop = o.top + H * 0.12;
  const plateTop = o.top + H * 0.55;
  g.save();
  // Zuleitung zum Platinblech
  g.strokeStyle = t.muted;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(o.x, o.top);
  g.lineTo(o.x, plateTop);
  g.stroke();
  // Platinblech (schwarz platiniert)
  const pw = bellW * 0.42;
  const ph = H * 0.3;
  const pg = g.createLinearGradient(o.x - pw / 2, 0, o.x + pw / 2, 0);
  pg.addColorStop(0, mixColor(o.color, '#000000', 0.4));
  pg.addColorStop(0.4, mixColor(o.color, '#ffffff', 0.25));
  pg.addColorStop(1, mixColor(o.color, '#000000', 0.45));
  g.fillStyle = pg;
  g.fillRect(o.x - pw / 2, plateTop, pw, ph);
  // Gasbläschen
  const nb = Math.round(10 * Math.max(0, Math.min(1, o.bubbles ?? 0)));
  const time = o.time ?? 0;
  g.fillStyle = withAlpha(t.bg, 0.85);
  g.strokeStyle = withAlpha(t.axis, 0.6);
  g.lineWidth = 0.8;
  for (let i = 0; i < nb; i++) {
    const ph0 = (i * 0.37 + time * 0.25) % 1;
    const bx = o.x + (((i * 7) % 5) / 4 - 0.5) * pw * 0.9;
    const by = plateTop + ph * 1.1 - ph0 * ph * 1.1;
    g.beginPath();
    g.arc(bx, by, 1.5 + (i % 3), 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  // Glasglocke (unten offen) mit seitlichem Einlass
  const path = new Path2D();
  path.moveTo(o.x - bellW / 2, o.bottom);
  path.lineTo(o.x - bellW / 2, bellTop + bellW * 0.3);
  path.quadraticCurveTo(o.x - bellW / 2, bellTop, o.x - bellW * 0.15, bellTop);
  path.lineTo(o.x + bellW * 0.15, bellTop);
  path.quadraticCurveTo(o.x + bellW / 2, bellTop, o.x + bellW / 2, bellTop + bellW * 0.3);
  path.lineTo(o.x + bellW / 2, o.bottom);
  g.fillStyle = glass.fill;
  g.fill(path);
  g.strokeStyle = glass.edge;
  g.lineWidth = 1.6;
  g.stroke(path);
  // Einlassrohr
  const iy = bellTop + bellW * 0.45;
  g.lineWidth = Math.max(3, bellW * 0.14);
  g.strokeStyle = glass.edge;
  g.beginPath();
  g.moveTo(o.x + bellW / 2, iy);
  g.lineTo(o.x + bellW * 1.05, iy);
  g.lineTo(o.x + bellW * 1.05, iy - H * 0.2);
  g.stroke();
  g.strokeStyle = glass.shine;
  g.lineWidth = 1;
  g.stroke();
  if (o.gas) subText(g, o.gas, o.x + bellW * 1.05, iy - H * 0.2 - 8, { size: Math.max(10, bellW * 0.32), family: t.font, weight: 600, color: t.text, halo: t.bg, haloWidth: 3 });
  g.restore();
  return { terminal: { x: o.x, y: o.top } };
}

/* ------------------------------------------------------------------ */
/* Reagenzglas                                                          */
/* ------------------------------------------------------------------ */

/** Profil eines Reagenzglases mit rundem Boden (Breite Standard 16 % der Höhe). */
export function testTubeProfile(h: number, w = h * 0.16): ProfilePoint[] {
  const r = w / 2;
  const pts: ProfilePoint[] = [];
  for (let k = 0; k <= 8; k++) {
    const a = (Math.PI / 2) * (k / 8);
    pts.push([r * Math.sin(a), r - r * Math.cos(a)]);
  }
  pts.push([r, h]);
  return pts;
}

export interface TestTubeOptions {
  /** Mitte unten (tiefster Punkt des runden Bodens) */
  x: number;
  y: number;
  h: number;
  /** Außenbreite (Standard 16 % der Höhe) */
  w?: number;
  theme: ChemTheme;
  /** Füllstand der (unteren) Flüssigkeit, 0–1 der Höhe */
  level?: number;
  liquid?: string;
  /**
   * Zweite, leichtere Phase obenauf (z. B. Heptan beim Ausschütteln):
   * Dicke als Anteil der Höhe und Farbe.
   */
  upper?: { level: number; color: string };
}

export interface TestTubeGeometry {
  /** Innere halbe Breite im zylindrischen Teil */
  halfWidth: number;
  /** y der Flüssigkeitsoberfläche (ganz oben, bei zwei Phasen die obere) */
  surface: number;
  /** y der Grenzfläche zwischen den Phasen (ohne zweite Phase = surface) */
  boundary: number;
  /** y der Öffnung */
  top: number;
}

/**
 * Reagenzglas mit runder Kuppe, optional mit zweiter Phase obenauf. Gibt die
 * Lage von Oberfläche und Grenzfläche zurück, damit die Simulation Streifen,
 * Beläge oder Bläschen passend hineinzeichnen kann.
 */
export function drawTestTube(g: CanvasRenderingContext2D, o: TestTubeOptions): TestTubeGeometry {
  const w = o.w ?? o.h * 0.16;
  const profile = testTubeProfile(o.h, w);
  const lower = Math.max(0, Math.min(0.95, o.level ?? 0)) * o.h;
  const upper = o.upper ? Math.max(0, Math.min(0.95 - lower / o.h, o.upper.level)) * o.h : 0;
  drawVessel(g, profile, { x: o.x, y: o.y, theme: o.theme, fillHeight: lower, liquid: o.liquid, rim: true });
  const boundary = o.y - lower;
  const surface = boundary - upper;
  if (o.upper && upper > 0.5) {
    // Obere Phase als Band zwischen Grenzfläche und Oberfläche, im Glas beschnitten
    const inner = profilePath(profile, o.x, o.y, 1.6);
    const hw = w / 2;
    g.save();
    g.clip(inner);
    g.globalAlpha = o.theme.dark ? 0.78 : 0.72;
    const lg = g.createLinearGradient(o.x - hw, 0, o.x + hw, 0);
    lg.addColorStop(0, mixColor(o.upper.color, '#000000', 0.15));
    lg.addColorStop(0.5, o.upper.color);
    lg.addColorStop(1, mixColor(o.upper.color, '#000000', 0.2));
    g.fillStyle = lg;
    g.fillRect(o.x - hw - 2, surface, w + 4, upper);
    g.globalAlpha = 1;
    g.strokeStyle = mixColor(o.upper.color, '#ffffff', 0.45);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(o.x - hw, surface);
    g.lineTo(o.x + hw, surface);
    g.moveTo(o.x - hw, boundary);
    g.lineTo(o.x + hw, boundary);
    g.stroke();
    g.restore();
  }
  return { halfWidth: w / 2 - 1.6, surface, boundary, top: o.y - o.h };
}

/** pH-Einstabmesskette: Glasschaft mit Kugelmembran unten, Kappe und Kabel oben. */
export function drawPhProbe(g: CanvasRenderingContext2D, o: { x: number; top: number; bottom: number; w: number; theme: ChemTheme }): { cable: { x: number; y: number } } {
  const t = o.theme;
  const hw = o.w / 2;
  const H = o.bottom - o.top;
  const profile = roundProfile([[hw * 0.5, 0], [hw * 0.85, H * 0.04], [hw * 0.6, H * 0.1], [hw, H * 0.16], [hw, H]], 4);
  drawVessel(g, profile, { x: o.x, y: o.bottom, theme: t, fillHeight: H * 0.75, liquid: mixColor(t.series[4]!, t.bg, 0.6), rim: false });
  // Innenableitung (Draht)
  g.save();
  g.strokeStyle = t.muted;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(o.x, o.top + H * 0.1);
  g.lineTo(o.x, o.bottom - H * 0.05);
  g.stroke();
  // Kappe
  const capH = Math.max(10, H * 0.12);
  g.fillStyle = plasticGradient(g, o.x - hw - 1, o.top - capH, o.w + 2, capH, t, t.text);
  roundRect(g, o.x - hw - 1, o.top - capH, o.w + 2, capH + 2, 3);
  g.fill();
  g.restore();
  return { cable: { x: o.x, y: o.top - capH } };
}

/* ------------------------------------------------------------------ */
/* Thermometer und Kalorimeter                                         */
/* ------------------------------------------------------------------ */

export interface ThermometerOptions {
  x: number;
  top: number;
  bottom: number;
  theme: ChemTheme;
  lang: Lang;
  /** Temperatur in °C */
  value: number;
  min?: number;
  max?: number;
  /** Zahlen an der Skala alle `labelStep` °C (Standard 20) */
  labelStep?: number;
  /** Striche alle `step` °C (Standard 5) */
  step?: number;
  /** Skala zeigen (Standard ja) */
  scale?: boolean;
}

/** Glasthermometer mit roter Flüssigkeit und Skala. */
export function drawThermometer(g: CanvasRenderingContext2D, o: ThermometerOptions): void {
  const t = o.theme;
  const min = o.min ?? 0;
  const max = o.max ?? 100;
  const H = o.bottom - o.top;
  const w = Math.max(6, Math.min(14, H * 0.05));
  const bulbR = w * 0.95;
  const s0 = o.bottom - bulbR * 2.2;
  const s1 = o.top + w;
  const Y = (v: number) => s0 + ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * (s1 - s0);
  const c = glassColors(t);
  const red = t.series[1]!;
  g.save();
  softShadow(g, t.dark, 6, 2);
  g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.12) : mixColor(t.bg, t.series[5]!, 0.06);
  roundRect(g, o.x - w / 2, o.top, w, H - bulbR, w / 2);
  g.fill();
  g.beginPath();
  g.arc(o.x, o.bottom - bulbR, bulbR, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.save();
  g.strokeStyle = c.edge;
  g.lineWidth = 1.2;
  roundRect(g, o.x - w / 2, o.top, w, H - bulbR, w / 2);
  g.stroke();
  // Kugel und Kapillare
  const rg = g.createRadialGradient(o.x - bulbR * 0.3, o.bottom - bulbR * 1.3, bulbR * 0.1, o.x, o.bottom - bulbR, bulbR);
  rg.addColorStop(0, mixColor(red, '#ffffff', 0.45));
  rg.addColorStop(1, mixColor(red, '#000000', 0.15));
  g.fillStyle = rg;
  g.beginPath();
  g.arc(o.x, o.bottom - bulbR, bulbR * 0.78, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = red;
  const cap = Math.max(1.6, w * 0.24);
  g.fillRect(o.x - cap / 2, Y(o.value), cap, o.bottom - bulbR - Y(o.value));
  // Skala
  if (o.scale !== false) {
    const step = o.step ?? 5;
    const labelStep = o.labelStep ?? 20;
    const size = Math.max(8, Math.min(11, w * 0.95));
    g.strokeStyle = withAlpha(t.text, 0.65);
    g.lineWidth = 1;
    for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) {
      const y = Y(v);
      const major = Math.abs(v % labelStep) < 1e-9;
      g.beginPath();
      g.moveTo(o.x + w / 2 - (major ? w * 0.45 : w * 0.25), y);
      g.lineTo(o.x + w / 2, y);
      g.stroke();
      if (major) subText(g, formatNumber(v, o.lang, { decimals: 0 }), o.x + w / 2 + 3, y, { size, family: t.font, color: t.muted, align: 'left' });
    }
  }
  g.restore();
}

/**
 * Kalorimeter: isoliertes Gefäß (Dewar) mit Deckel, darin Flüssigkeit; Thermometer
 * und Rührer stecken im Deckel. Gibt die Innenmaße zurück.
 */
export function drawCalorimeter(
  g: CanvasRenderingContext2D,
  o: { x: number; y: number; w: number; h: number; theme: ChemTheme; lang: Lang; level?: number; liquid?: string; temperature?: number; min?: number; max?: number },
): { inner: { x: number; y: number; w: number; h: number } } {
  const t = o.theme;
  const x = o.x - o.w / 2;
  const lidH = Math.max(8, o.h * 0.08);
  const wall = Math.max(6, o.w * 0.09);
  const bodyTop = o.y - o.h + lidH;
  const inner = { x: x + wall, y: bodyTop + wall * 0.3, w: o.w - 2 * wall, h: o.h - lidH - wall * 1.3 };
  // Thermometer und Rührer hinter dem Gefäß (sie stecken durch den Deckel)
  const thermoX = o.x + inner.w * 0.22;
  drawThermometer(g, { x: thermoX, top: o.y - o.h - o.h * 0.35, bottom: inner.y + inner.h * 0.92, theme: t, lang: o.lang, value: o.temperature ?? 20, min: o.min ?? 0, max: o.max ?? 50, labelStep: 10, step: 2, scale: true });
  // Außenmantel (Kunststoff)
  g.save();
  softShadow(g, t.dark, 14, 5);
  g.fillStyle = plasticGradient(g, x, bodyTop, o.w, o.h - lidH, t);
  roundRect(g, x, bodyTop, o.w, o.h - lidH, Math.min(12, o.w * 0.08));
  g.fill();
  g.restore();
  // Innengefäß mit Flüssigkeit (aufgeschnitten gezeichnet)
  g.save();
  const mirror = g.createLinearGradient(inner.x, 0, inner.x + inner.w, 0);
  const m = t.dark ? mixColor(t.bg, '#ffffff', 0.3) : mixColor(t.bg, t.muted, 0.25);
  mirror.addColorStop(0, mixColor(m, '#000000', 0.2));
  mirror.addColorStop(0.3, mixColor(m, '#ffffff', 0.5));
  mirror.addColorStop(1, mixColor(m, '#000000', 0.25));
  g.fillStyle = mirror;
  roundRect(g, inner.x, inner.y, inner.w, inner.h, Math.min(10, inner.w * 0.1));
  g.fill();
  const lv = Math.max(0, Math.min(1, o.level ?? 0.7));
  if (lv > 0) {
    const ly = inner.y + inner.h * (1 - lv * 0.95);
    g.save();
    roundRect(g, inner.x + 3, inner.y, inner.w - 6, inner.h - 3, Math.min(8, inner.w * 0.08));
    g.clip();
    g.fillStyle = withAlpha(o.liquid ?? liquidColor(t), 0.85);
    g.fillRect(inner.x, ly, inner.w, inner.y + inner.h - ly);
    g.restore();
  }
  g.restore();
  // Rührer (Stab mit Ring)
  const sx = o.x - inner.w * 0.22;
  g.save();
  g.strokeStyle = t.muted;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(sx, o.y - o.h - o.h * 0.22);
  g.lineTo(sx, inner.y + inner.h * 0.8);
  g.stroke();
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(sx, inner.y + inner.h * 0.82, inner.w * 0.16, 3, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  // Deckel
  g.save();
  g.fillStyle = plasticGradient(g, x - 3, o.y - o.h, o.w + 6, lidH, t, t.series[0]);
  roundRect(g, x - 3, o.y - o.h, o.w + 6, lidH, 4);
  g.fill();
  g.restore();
  return { inner };
}
