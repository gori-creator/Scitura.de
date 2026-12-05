/**
 * Gegenstände der Simulation „Farben“: Lampe mit Spalt, Prisma (Foto oder
 * gezeichnet), Farbfilter-Scheibe, Schirm, Bühnenscheinwerfer, Bildschirm mit
 * Lupe und die Gegenstände für die Körperfarben. Die Farben der Gegenstände
 * kommen immer aus der Rechnung (Licht × Reflexion); hier nur Form und Schattierung.
 */
import { offscreenCanvas, roundRect, scaledSprite, softShadow } from '../../../sim-core';

const TAU = Math.PI * 2;

/** Farbe als Anteile 0 … 1 (Rot, Grün, Blau). */
type Rgb3 = readonly [number, number, number];

/** Metallverlauf von oben nach unten. */
function steel(g: CanvasRenderingContext2D, y0: number, y1: number): CanvasGradient {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, '#9aa1ab');
  gr.addColorStop(0.45, '#c9ced5');
  gr.addColorStop(1, '#646b75');
  return gr;
}

/** Dunkles Gehäuse von oben nach unten. */
function housing(g: CanvasRenderingContext2D, y0: number, y1: number): CanvasGradient {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, '#4f5662');
  gr.addColorStop(0.5, '#323843');
  gr.addColorStop(1, '#1f242b');
  return gr;
}

/** Farbe mit Helligkeitsfaktor (k < 1 dunkler, k > 1 heller, gegen Weiß). */
function shadeRgb(c: Rgb3, k: number): string {
  const f = (v: number) => {
    const x = k <= 1 ? v * k : v + (1 - v) * (k - 1);
    return Math.round(Math.max(0, Math.min(1, x)) * 255);
  };
  return `rgb(${f(c[0])},${f(c[1])},${f(c[2])})`;
}

/**
 * Lampe mit Spaltblende: Gehäuse links von x, der Lichtaustritt bei (x, y).
 * `s` ist die Höhe des Gehäuses. Der Strahl kann um `tilt` (Bogenmaß) ansteigen.
 */
export function drawSlitLamp(g: CanvasRenderingContext2D, x: number, y: number, s: number, tilt = 0): void {
  g.save();
  g.translate(x, y);
  g.rotate(-tilt);
  const w = s * 1.3;
  g.save();
  softShadow(g, true, 10, 3);
  g.fillStyle = housing(g, -s / 2, s / 2);
  roundRect(g, -w, -s / 2, w, s, s * 0.14);
  g.fill();
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.12)';
  g.lineWidth = 1.5;
  for (let k = 0; k < 3; k++) {
    const lx = -w + w * (0.18 + k * 0.12);
    g.beginPath();
    g.moveTo(lx, -s * 0.3);
    g.lineTo(lx, s * 0.3);
    g.stroke();
  }
  // Tubus mit Spaltblende
  g.fillStyle = steel(g, -s * 0.3, s * 0.3);
  roundRect(g, -s * 0.05, -s * 0.3, s * 0.3, s * 0.6, s * 0.05);
  g.fill();
  g.fillStyle = '#15181d';
  g.fillRect(s * 0.22, -s * 0.3, s * 0.06, s * 0.6);
  const glow = g.createRadialGradient(s * 0.27, 0, 1, s * 0.27, 0, s * 0.5);
  glow.addColorStop(0, 'rgba(255,255,255,0.85)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(s * 0.27, 0, s * 0.5, 0, TAU);
  g.fill();
  g.fillStyle = '#ffffff';
  g.fillRect(s * 0.22, -s * 0.06, s * 0.06, s * 0.12);
  g.restore();
}

/** Seitenverhältnis und Dreieck im zugeschnittenen Prisma-Foto (in Bildpunkten). */
export const PRISM_IMG = { w: 568, h: 485, apex: [284.5, 4] as const, baseY: 481, left: 4, right: 564 };

