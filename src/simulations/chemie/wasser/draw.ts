/**
 * Zeichnen für „Wasser und Wasserstoffbrücken“: Wassermoleküle in 2D mit Teilladungen,
 * gepunktete Wasserstoffbrücken, Ionen mit Ladung, Lösemittel-Moleküle (Ethanol, Hexan),
 * der See im Querschnitt, Gegenstände auf der Wasseroberfläche und eine Pipette mit Tropfen.
 */
import { drawArrowHead, roundRect, withAlpha } from '../../../sim-core';
import { atomColor, drawSphere, labelColorOn, mixColor, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { HOH, LAKE_DEPTH, LAKE_N, OH, type IonKind, type Lake, type Water } from './model';

/** Foto aus `images` oder null */
export type Photo = (CanvasImageSource & { width: number; height: number }) | null;

export interface WaterDrawOptions {
  colors: AtomColors;
  theme: ChemTheme;
  font: string;
  /** px je Einheit (100 pm) */
  u: number;
  partials?: { plus: string; minus: string };
  alpha?: number;
  /** H-Atom, das aus der Ebene zeigt, als kleinen Punkt auf dem O andeuten */
  outOfPlane?: boolean;
  /** Atomsymbole in die Kugeln schreiben */
  labels?: boolean;
}

/** Radien der Kugeln in Einheiten */
export const R_O = 0.62;
export const R_H = 0.36;

/** Ein Wassermolekül zeichnen; gibt die Lage der H-Atome zurück (px) */
export function drawWater(g: CanvasRenderingContext2D, m: Water, ox: number, oy: number, o: WaterDrawOptions): { x: number; y: number }[] {
  const t = o.theme;
  const ox0 = ox + m.x * o.u;
  const oy0 = oy + m.y * o.u;
  const hs: { x: number; y: number }[] = [];
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  const hCol = atomColor(o.colors, 'H');
  const oCol = atomColor(o.colors, 'O');
  // Bindungen zuerst, dann H, dann O
  for (const a of [m.h1, m.h2]) {
    if (Number.isNaN(a)) continue;
    const hx = ox0 + Math.cos(a) * OH * o.u;
    const hy = oy0 + Math.sin(a) * OH * o.u;
    hs.push({ x: hx, y: hy });
    g.strokeStyle = withAlpha(t.text, 0.35);
    g.lineWidth = Math.max(2, o.u * 0.14);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(ox0, oy0);
    g.lineTo(hx, hy);
    g.stroke();
  }
  for (const h of hs) drawSphere(g, h.x, h.y, R_H * o.u, hCol, { dark: t.dark });
  drawSphere(g, ox0, oy0, R_O * o.u, oCol, { dark: t.dark });
  if (o.labels && R_O * o.u >= 9) {
    g.fillStyle = labelColorOn(oCol, t);
    g.font = `700 ${Math.max(10, Math.min(15, R_O * o.u * 0.9))}px ${o.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('O', ox0, oy0 + 1);
  }
  if (o.outOfPlane && hs.length === 1) {
    // zweites H zeigt aus der Ebene: kleiner heller Punkt auf dem O
    drawSphere(g, ox0 + R_O * o.u * 0.15, oy0 - R_O * o.u * 0.15, R_H * o.u * 0.7, hCol, { dark: t.dark });
  }
  if (o.partials) {
    const size = Math.max(10, o.u * 0.42);
    g.font = `800 ${size}px ${o.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // δ− gegenüber der Mitte der H-Atome
    const mid = Number.isNaN(m.h2) ? m.h1 : Math.atan2(Math.sin(m.h1) + Math.sin(m.h2), Math.cos(m.h1) + Math.cos(m.h2));
    g.fillStyle = o.partials.minus;
    g.fillText('δ−', ox0 - Math.cos(mid) * (R_O * o.u + size * 0.7), oy0 - Math.sin(mid) * (R_O * o.u + size * 0.7));
    g.fillStyle = o.partials.plus;
    for (const a of [m.h1, m.h2]) {
      if (Number.isNaN(a)) continue;
      const d = (OH + R_H) * o.u + size * 0.6;
      g.fillText('δ+', ox0 + Math.cos(a) * d, oy0 + Math.sin(a) * d);
    }
  }
  g.restore();
  return hs;
}

/** Wassermolekül aus Mittelpunkt und Richtung (Winkel der Winkelhalbierenden zu den H) */
export function waterAt(x: number, y: number, a: number): Water {
  const half = (HOH * Math.PI) / 360;
  return { x, y, h1: a - half, h2: a + half };
}

/** Gepunktete Linie (Wasserstoffbrücke) */
export function drawHBond(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, w = 3): void {
  const d = Math.hypot(x2 - x1, y2 - y1);
  if (d < 1) return;
  const n = Math.max(3, Math.floor(d / 7));
  g.save();
  g.fillStyle = color;
  for (let k = 1; k < n; k++) {
    const f = k / n;
    g.beginPath();
    g.arc(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, w / 2 + 0.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Ion als Kugel mit Ladungszeichen */
export function drawIon(g: CanvasRenderingContext2D, x: number, y: number, r: number, kind: IonKind, colors: AtomColors, t: ChemTheme, font: string): void {
  const el = kind === 'na' ? 'Na' : 'Cl';
  const col = atomColor(colors, el);
  drawSphere(g, x, y, r, col, { dark: t.dark });
  g.save();
  g.fillStyle = labelColorOn(col, t);
  g.font = `800 ${Math.max(10, Math.min(16, r * 0.7))}px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(kind === 'na' ? 'Na⁺' : 'Cl⁻', x, y + 1);
  g.restore();
}

/** Lösemittel ohne Wasser: Ethanol (C–C–O–H) oder Hexan (Kette aus sechs C) als Kugelkette */
export function drawChainMol(g: CanvasRenderingContext2D, kind: 'ethanol' | 'hexan', x: number, y: number, a: number, u: number, colors: AtomColors, t: ChemTheme, alpha = 1): void {
  const els = kind === 'ethanol' ? ['C', 'C', 'O', 'H'] : ['C', 'C', 'C', 'C', 'C', 'C'];
  const step = 1.3 * u;
  const n = els.length;
  const dir = { x: Math.cos(a), y: Math.sin(a) };
  const nor = { x: -dir.y, y: dir.x };
  const pts = els.map((_, i) => {
    const s = (i - (n - 1) / 2) * step;
    const z = (i % 2 ? 0.35 : -0.35) * u;
    return { x: x + dir.x * s + nor.x * z, y: y + dir.y * s + nor.y * z };
  });
  g.save();
  g.globalAlpha *= alpha;
  g.strokeStyle = withAlpha(t.text, 0.35);
  g.lineWidth = Math.max(2, u * 0.14);
  g.lineCap = 'round';
  g.beginPath();
  pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
  g.stroke();
  els.forEach((el, i) => drawSphere(g, pts[i]!.x, pts[i]!.y, (el === 'H' ? R_H : el === 'O' ? R_O : 0.58) * u, atomColor(colors, el), { dark: t.dark }));
  g.restore();
}

/** Farbe für eine Wassertemperatur (0 … 25 °C) */
export function tempColor(t: ChemTheme, temp: number): string {
  // 0 bis 4 °C: blau → türkis (gut unterscheidbar), darüber türkis → rot
  if (temp <= 4) return mixColor(t.series[0]!, t.series[5]!, Math.max(0, temp) / 4);
  return mixColor(t.series[5]!, t.series[1]!, Math.sqrt(Math.min(1, (temp - 4) / 21)));
}

/** Fisch (einfache Form), Blickrichtung nach rechts oder links */
export function drawFish(g: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, left = false, img: Photo = null): void {
  g.save();
  g.translate(x, y);
  if (left) g.scale(-1, 1);
  if (img && img.width > 0) {
    // Foto (Forelle, Blick nach rechts); Länge etwa wie die gezeichnete Form
    const w = s * 3.1;
    const h = (w * img.height) / img.width;
    g.drawImage(img, -w * 0.58, -h / 2, w, h);
    g.restore();
    return;
  }
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(-s * 0.85, 0);
  g.lineTo(-s * 1.5, -s * 0.45);
  g.lineTo(-s * 1.5, s * 0.45);
  g.closePath();
  g.fill();
  g.restore();
}

/**
 * See im Querschnitt: Schichten nach Temperatur gefärbt, Eis oben (oder am Grund), Ufer.
 * Gibt die Lage der Wasseroberfläche und des Grunds in px zurück.
 */
export function drawLake(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, l: Lake, t: ChemTheme, time: number, fish: Photo = null): { top: number; bottom: number } {
  const top = r.y;
  const bottom = r.y + r.h;
  const lh = r.h / LAKE_N;
  const ice = (l.ice / LAKE_DEPTH) * r.h;
  const iceB = (l.iceBottom / LAKE_DEPTH) * r.h;
  g.save();
  // Uferform als Becken: oben breiter
  const inset = (y: number) => ((y - top) / r.h) * r.w * 0.08;
  g.beginPath();
  g.moveTo(r.x, top);
  g.lineTo(r.x + r.w, top);
  g.lineTo(r.x + r.w - inset(bottom), bottom);
  g.lineTo(r.x + inset(bottom), bottom);
  g.closePath();
  g.save();
  g.clip();
  for (let i = 0; i < LAKE_N; i++) {
    const y = top + i * lh;
    g.fillStyle = mixColor(tempColor(t, l.t[i]!), t.bg, 0.4);
    g.fillRect(r.x, y, r.w, lh + 0.6);
  }
  // Eis oben
  if (ice > 0.5) {
    g.fillStyle = mixColor(t.bg, '#ffffff', 0.55);
    g.fillRect(r.x, top, r.w, ice);
    g.strokeStyle = withAlpha(t.series[0]!, 0.55);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(r.x, top + ice);
    g.lineTo(r.x + r.w, top + ice);
    g.stroke();
    // Risse im Eis
    g.strokeStyle = withAlpha(t.series[0]!, 0.25);
    for (let k = 1; k < 6; k++) {
      const x = r.x + (r.w * k) / 6;
      g.beginPath();
      g.moveTo(x, top);
      g.lineTo(x + 6, top + ice * 0.6);
      g.stroke();
    }
  }
  // Eis am Grund (gedachtes „normales“ Wasser)
  if (iceB > 0.5) {
    g.fillStyle = mixColor(t.bg, '#ffffff', 0.45);
    g.fillRect(r.x, bottom - iceB, r.w, iceB);
    g.strokeStyle = withAlpha(t.series[0]!, 0.55);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(r.x, bottom - iceB);
    g.lineTo(r.x + r.w, bottom - iceB);
    g.stroke();
  }
  // Fische im flüssigen Bereich am Grund
  const liquidBottom = bottom - iceB;
  const liquidTop = top + ice;
  if (liquidBottom - liquidTop > 24) {
    const fy = liquidBottom - Math.min(30, (liquidBottom - liquidTop) * 0.25);
    const fc = withAlpha(t.text, 0.55);
    drawFish(g, r.x + r.w * 0.35 + Math.sin(time * 0.6) * 18, fy, 11, fc, Math.cos(time * 0.6) < 0, fish);
    drawFish(g, r.x + r.w * 0.62 + Math.sin(time * 0.45 + 2) * 14, fy - 14, 8, fc, Math.cos(time * 0.45 + 2) < 0, fish);
  }
  g.restore();
  // Rand des Beckens
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(r.x, top);
  g.lineTo(r.x + inset(bottom), bottom);
  g.lineTo(r.x + r.w - inset(bottom), bottom);
  g.lineTo(r.x + r.w, top);
  g.stroke();
  g.restore();
  return { top, bottom };
}

/** Büroklammer von oben gesehen, Mitte (x, y), Länge len px */
export function drawClip(g: CanvasRenderingContext2D, x: number, y: number, len: number, color: string, img: Photo = null): void {
  if (img && img.width > 0) {
    // Foto: die Klammer liegt im Bild schräg (45°); um 45° gedreht liegt sie waagerecht (Länge 513 von 512 px, Mitte bei 256/262)
    const k = len / 513;
    g.save();
    g.translate(x, y);
    g.rotate(Math.PI / 4);
    g.drawImage(img, -256 * k * (img.width / 512), -262 * k * (img.height / 512), img.width * k, img.height * k);
    g.restore();
    return;
  }
  const h = len * 0.3;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = Math.max(2, len * 0.04);
  g.lineCap = 'round';
  g.beginPath();
  // äußere Schlaufe
  g.moveTo(x + len * 0.3, y + h / 2);
  g.lineTo(x - len * 0.35, y + h / 2);
  g.arc(x - len * 0.35, y, h / 2, Math.PI / 2, (3 * Math.PI) / 2);
  g.lineTo(x + len * 0.4, y - h / 2);
  g.arc(x + len * 0.4, y - h * 0.1, h * 0.4, -Math.PI / 2, Math.PI / 2);
  g.lineTo(x - len * 0.22, y + h * 0.3);
  g.arc(x - len * 0.22, y + h * 0.05, h * 0.25, Math.PI / 2, (3 * Math.PI) / 2);
  g.lineTo(x + len * 0.25, y - h * 0.2);
  g.stroke();
  g.restore();
}

/** Nähnadel */
export function drawNeedle(g: CanvasRenderingContext2D, x: number, y: number, len: number, color: string): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = Math.max(2, len * 0.03);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - len / 2, y);
  g.lineTo(x + len / 2, y);
  g.stroke();
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(x - len * 0.42, y, len * 0.05, len * 0.015 + 1, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/** Wasserläufer: Körper und sechs lange Beine */
export function drawSkater(g: CanvasRenderingContext2D, x: number, y: number, len: number, color: string): void {
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = Math.max(1.5, len * 0.025);
  g.lineCap = 'round';
  g.beginPath();
  g.ellipse(x, y - len * 0.05, len * 0.22, len * 0.05, 0, 0, Math.PI * 2);
  g.fill();
  for (const [dx, fx] of [
    [-0.1, -0.5],
    [0, -0.05],
    [0.1, 0.5],
  ] as const) {
    g.beginPath();
    g.moveTo(x + dx * len, y - len * 0.05);
    g.lineTo(x + (dx + fx * 0.4) * len, y - len * 0.16);
    g.lineTo(x + (dx + fx) * len, y);
    g.stroke();
  }
  g.restore();
}

/** Pfeil von (x1, y1) nach (x2, y2) */
export function drawArrow(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, w = 2.5): void {
  const d = Math.hypot(x2 - x1, y2 - y1);
  if (d < 2) return;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = Math.min(12, d * 0.45);
  g.save();
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6);
  g.stroke();
  g.restore();
  drawArrowHead(g, x2, y2, a, head, color);
}

/** Pipette mit hängendem Tropfen; r in px */
export function drawPipette(g: CanvasRenderingContext2D, x: number, top: number, tip: number, dropR: number, t: ChemTheme, liquid: string): void {
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.fillStyle = withAlpha(t.text, 0.06);
  g.lineWidth = 1.5;
  // Glasrohr mit Spitze
  g.beginPath();
  g.moveTo(x - 9, top);
  g.lineTo(x - 9, tip - 26);
  g.lineTo(x - 2.5, tip);
  g.lineTo(x + 2.5, tip);
  g.lineTo(x + 9, tip - 26);
  g.lineTo(x + 9, top);
  g.closePath();
  g.fill();
  g.stroke();
  // Gummihütchen
  g.fillStyle = withAlpha(t.series[1]!, 0.55);
  roundRect(g, x - 11, top - 22, 22, 24, 7);
  g.fill();
  // Flüssigkeit im Rohr
  g.fillStyle = withAlpha(liquid, 0.55);
  g.beginPath();
  g.moveTo(x - 8, tip - 60);
  g.lineTo(x - 8, tip - 26);
  g.lineTo(x - 2, tip - 1);
  g.lineTo(x + 2, tip - 1);
  g.lineTo(x + 8, tip - 26);
  g.lineTo(x + 8, tip - 60);
  g.closePath();
  g.fill();
  // Tropfen (leicht birnenförmig)
  g.beginPath();
  g.moveTo(x - 2, tip);
  g.bezierCurveTo(x - dropR * 0.4, tip + dropR * 0.4, x - dropR * 1.05, tip + dropR * 1.1, x, tip + dropR * 2);
  g.bezierCurveTo(x + dropR * 1.05, tip + dropR * 1.1, x + dropR * 0.4, tip + dropR * 0.4, x + 2, tip);
  g.closePath();
  g.fillStyle = withAlpha(liquid, 0.75);
  g.fill();
  g.strokeStyle = withAlpha(t.text, 0.4);
  g.stroke();
  g.restore();
}
