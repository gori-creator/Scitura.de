/**
 * Weitere Laborgeräte im Stil von `lab.ts`: Reagenzglas, Standzylinder (mit
 * Glasplatte), Laborleuchte mit Lichtkegel. Glas und Inhalt sind gezeichnet,
 * weil sich Füllstand, Farbe und Gasfarbe ändern; die Leuchte ist die
 * gezeichnete Ersatzgrafik für ein Foto (QUALITAET-CHEMIE 4.1) und der
 * Lichtkegel liegt immer gezeichnet darüber.
 */
import { roundRect, softShadow, withAlpha } from '../../draw';
import type { ChemTheme } from './atoms';
import { mixColor } from './colors';
import { drawVessel, glassColors, profileHalfWidth, type ProfilePoint } from './lab';

/* ------------------------------------------------------------------ */
/* Gas über der Flüssigkeit                                            */
/* ------------------------------------------------------------------ */

/** Füllt den Innenraum eines Profils zwischen zwei Höhen mit einer Gasfarbe (leicht nach oben verblassend). */
function drawGasFill(g: CanvasRenderingContext2D, profile: readonly ProfilePoint[], x: number, y: number, from: number, to: number, color: string, alpha: number): void {
  if (!(alpha > 0.005) || to <= from) return;
  g.save();
  g.beginPath();
  // Innenkontur als Polygon (1,6 px Wand)
  const pts: [number, number][] = [];
  for (const [hw, h] of profile) if (h >= from - 1e-9 && h <= to + 1e-9) pts.push([hw, h]);
  const hwFrom = profileHalfWidth(profile, from);
  const hwTo = profileHalfWidth(profile, to);
  const right: [number, number][] = [[hwFrom, from], ...pts, [hwTo, to]];
  g.moveTo(x - Math.max(0, hwFrom - 1.6), y - from);
  for (const [hw, h] of right) g.lineTo(x + Math.max(0, hw - 1.6), y - h);
  for (let i = right.length - 1; i >= 0; i--) g.lineTo(x - Math.max(0, right[i]![0] - 1.6), y - right[i]![1]);
  g.closePath();
  const grad = g.createLinearGradient(0, y - from, 0, y - to);
  grad.addColorStop(0, withAlpha(color, Math.min(1, alpha)));
  grad.addColorStop(1, withAlpha(color, Math.min(1, alpha * 0.55)));
  g.fillStyle = grad;
  g.fill();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Reagenzglas                                                         */
/* ------------------------------------------------------------------ */

/** Profil eines Reagenzglases mit rundem Boden (Halbkreis), Breite `w`. */
export function testTubeProfile(h: number, w = h * 0.14): ProfilePoint[] {
  const r = w / 2;
  const out: ProfilePoint[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    out.push([r * Math.sin(a), r * (1 - Math.cos(a))]);
  }
  out.push([r, h]);
  return out;
}

export interface TestTubeOptions {
  /** Mitte unten (tiefster Punkt der Rundung) */
  x: number;
  y: number;
  /** Höhe in px */
  h: number;
  /** Breite in px (Standard 14 % der Höhe) */
  w?: number;
  theme: ChemTheme;
  /** Füllstand 0…1 der Höhe */
  level?: number;
  liquid?: string;
  /** Gasraum über der Flüssigkeit: Farbe und Deckkraft 0…1 (z. B. Bromdampf) */
  gas?: string;
  gasAlpha?: number;
  /** Gummistopfen oben */
  stopper?: boolean;
  /** Drehung um den Boden in Bogenmaß (z. B. leicht schräg im Stativ) */
  tilt?: number;
}

/** Reagenzglas mit Flüssigkeit, optional Gas darüber und Stopfen. Gibt die Oberkante (Öffnung) zurück. */
export function drawTestTube(g: CanvasRenderingContext2D, o: TestTubeOptions): { mouthY: number; halfWidth: number } {
  const w = o.w ?? o.h * 0.14;
  const profile = testTubeProfile(o.h, w);
  const fill = Math.max(0, Math.min(1, o.level ?? 0)) * o.h;
  g.save();
  if (o.tilt) {
    g.translate(o.x, o.y);
    g.rotate(o.tilt);
    g.translate(-o.x, -o.y);
  }
  if (o.gas) drawGasFill(g, profile, o.x, o.y, fill, o.h - (o.stopper ? w * 0.6 : 0), o.gas, o.gasAlpha ?? 0.3);
  drawVessel(g, profile, { x: o.x, y: o.y, theme: o.theme, fillHeight: fill, liquid: o.liquid, shadow: true });
  if (o.stopper) drawStopper(g, o.x, o.y - o.h, w, o.theme);
  g.restore();
  return { mouthY: o.y - o.h, halfWidth: w / 2 };
}

/** Gummistopfen (Kegelstumpf), Unterkante in Höhe `y` an der Öffnung der Breite `w`. */
export function drawStopper(g: CanvasRenderingContext2D, x: number, y: number, w: number, t: ChemTheme): void {
  const bottom = w * 0.42;
  const top = w * 0.62;
  const sink = w * 0.55;
  const hgt = w * 0.95;
  const base = t.dark ? mixColor(t.series[3]!, t.bg, 0.35) : mixColor(t.series[3]!, '#000000', 0.15);
  g.save();
  const grad = g.createLinearGradient(x - top, 0, x + top, 0);
  grad.addColorStop(0, mixColor(base, '#000000', 0.3));
  grad.addColorStop(0.35, mixColor(base, '#ffffff', 0.2));
  grad.addColorStop(1, mixColor(base, '#000000', 0.35));
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(x - bottom, y + sink);
  g.lineTo(x + bottom, y + sink);
  g.lineTo(x + top, y + sink - hgt);
  g.lineTo(x - top, y + sink - hgt);
  g.closePath();
  g.fill();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Standzylinder                                                        */
/* ------------------------------------------------------------------ */

/** Profil eines Standzylinders ohne Fuß (flacher Boden, gerade Wand). */
export function gasJarProfile(h: number, w = h * 0.36): ProfilePoint[] {
  const hw = w / 2;
  const r = Math.min(5, h * 0.03);
  return [[0, 0], [hw - r, 0], [hw - r * 0.3, r * 0.3], [hw, r], [hw, h]];
}

export interface GasJarOptions {
  /** Mitte unten (Unterkante des Fußes) */
  x: number;
  y: number;
  h: number;
  w?: number;
  theme: ChemTheme;
  level?: number;
  liquid?: string;
  gas?: string;
  gasAlpha?: number;
  /** Glasplatte als Deckel (Standard ja) */
  cover?: boolean;
}

/** Standzylinder mit massivem Glasfuß und abgeschliffenem Rand, optional mit Glasplatte und Gasfüllung. */
export function drawGasJar(g: CanvasRenderingContext2D, o: GasJarOptions): { top: number; inner: { left: number; right: number; bottom: number } } {
  const t = o.theme;
  const c = glassColors(t);
  const w = o.w ?? o.h * 0.36;
  const footH = Math.max(5, o.h * 0.05);
  const footW = w * 1.45;
  const bodyH = o.h - footH;
  const profile = gasJarProfile(bodyH, w);
  const yBody = o.y - footH;
  const fill = Math.max(0, Math.min(1, o.level ?? 0)) * bodyH;
  // Fuß (massives Glas)
  g.save();
  softShadow(g, t.dark, 10, 3);
  g.fillStyle = withAlpha(c.tint, t.dark ? 0.55 : 0.7);
  roundRect(g, o.x - footW / 2, o.y - footH, footW, footH, Math.min(4, footH * 0.5));
  g.fill();
  g.restore();
  g.save();
  g.strokeStyle = c.edge;
  g.lineWidth = 1.4;
  roundRect(g, o.x - footW / 2, o.y - footH, footW, footH, Math.min(4, footH * 0.5));
  g.stroke();
  g.restore();
  if (o.gas) drawGasFill(g, profile, o.x, yBody, fill, bodyH, o.gas, o.gasAlpha ?? 0.3);
  drawVessel(g, profile, { x: o.x, y: yBody, theme: t, fillHeight: fill, liquid: o.liquid, shadow: false });
  // Abgeschliffener Rand und Glasplatte
  const top = yBody - bodyH;
  if (o.cover !== false) {
    const pw = w * 1.3;
    const ph = Math.max(3, o.h * 0.022);
    g.save();
    g.fillStyle = withAlpha(c.tint, t.dark ? 0.6 : 0.8);
    g.strokeStyle = c.edge;
    g.lineWidth = 1.2;
    roundRect(g, o.x - pw / 2, top - ph, pw, ph, 1.5);
    g.fill();
    g.stroke();
    g.strokeStyle = c.shine;
    g.beginPath();
    g.moveTo(o.x - pw / 2 + 3, top - ph + 1);
    g.lineTo(o.x + pw / 2 - 3, top - ph + 1);
    g.stroke();
    g.restore();
  }
  return { top, inner: { left: o.x - w / 2 + 1.6, right: o.x + w / 2 - 1.6, bottom: yBody } };
}

/* ------------------------------------------------------------------ */
/* Laborleuchte und Lichtkegel                                          */
/* ------------------------------------------------------------------ */

/** Lichtfarbe (warmes Weiß aus der Reihenfarbe 4, Bernstein). */
export function lightColor(t: ChemTheme): string {
  return mixColor(t.series[3]!, '#ffffff', t.dark ? 0.35 : 0.55);
}

export interface LabLampOptions {
  /** Mitte unten (Fuß) */
  x: number;
  y: number;
  /** Gesamthöhe in px */
  h: number;
  theme: ChemTheme;
  /** Leuchtrichtung in Bogenmaß (π = nach links) */
  angle?: number;
  /** eingeschaltet: Strahler leuchtet (0…1) */
  on?: number;
}

/**
 * Gezeichnete Laborleuchte (Halogenstrahler auf Fuß), Ersatz für das Foto.
 * Gibt die Mitte der Austrittsfläche und die Richtung zurück, damit der
 * Lichtkegel (`drawLightCone`) und ein Foto an derselben Stelle ansetzen.
 */
export function labLampGeometry(o: Pick<LabLampOptions, 'x' | 'y' | 'h' | 'angle'>): { headX: number; headY: number; mouthX: number; mouthY: number; angle: number; size: number } {
  const angle = o.angle ?? Math.PI;
  const size = o.h * 0.3;
  const headX = o.x;
  const headY = o.y - o.h + size * 0.55;
  return { headX, headY, mouthX: headX + Math.cos(angle) * size * 0.55, mouthY: headY + Math.sin(angle) * size * 0.55, angle, size };
}

export function drawLabLamp(g: CanvasRenderingContext2D, o: LabLampOptions): { mouthX: number; mouthY: number; angle: number; size: number } {
  const t = o.theme;
  const geo = labLampGeometry(o);
  const metal = t.dark ? mixColor(t.bg, '#ffffff', 0.32) : mixColor(t.muted, '#000000', 0.15);
  const footW = o.h * 0.42;
  const footH = Math.max(5, o.h * 0.06);
  g.save();
  // Fuß
  softShadow(g, t.dark, 8, 3);
  const fg = g.createLinearGradient(0, o.y - footH, 0, o.y);
  fg.addColorStop(0, mixColor(metal, '#ffffff', 0.25));
  fg.addColorStop(1, mixColor(metal, '#000000', 0.3));
  g.fillStyle = fg;
  roundRect(g, o.x - footW / 2, o.y - footH, footW, footH, footH * 0.5);
  g.fill();
  g.restore();
  // Arm
  g.save();
  g.strokeStyle = metal;
  g.lineCap = 'round';
  g.lineWidth = Math.max(3, o.h * 0.035);
  g.beginPath();
  g.moveTo(o.x, o.y - footH);
  g.lineTo(geo.headX, geo.headY);
  g.stroke();
  g.restore();
  // Kopf (Zylinder mit Reflektor), in Leuchtrichtung gedreht
  g.save();
  g.translate(geo.headX, geo.headY);
  g.rotate(geo.angle);
  const L = geo.size * 1.1;
  const R = geo.size * 0.42;
  const hg = g.createLinearGradient(0, -R, 0, R);
  hg.addColorStop(0, mixColor(metal, '#ffffff', 0.35));
  hg.addColorStop(0.5, metal);
  hg.addColorStop(1, mixColor(metal, '#000000', 0.4));
  g.fillStyle = hg;
  roundRect(g, -L * 0.5, -R * 0.8, L, R * 1.6, R * 0.35);
  g.fill();
  // Austrittsfläche (Reflektor/Glas)
  const on = Math.max(0, Math.min(1, o.on ?? 0));
  const glass = mixColor(mixColor(t.bg, t.muted, 0.35), lightColor(t), on);
  g.fillStyle = glass;
  g.beginPath();
  g.ellipse(L * 0.5, 0, R * 0.28, R * 0.95, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = mixColor(metal, '#000000', 0.3);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  return { mouthX: geo.mouthX, mouthY: geo.mouthY, angle: geo.angle, size: geo.size };
}

/**
 * Lichtkegel von einer Quelle in Richtung `angle`: weicher Verlauf, der mit
 * dem Abstand verblasst. `intensity` 0…1 (0 = aus). Optional mit Wellenlinien
 * als Zeichen für Photonen („hν“ beschriftet die Simulation selbst).
 */
export function drawLightCone(
  g: CanvasRenderingContext2D,
  o: { x: number; y: number; angle: number; length: number; spread?: number; width?: number; intensity: number; theme: ChemTheme; color?: string },
): void {
  const k = Math.max(0, Math.min(1, o.intensity));
  if (k <= 0.001) return;
  const color = o.color ?? lightColor(o.theme);
  const spread = o.spread ?? 0.32;
  const w0 = o.width ?? o.length * 0.08;
  g.save();
  g.translate(o.x, o.y);
  g.rotate(o.angle);
  const grad = g.createLinearGradient(0, 0, o.length, 0);
  grad.addColorStop(0, withAlpha(color, (o.theme.dark ? 0.55 : 0.6) * k));
  grad.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, -w0 / 2);
  g.lineTo(o.length, -w0 / 2 - Math.tan(spread) * o.length);
  g.lineTo(o.length, w0 / 2 + Math.tan(spread) * o.length);
  g.lineTo(0, w0 / 2);
  g.closePath();
  g.fill();
  g.restore();
}