/**
 * Prisma mit Spitze oben: Grundseite von (x0, baseY) bis (x1, baseY).
 * Gibt die Spitze zurück. Mit Foto, sonst als Glasdreieck mit Kanten.
 */
export function drawPrismGlass(g: CanvasRenderingContext2D, img: HTMLImageElement | null, x0: number, x1: number, baseY: number): [number, number] {
  const s = (x1 - x0) / (PRISM_IMG.right - PRISM_IMG.left);
  const apex: [number, number] = [x0 + (PRISM_IMG.apex[0] - PRISM_IMG.left) * s, baseY - (PRISM_IMG.baseY - PRISM_IMG.apex[1]) * s];
  if (img) {
    g.drawImage(img, x0 - PRISM_IMG.left * s, baseY - PRISM_IMG.baseY * s, PRISM_IMG.w * s, PRISM_IMG.h * s);
    return apex;
  }
  const path = () => {
    g.beginPath();
    g.moveTo(apex[0], apex[1]);
    g.lineTo(x0, baseY);
    g.lineTo(x1, baseY);
    g.closePath();
  };
  const glass = g.createLinearGradient(x0, apex[1], x1, baseY);
  glass.addColorStop(0, 'rgba(210,225,245,0.32)');
  glass.addColorStop(0.5, 'rgba(160,185,220,0.18)');
  glass.addColorStop(1, 'rgba(200,215,240,0.34)');
  path();
  g.fillStyle = glass;
  g.fill();
  g.lineJoin = 'round';
  path();
  g.strokeStyle = 'rgba(220,232,255,0.9)';
  g.lineWidth = 2.5;
  g.stroke();
  // innere Glanzkante
  const k = 0.08;
  g.beginPath();
  g.moveTo(apex[0], apex[1] + (baseY - apex[1]) * k * 1.6);
  g.lineTo(x0 + (x1 - x0) * k, baseY - (baseY - apex[1]) * k * 0.5);
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 1.5;
  g.stroke();
  return apex;
}

/** Senkrechter Schirm (Mattscheibe) mit Rahmen und Fuß, Vorderkante bei x. */
export function drawScreenBoard(g: CanvasRenderingContext2D, x: number, y0: number, y1: number, w: number): void {
  g.fillStyle = steel(g, y1, y1 + 14);
  g.fillRect(x + w / 2 - 2, y1, 4, 10);
  g.fillStyle = housing(g, y1 + 8, y1 + 14);
  roundRect(g, x + w / 2 - 12, y1 + 8, 24, 6, 3);
  g.fill();
  const face = g.createLinearGradient(x, 0, x + w, 0);
  face.addColorStop(0, '#e9ebee');
  face.addColorStop(1, '#bfc4cb');
  roundRect(g, x, y0, w, y1 - y0, 3);
  g.fillStyle = face;
  g.fill();
  g.strokeStyle = '#3a404a';
  g.lineWidth = 2;
  g.stroke();
}

/** Farbfilter: getönte Glasscheibe in einem schmalen Rahmen. */
export function drawFilterPane(g: CanvasRenderingContext2D, x: number, y0: number, y1: number, rgb: Rgb3): void {
  const w = 12;
  const glass = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  glass.addColorStop(0, shadeRgb(rgb, 1.35).replace('rgb', 'rgba').replace(')', ',0.55)'));
  glass.addColorStop(1, shadeRgb(rgb, 0.75).replace('rgb', 'rgba').replace(')', ',0.6)'));
  g.fillStyle = glass;
  roundRect(g, x - w / 2, y0, w, y1 - y0, 3);
  g.fill();
  g.strokeStyle = '#2b3038';
  g.lineWidth = 2.5;
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.45)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x - w / 2 + 3, y0 + 6);
  g.lineTo(x - w / 2 + 3, y1 - 6);
  g.stroke();
}

/**
 * Bühnenscheinwerfer auf einem kleinen Bügel, Fuß bei (x, y), der Strahl zeigt in
 * Richtung `ang` (Bogenmaß, 0 = rechts, −π/2 = oben). `rgb` färbt die Linse, `on` die Helligkeit.
 */
export function drawSpotlight(g: CanvasRenderingContext2D, x: number, y: number, s: number, ang: number, rgb: Rgb3, on: number): void {
  // Bügel
  g.strokeStyle = '#59606b';
  g.lineWidth = Math.max(2, s * 0.08);
  g.beginPath();
  g.moveTo(x - s * 0.35, y);
  g.lineTo(x, y - s * 0.45);
  g.lineTo(x + s * 0.35, y);
  g.stroke();
  g.save();
  g.translate(x, y - s * 0.45);
  g.rotate(ang);
  softShadow(g, true, 8, 2);
  const body = g.createLinearGradient(0, -s * 0.32, 0, s * 0.32);
  body.addColorStop(0, '#5a616d');
  body.addColorStop(0.5, '#353b45');
  body.addColorStop(1, '#1c2026');
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(-s * 0.45, -s * 0.22);
  g.lineTo(s * 0.3, -s * 0.34);
  g.lineTo(s * 0.3, s * 0.34);
  g.lineTo(-s * 0.45, s * 0.22);
  g.closePath();
  g.fill();
  g.restore();
  g.save();
  g.translate(x, y - s * 0.45);
  g.rotate(ang);
  // Linse
  const lens = g.createRadialGradient(s * 0.32, 0, 1, s * 0.32, 0, s * 0.34);
  lens.addColorStop(0, on > 0.02 ? shadeRgb(rgb, 1 + 0.6 * on) : '#5b6270');
  lens.addColorStop(1, on > 0.02 ? shadeRgb(rgb, 0.4 + 0.6 * on) : '#2a2f37');
  g.fillStyle = lens;
  g.beginPath();
  g.ellipse(s * 0.32, 0, s * 0.08, s * 0.33, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#1a1d22';
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}

/** Lichtkegel eines Scheinwerfers von (x0, y0) bis zum Kreis um (x1, y1) mit Radius r. */
export function drawBeam(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, r: number, rgb: Rgb3, on: number): void {
  if (on < 0.02) return;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  const c = (al: number) => `rgba(${Math.round(rgb[0] * 255)},${Math.round(rgb[1] * 255)},${Math.round(rgb[2] * 255)},${al})`;
  gr.addColorStop(0, c(0.32 * on));
  gr.addColorStop(1, c(0.08 * on));
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(x0 + nx * 4, y0 + ny * 4);
  g.lineTo(x1 + nx * r * 0.9, y1 + ny * r * 0.9);
  g.lineTo(x1 - nx * r * 0.9, y1 - ny * r * 0.9);
  g.lineTo(x0 - nx * 4, y0 - ny * 4);
  g.closePath();
  g.fill();
}

/** Flachbildschirm mit Rahmen und Fuß; gibt die Bildfläche zurück. */
export function drawMonitor(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): { x: number; y: number; w: number; h: number } {
  const standH = Math.min(h * 0.16, 30);
  const bodyH = h - standH;
  g.fillStyle = steel(g, y + bodyH, y + h);
  g.beginPath();
  g.moveTo(x + w / 2 - w * 0.05, y + bodyH);
  g.lineTo(x + w / 2 + w * 0.05, y + bodyH);
  g.lineTo(x + w / 2 + w * 0.08, y + h - 5);
  g.lineTo(x + w / 2 - w * 0.08, y + h - 5);
  g.closePath();
  g.fill();
  g.fillStyle = housing(g, y + h - 6, y + h);
  roundRect(g, x + w / 2 - w * 0.22, y + h - 6, w * 0.44, 6, 3);
  g.fill();
  g.save();
  softShadow(g, true, 14, 4);
  g.fillStyle = '#1b1f25';
  roundRect(g, x, y, w, bodyH, 10);
  g.fill();
  g.restore();
  const m = Math.max(6, Math.min(w, bodyH) * 0.05);
  return { x: x + m, y: y + m, w: w - 2 * m, h: bodyH - 2 * m * 1.3 };
}

/** Lupe: Metallring mit Griff um den Kreis (cx, cy, r). */
export function drawLoupeRing(g: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  const a = Math.PI * 0.25;
  g.save();
  softShadow(g, true, 10, 3);
  g.strokeStyle = '#2a2f37';
  g.lineWidth = r * 0.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05);
  g.lineTo(cx + Math.cos(a) * r * 1.55, cy + Math.sin(a) * r * 1.55);
  g.stroke();
  g.restore();
  g.strokeStyle = steel(g, cy - r, cy + r);
  g.lineWidth = Math.max(5, r * 0.08);
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, r * 0.9, Math.PI * 1.1, Math.PI * 1.45);
  g.stroke();
}

/** Deckenlampe (Schirm), mittig bei x, oben am Rand y; `rgb` ist die Lichtfarbe. */
export function drawCeilingLamp(g: CanvasRenderingContext2D, x: number, y: number, w: number, rgb: Rgb3): number {
  g.strokeStyle = '#59606b';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y + w * 0.12);
  g.stroke();
  const top = y + w * 0.12;
  const h = w * 0.32;
  g.fillStyle = housing(g, top, top + h);
  g.beginPath();
  g.moveTo(x - w * 0.16, top);
  g.lineTo(x + w * 0.16, top);
  g.lineTo(x + w / 2, top + h);
  g.lineTo(x - w / 2, top + h);
  g.closePath();
  g.fill();
  g.fillStyle = shadeRgb(rgb, 1.2);
  g.beginPath();
  g.ellipse(x, top + h, w / 2, w * 0.06, 0, 0, Math.PI);
  g.fill();
  return top + h;
}

export type ObjectShape = 'apple' | 'leaf' | 'banana' | 'sky' | 'paper' | 'coal';

/**
 * Gegenstand für die Körperfarben, mittig bei (cx, cy), Größe R, in der
 * berechneten Farbe `c` (0 … 1 je Kanal) mit Licht von oben.
 */
export function drawObject(g: CanvasRenderingContext2D, o: ObjectShape, cx: number, cy: number, R: number, c: Rgb3): void {
  const lit = shadeRgb(c, 1.18);
  const base = shadeRgb(c, 1);
  const dark = shadeRgb(c, 0.6);
  g.save();
  softShadow(g, true, 10, 4);
  if (o === 'apple') {
    const gr = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.1);
    gr.addColorStop(0, lit);
    gr.addColorStop(0.55, base);
    gr.addColorStop(1, dark);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(cx, cy - R * 0.72);
    g.bezierCurveTo(cx + R * 0.5, cy - R * 1.1, cx + R * 1.15, cy - R * 0.6, cx + R * 0.95, cy + R * 0.2);
    g.bezierCurveTo(cx + R * 0.8, cy + R * 0.85, cx + R * 0.3, cy + R * 1.05, cx, cy + R * 0.85);
    g.bezierCurveTo(cx - R * 0.3, cy + R * 1.05, cx - R * 0.8, cy + R * 0.85, cx - R * 0.95, cy + R * 0.2);
    g.bezierCurveTo(cx - R * 1.15, cy - R * 0.6, cx - R * 0.5, cy - R * 1.1, cx, cy - R * 0.72);
    g.fill();
    g.restore();
    g.strokeStyle = '#4a3423';
    g.lineWidth = Math.max(2, R * 0.08);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx, cy - R * 0.7);
    g.quadraticCurveTo(cx + R * 0.05, cy - R * 1.0, cx + R * 0.15, cy - R * 1.12);
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath();
    g.ellipse(cx - R * 0.42, cy - R * 0.3, R * 0.12, R * 0.22, -0.4, 0, TAU);
    g.fill();
    return;
  }
  if (o === 'leaf') {
    g.translate(cx, cy);
    g.rotate(-0.45);
    const gr = g.createLinearGradient(0, -R * 0.5, 0, R * 0.5);
    gr.addColorStop(0, lit);
    gr.addColorStop(1, dark);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(-R * 1.05, 0);
    g.quadraticCurveTo(-R * 0.2, -R * 0.75, R * 1.05, 0);
    g.quadraticCurveTo(-R * 0.2, R * 0.75, -R * 1.05, 0);
    g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-R * 1.2, 0);
    g.lineTo(R * 0.95, 0);
    for (let k = -2; k <= 2; k++) {
      const x = k * R * 0.32;
      g.moveTo(x, 0);
      g.lineTo(x + R * 0.22, -R * 0.24);
      g.moveTo(x, 0);
      g.lineTo(x + R * 0.22, R * 0.24);
    }
    g.stroke();
    g.restore();
    return;
  }
  if (o === 'banana') {
    g.translate(cx, cy + R * 0.15);
    const gr = g.createLinearGradient(0, -R * 0.5, 0, R * 0.4);
    gr.addColorStop(0, lit);
    gr.addColorStop(1, dark);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(-R * 1.05, -R * 0.45);
    g.quadraticCurveTo(-R * 0.1, R * 0.75, R * 1.05, -R * 0.5);
    g.quadraticCurveTo(R * 0.92, -R * 0.12, R * 0.75, -R * 0.05);
    g.quadraticCurveTo(-R * 0.05, R * 0.05, -R * 0.8, -R * 0.2);
    g.closePath();
    g.fill();
    g.shadowColor = 'transparent';
    g.fillStyle = '#3d2f1f';
    g.beginPath();
    g.arc(-R * 1.0, -R * 0.3, R * 0.07, 0, TAU);
    g.arc(R * 1.02, -R * 0.42, R * 0.07, 0, TAU);
    g.fill();
    g.restore();
    return;
  }
  if (o === 'sky') {
    // Heft
    const w = R * 1.5;
    const h = R * 1.95;
    const gr = g.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
    gr.addColorStop(0, lit);
    gr.addColorStop(1, dark);
    g.fillStyle = gr;
    roundRect(g, cx - w / 2, cy - h / 2, w, h, R * 0.08);
    g.fill();
    g.restore();
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(cx - w / 2, cy - h / 2, R * 0.14, h);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    roundRect(g, cx - w * 0.22, cy - h * 0.3, w * 0.6, h * 0.16, 2);
    g.fill();
    return;
  }
  if (o === 'paper') {
    const w = R * 1.45;
    const h = R * 1.95;
    g.fillStyle = base;
    g.beginPath();
    g.moveTo(cx - w / 2, cy - h / 2);
    g.lineTo(cx + w / 2 - R * 0.35, cy - h / 2);
    g.lineTo(cx + w / 2, cy - h / 2 + R * 0.35);
    g.lineTo(cx + w / 2, cy + h / 2);
    g.lineTo(cx - w / 2, cy + h / 2);
    g.closePath();
    g.fill();
    g.restore();
    g.fillStyle = dark;
    g.beginPath();
    g.moveTo(cx + w / 2 - R * 0.35, cy - h / 2);
    g.lineTo(cx + w / 2 - R * 0.35, cy - h / 2 + R * 0.35);
    g.lineTo(cx + w / 2, cy - h / 2 + R * 0.35);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.12)';
    g.lineWidth = 1;
    for (let k = 1; k < 6; k++) {
      g.beginPath();
      g.moveTo(cx - w * 0.35, cy - h / 2 + (h * k) / 6.5 + R * 0.25);
      g.lineTo(cx + w * 0.35, cy - h / 2 + (h * k) / 6.5 + R * 0.25);
      g.stroke();
    }
    return;
  }
  // Kohle: kantiger Brocken
  const pts: [number, number][] = [
    [-0.9, 0.35],
    [-0.75, -0.35],
    [-0.2, -0.75],
    [0.45, -0.6],
    [0.95, -0.1],
    [0.8, 0.55],
    [0.1, 0.75],
  ];
  const gr = g.createLinearGradient(cx, cy - R, cx, cy + R);
  gr.addColorStop(0, shadeRgb(c, 1.6));
  gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(cx + x * R, cy + y * R) : g.moveTo(cx + x * R, cy + y * R)));
  g.closePath();
  g.fill();
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.18)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(cx - 0.2 * R, cy - 0.75 * R);
  g.lineTo(cx - 0.05 * R, cy + 0.1 * R);
  g.lineTo(cx + 0.8 * R, cy + 0.55 * R);
  g.moveTo(cx - 0.05 * R, cy + 0.1 * R);
  g.lineTo(cx - 0.9 * R, cy + 0.35 * R);
  g.stroke();
}

/* ------------------------------------------------------------------ */
/* Fotos (Runde 14); ohne Foto bleiben die gezeichneten Fassungen     */
/* ------------------------------------------------------------------ */

type Img = HTMLImageElement;

/** Hängelampe als Foto: Schirm `w` breit, Kabel oben bei y; gibt die Unterkante des Schirms zurück. */
export function drawCeilingLampPhoto(g: CanvasRenderingContext2D, img: Img, x: number, y: number, w: number, rgb: Rgb3, dpr: number): number {
  // Foto 512 × 384: Kabel ab y = 8, Schirm unten bei y = 374, Schirmbreite 359 px um x = 255,5
  const s = w / 359;
  const left = x - 255.5 * s;
  const top = y - 8 * s;
  g.drawImage(scaledSprite(img, 512 * s, 384 * s, dpr), left, top, 512 * s, 384 * s);
  const bottom = top + 374 * s;
  // leuchtende Öffnung in der Lichtfarbe
  g.fillStyle = shadeRgb(rgb, 1.2);
  g.beginPath();
  g.ellipse(x, bottom - 1, w * 0.47, w * 0.05, 0, 0, Math.PI);
  g.fill();
  return bottom;
}

/** Bildschirm als Foto, eingepasst in (x, y, w, h), unten bündig; gibt die Bildfläche zurück. */
export function drawMonitorPhoto(g: CanvasRenderingContext2D, img: Img, x: number, y: number, w: number, h: number, dpr: number): { x: number; y: number; w: number; h: number } {
  // Foto 768 × 640: Gerät x 18 … 749, y 35 … 604; schwarze Bildfläche x 28 … 739, y 46 … 447
  const s = Math.min(w / 731, h / 569);
  const ox = x + (w - 731 * s) / 2 - 18 * s;
  const oy = y + h - 604 * s;
  g.save();
  softShadow(g, true, 14, 4);
  g.drawImage(scaledSprite(img, 768 * s, 640 * s, dpr), ox, oy, 768 * s, 640 * s);
  g.restore();
  const m = 3 * s;
  return { x: ox + 28 * s + m, y: oy + 46 * s + m, w: 711 * s - 2 * m, h: 401 * s - 2 * m };
}

/** Lupe als Foto: Glas mit Radius r um (cx, cy), Griff nach rechts unten. */
export function drawLoupePhoto(g: CanvasRenderingContext2D, img: Img, cx: number, cy: number, r: number, dpr: number): void {
  // Foto 512 × 512: Glasmitte (255 | 145), Innenradius des Rings etwa 121 px, Griff nach unten
  const s = r / 121;
  g.save();
  g.translate(cx, cy);
  g.rotate(-Math.PI / 4);
  softShadow(g, true, 10, 3);
  g.drawImage(scaledSprite(img, 512 * s, 512 * s, dpr), -255 * s, -145 * s, 512 * s, 512 * s);
  g.restore();
}

/** Helligkeit des Fotos in Grau, so gestreckt, dass der Gegenstand im Mittel fast weiß ist (je Foto einmal). */
const grayCache = new WeakMap<Img, { canvas: HTMLCanvasElement; bottom: number }>();
function normalizedGray(img: Img): { canvas: HTMLCanvasElement; bottom: number } {
  const hit = grayCache.get(img);
  if (hit) return hit;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const { canvas, g } = offscreenCanvas(w, h, 1);
  g.drawImage(img, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h);
  const d = data.data;
  let sum = 0;
  let n = 0;
  let maxY = h - 1;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3]! < 128) continue;
    maxY = Math.floor(i / 4 / w);
    sum += 0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!;
    n++;
  }
  const k = n > 0 && sum > 0 ? (0.9 * 255 * n) / sum : 1;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.min(255, (0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!) * k);
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  g.putImageData(data, 0, 0);
  const res = { canvas, bottom: (maxY + 1) / h };
  grayCache.set(img, res);
  return res;
}

/**
 * Gegenstand für die Körperfarben als Foto: Form, Maserung und Licht kommen aus dem
 * Foto (als Helligkeit), die Farbe aus der Rechnung `c` (Licht × Reflexion, wie bei der
 * gezeichneten Fassung). So bleibt die Physik dieselbe, egal wie das Foto getönt ist.
 * Der Gegenstand steht mit seiner Unterkante auf `floorY` (Tischplatte).
 */
const objCache = new Map<string, HTMLCanvasElement>();
export function drawObjectPhoto(g: CanvasRenderingContext2D, img: Img, key: string, cx: number, floorY: number, R: number, c: Rgb3, dpr: number): void {
  const size = R * 2.3;
  const gray = normalizedGray(img);
  const id = `${key}|${Math.round(size)}|${dpr}|${c.map((v) => v.toFixed(3)).join(',')}`;
  let sprite = objCache.get(id);
  if (!sprite) {
    if (objCache.size > 48) objCache.clear();
    const base = scaledSprite(gray.canvas, size, size, dpr);
    const o = offscreenCanvas(size, size, dpr);
    o.g.drawImage(base, 0, 0, size, size);
    o.g.globalCompositeOperation = 'multiply';
    o.g.fillStyle = shadeRgb(c, 1);
    o.g.fillRect(0, 0, size, size);
    o.g.globalCompositeOperation = 'destination-in';
    o.g.drawImage(base, 0, 0, size, size);
    sprite = o.canvas;
    objCache.set(id, sprite);
  }
  g.save();
  softShadow(g, true, 10, 4);
  g.drawImage(sprite, cx - size / 2, floorY - gray.bottom * size, size, size);
  g.restore();
}

/**
 * Lampe als Foto (nur das Gehäuse der Experimentierleuchte, ohne Fuß), Lichtaustritt bei
 * (x, y), um `tilt` angehoben wie die gezeichnete Spaltlampe. Foto 512 × 384: Gehäuse
 * y 35 … 178, Austritt rechts bei (487 | 106).
 */
export function drawSlitLampPhoto(g: CanvasRenderingContext2D, img: Img, x: number, y: number, s: number, tilt: number, dpr: number): void {
  const k = (0.8 * s) / 143;
  const crop = { x: 80, y: 30, w: 432, h: 152 };
  g.save();
  g.translate(x, y);
  g.rotate(-tilt);
  g.save();
  softShadow(g, true, 10, 3);
  g.drawImage(scaledSprite(img, crop.w * k, crop.h * k, dpr, { crop }), -(487 - crop.x) * k, -(106 - crop.y) * k, crop.w * k, crop.h * k);
  g.restore();
  const glow = g.createRadialGradient(0, 0, 1, 0, 0, s * 0.5);
  glow.addColorStop(0, 'rgba(255,255,255,0.85)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(0, 0, s * 0.5, 0, TAU);
  g.fill();
  g.restore();
}
