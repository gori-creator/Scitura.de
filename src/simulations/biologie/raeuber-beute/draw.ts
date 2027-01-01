/** Hase, Fuchs, Luchs und Wiese. Natürliche Farben, die Kurven benutzen die Reihenfarben. */
import { seededRandom, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';

export const preyColor = (v: PanelView): string => v.th.series[0]!;
export const foxColor = (v: PanelView): string => v.th.series[1]!;

export type Photo = CanvasImageSource & { width: number; height: number };

/**
 * Tierfotos (512 × 384, Blick nach links) einmal auf den Ausschnitt mit dem Tier
 * verkleinern, damit viele kleine Tiere flüssig bleiben.
 */
const CROP = { hare: [97, 16, 319, 353], fox: [22, 16, 469, 353] } as const;
const sprites = new WeakMap<object, HTMLCanvasElement>();

/** Foto eines Tieres zeichnen: Füße auf y = 0,58, `w` = Breite in halben Körperlängen */
function photoAnimal(g: CanvasRenderingContext2D, img: Photo, kind: keyof typeof CROP, w: number): boolean {
  const [sx, sy, sw, sh] = CROP[kind];
  let c = sprites.get(img);
  if (!c) {
    c = document.createElement('canvas');
    c.width = 192;
    c.height = Math.round((192 * sh) / sw);
    const cg = c.getContext('2d');
    if (!cg) return false;
    const k = img.width / 512;
    cg.imageSmoothingQuality = 'high';
    cg.drawImage(img, sx * k, sy * k, sw * k, sh * k, 0, 0, c.width, c.height);
    sprites.set(img, c);
  }
  const h = (w * sh) / sw;
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, -w / 2, 0.58 - h, w, h);
  return true;
}

function begin(g: CanvasRenderingContext2D, x: number, y: number, s: number, dir: number, alpha: number): void {
  g.save();
  g.translate(x, y);
  g.scale(s * dir, s);
  g.globalAlpha *= alpha;
  g.lineJoin = 'round';
  g.lineCap = 'round';
}
function oval(g: CanvasRenderingContext2D, x: number, y: number, a: number, b: number, rot: number, fill: string | CanvasGradient): void {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, rot, 0, Math.PI * 2);
  g.fill();
}
function shadow(g: CanvasRenderingContext2D, w: number): void {
  oval(g, 0.02, 0.56, w, 0.075, 0, 'rgba(0,0,0,0.22)');
}

/** Hase von der Seite, Blick nach links; s = halbe Länge. `hop` 0…1 streckt ihn im Sprung. */
export function drawHare(g: CanvasRenderingContext2D, x: number, y: number, s: number, dir: 1 | -1 = 1, hop = 0, winter = false, alpha = 1, photo: Photo | null = null): void {
  begin(g, x, y, s, dir, alpha);
  shadow(g, 0.72);
  g.translate(0, -hop * 0.28);
  // Foto nur für den Feldhasen; der weiße Winterhase bleibt gezeichnet
  if (photo && !winter && photoAnimal(g, photo, 'hare', 1.34)) {
    g.restore();
    return;
  }
  const fur = winter ? '#f3f1ec' : '#a27b52';
  const dark = winter ? '#cfcbc3' : '#7d5b3a';
  const pale = winter ? '#ffffff' : '#ecdcc2';
  const line = winter ? '#8c8a86' : '#4f3823';
  const body = g.createLinearGradient(0, -0.25, 0, 0.5);
  body.addColorStop(0, fur);
  body.addColorStop(0.65, fur);
  body.addColorStop(1, pale);
  // Hinterlauf und Vorderlauf der abgewandten Seite
  oval(g, 0.22 + hop * 0.2, 0.47, 0.24, 0.055, hop * 0.5, dark);
  g.strokeStyle = dark;
  g.lineWidth = 0.1;
  g.beginPath();
  g.moveTo(-0.26, 0.24);
  g.lineTo(-0.34 - hop * 0.24, 0.5 - hop * 0.12);
  g.stroke();
  // Schwanz, Keule, Rumpf
  oval(g, 0.68, 0.12, 0.12, 0.1, -0.5, '#fbf8f1');
  oval(g, 0.32, 0.14, 0.4, 0.33, 0.12, body);
  oval(g, -0.08, 0.13, 0.42, 0.24, -0.1, body);
  g.strokeStyle = dark;
  g.lineWidth = 0.03;
  g.beginPath();
  g.arc(0.3, 0.2, 0.27, -2.6, -0.5);
  g.stroke();
  // Läufe vorn
  oval(g, 0.32 + hop * 0.22, 0.48, 0.27, 0.062, hop * 0.45, fur);
  g.strokeStyle = fur;
  g.lineWidth = 0.105;
  g.beginPath();
  g.moveTo(-0.3, 0.22);
  g.lineTo(-0.42 - hop * 0.26, 0.5 - hop * 0.16);
  g.stroke();
  // Ohren mit dunkler Spitze
  for (const [rot, c] of [
    [0.62, dark],
    [0.36, fur],
  ] as const) {
    g.save();
    g.translate(-0.44, -0.2);
    g.rotate(rot + hop * 0.5);
    oval(g, 0, -0.3, 0.075, 0.32, 0, c);
    oval(g, 0, -0.56, 0.045, 0.07, 0, winter ? '#3b3835' : '#2c1f14');
    g.restore();
  }
  // Kopf
  oval(g, -0.52, -0.08, 0.235, 0.18, -0.25, fur);
  oval(g, -0.66, -0.01, 0.1, 0.085, 0, pale);
  oval(g, -0.56, -0.12, 0.042, 0.048, 0, '#1b120c');
  oval(g, -0.575, -0.135, 0.013, 0.013, 0, '#ffffff');
  oval(g, -0.755, -0.045, 0.022, 0.018, 0, line);
  g.restore();
}

/** Fuchs von der Seite, Blick nach links; `step` ist die Phase der Schritte */
export function drawFox(g: CanvasRenderingContext2D, x: number, y: number, s: number, dir: 1 | -1 = 1, step = 0, alpha = 1, photo: Photo | null = null): void {
  begin(g, x, y, s, dir, alpha);
  shadow(g, 0.7);
  if (photo) {
    // leichtes Wippen beim Laufen
    g.translate(0, -Math.abs(Math.sin(step)) * 0.05);
    if (photoAnimal(g, photo, 'fox', 2.05)) {
      g.restore();
      return;
    }
  }
  const fur = '#c9622b';
  const deep = '#9f4519';
  const sock = '#2f211b';
  const pale = '#f8eee2';
  const leg = (bx: number, ph: number, c: string) => {
    const q = Math.sin(step + ph) * 0.12;
    g.strokeStyle = c;
    g.lineWidth = 0.115;
    g.beginPath();
    g.moveTo(bx, 0.12);
    g.lineTo(bx + q * 0.4, 0.33);
    g.stroke();
    g.strokeStyle = sock;
    g.lineWidth = 0.082;
    g.beginPath();
    g.moveTo(bx + q * 0.4, 0.33);
    g.lineTo(bx + q, 0.53);
    g.stroke();
  };
  leg(-0.24, 2.6, deep);
  leg(0.4, 0.6, deep);
  // buschiger Schwanz mit weißer Spitze
  g.fillStyle = fur;
  g.beginPath();
  g.moveTo(0.4, -0.08);
  g.bezierCurveTo(0.68, -0.16, 0.92, 0.02, 1.08, 0.24);
  g.bezierCurveTo(1.12, 0.34, 1.02, 0.4, 0.9, 0.35);
  g.bezierCurveTo(0.68, 0.3, 0.56, 0.14, 0.4, 0.1);
  g.fill();
  g.fillStyle = pale;
  g.beginPath();
  g.moveTo(0.98, 0.12);
  g.quadraticCurveTo(1.12, 0.24, 1.09, 0.32);
  g.quadraticCurveTo(1.02, 0.4, 0.9, 0.35);
  g.quadraticCurveTo(0.93, 0.22, 0.98, 0.12);
  g.fill();
  // Rumpf
  const body = g.createLinearGradient(0, -0.22, 0, 0.26);
  body.addColorStop(0, deep);
  body.addColorStop(0.25, fur);
  body.addColorStop(0.8, fur);
  body.addColorStop(1, pale);
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(-0.42, -0.2);
  g.bezierCurveTo(-0.1, -0.2, 0.25, -0.24, 0.48, -0.12);
  g.bezierCurveTo(0.58, 0, 0.5, 0.18, 0.4, 0.2);
  g.bezierCurveTo(0.12, 0.14, -0.05, 0.24, -0.28, 0.24);
  g.bezierCurveTo(-0.46, 0.2, -0.56, -0.02, -0.42, -0.2);
  g.fill();
  leg(-0.32, 0, fur);
  leg(0.45, 3.4, fur);
  // Brust, Kopf mit spitzer Schnauze, Ohren
  oval(g, -0.44, 0.04, 0.11, 0.17, 0.5, pale);
  for (const [ex, c] of [
    [-0.42, deep],
    [-0.55, fur],
  ] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(ex - 0.09, -0.3);
    g.lineTo(ex + 0.0, -0.58);
    g.lineTo(ex + 0.1, -0.28);
    g.fill();
    g.fillStyle = sock;
    g.beginPath();
    g.moveTo(ex - 0.032, -0.48);
    g.lineTo(ex, -0.58);
    g.lineTo(ex + 0.036, -0.48);
    g.fill();
  }
  g.fillStyle = fur;
  g.beginPath();
  g.moveTo(-0.34, -0.3);
  g.bezierCurveTo(-0.5, -0.42, -0.68, -0.34, -0.74, -0.2);
  g.lineTo(-0.99, -0.08);
  g.quadraticCurveTo(-1, -0.02, -0.92, -0.02);
  g.bezierCurveTo(-0.72, 0.03, -0.5, 0.1, -0.36, 0);
  g.fill();
  g.fillStyle = pale;
  g.beginPath();
  g.moveTo(-0.97, -0.05);
  g.quadraticCurveTo(-0.76, -0.1, -0.62, -0.06);
  g.quadraticCurveTo(-0.5, 0.0, -0.4, 0.02);
  g.quadraticCurveTo(-0.62, 0.1, -0.92, -0.02);
  g.fill();
  oval(g, -0.98, -0.07, 0.035, 0.03, 0, '#17100c');
  oval(g, -0.68, -0.19, 0.032, 0.036, 0, '#17100c');
  g.restore();
}

/** Luchs von der Seite: Pinselohren, Backenbart, kurzer Schwanz mit dunkler Spitze */
export function drawLynx(g: CanvasRenderingContext2D, x: number, y: number, s: number, dir: 1 | -1 = 1): void {
  begin(g, x, y, s, dir, 1);
  shadow(g, 0.66);
  const fur = '#a99a86';
  const deep = '#7f705d';
  const pale = '#efe8dc';
  const ink = '#2b241e';
  const leg = (bx: number, c: string, k: number) => {
    g.strokeStyle = c;
    g.lineWidth = 0.15;
    g.beginPath();
    g.moveTo(bx, 0.05);
    g.lineTo(bx + k, 0.5);
    g.stroke();
    oval(g, bx + k - 0.05, 0.51, 0.13, 0.055, 0, c);
  };
  leg(-0.2, deep, 0.05);
  leg(0.36, deep, 0.06);
  g.strokeStyle = fur;
  g.lineWidth = 0.13;
  g.beginPath();
  g.moveTo(0.5, -0.14);
  g.lineTo(0.66, -0.1);
  g.stroke();
  oval(g, 0.71, -0.09, 0.07, 0.065, 0, ink);
  const body = g.createLinearGradient(0, -0.3, 0, 0.25);
  body.addColorStop(0, deep);
  body.addColorStop(0.3, fur);
  body.addColorStop(1, pale);
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(-0.44, -0.24);
  g.bezierCurveTo(-0.1, -0.22, 0.25, -0.36, 0.5, -0.2);
  g.bezierCurveTo(0.62, -0.04, 0.52, 0.18, 0.4, 0.2);
  g.bezierCurveTo(0.1, 0.12, -0.05, 0.22, -0.3, 0.2);
  g.bezierCurveTo(-0.5, 0.14, -0.56, -0.08, -0.44, -0.24);
  g.fill();
  const rnd = seededRandom(8);
  for (let i = 0; i < 22; i++) oval(g, -0.3 + rnd() * 0.78, -0.18 + rnd() * 0.24, 0.02, 0.016, 0, 'rgba(60,48,36,0.55)');
  leg(-0.32, fur, -0.02);
  leg(0.46, fur, -0.02);
  for (const ex of [-0.44, -0.66]) {
    g.fillStyle = deep;
    g.beginPath();
    g.moveTo(ex - 0.09, -0.4);
    g.lineTo(ex, -0.62);
    g.lineTo(ex + 0.09, -0.4);
    g.fill();
    g.strokeStyle = ink;
    g.lineWidth = 0.035;
    g.beginPath();
    g.moveTo(ex, -0.6);
    g.lineTo(ex + 0.02, -0.76);
    g.stroke();
  }
  oval(g, -0.56, -0.24, 0.22, 0.2, 0, fur);
  // Backenbart
  g.fillStyle = pale;
  g.beginPath();
  g.moveTo(-0.36, -0.2);
  g.lineTo(-0.36, 0.06);
  g.lineTo(-0.5, -0.05);
  g.lineTo(-0.64, 0.05);
  g.lineTo(-0.72, -0.12);
  g.closePath();
  g.fill();
  oval(g, -0.7, -0.17, 0.09, 0.07, 0, pale);
  oval(g, -0.775, -0.2, 0.032, 0.026, 0, ink);
  oval(g, -0.64, -0.29, 0.032, 0.034, 0, ink);
  g.restore();
}

/** dichter Busch als Versteck */
export function drawBush(g: CanvasRenderingContext2D, x: number, y: number, s: number, seed: number, photo: Photo | null = null): void {
  if (photo) {
    oval(g, x, y + s * 0.3, s * 0.95, s * 0.13, 0, 'rgba(0,0,0,0.25)');
    // Ausschnitt mit der Hecke aus dem Foto 512 × 384
    const u = photo.width / 512;
    const w = s * 1.9;
    const h = (w * 256) / 471;
    g.drawImage(photo, 21 * u, 64 * u, 471 * u, 256 * u, x - w / 2, y + s * 0.36 - h, w, h);
    return;
  }
  const rnd = seededRandom(seed * 13 + 3);
  g.save();
  g.translate(x, y);
  oval(g, 0, s * 0.3, s * 1.05, s * 0.16, 0, 'rgba(0,0,0,0.25)');
  const tones = ['#2f5a2b', '#3f7437', '#4f8a42', '#67a253'];
  for (let k = 0; k < 110; k++) {
    const q = k / 110;
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * (1 - q * 0.35);
    oval(g, Math.cos(a) * d * s * 0.85, Math.sin(a) * d * s * 0.42 - q * s * 0.22, s * (0.13 + rnd() * 0.06), s * (0.08 + rnd() * 0.04), a, tones[Math.min(3, Math.floor(q * 3.2 + rnd() * 0.9))]!);
  }
  g.restore();
}

/** Wiese mit Waldrand; `eaten` 0…1 = wie stark die Pflanzen abgefressen sind */
export function drawMeadow(v: PanelView, r: Rect, eaten: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  const hz = r.y + r.h * 0.2;
  const wood = v.image('wood');
  const grass = v.image('meadow');
  if (wood) {
    // Waldrand: unterer Teil des Fotos
    const h = wood.height * 0.42;
    const w = Math.min(wood.width, (h * r.w) / (hz - r.y));
    g.drawImage(wood, (wood.width - w) / 2, wood.height * 0.5, w, h, r.x, r.y, r.w, hz - r.y + 2);
  } else {
    g.fillStyle = '#3f6b3a';
    g.fillRect(r.x, r.y, r.w, hz - r.y + 2);
  }
  if (grass) {
    g.drawImage(grass, 0, 0, grass.width, grass.height * Math.min(1, (r.h * 0.8) / r.w), r.x, hz, r.w, r.y + r.h - hz);
    g.fillStyle = 'rgba(160,200,95,0.45)';
    g.fillRect(r.x, hz, r.w, r.y + r.h - hz);
  } else {
    g.fillStyle = '#6f9a4f';
    g.fillRect(r.x, hz, r.w, r.y + r.h - hz);
  }
  if (eaten > 0) {
    g.fillStyle = `rgba(172,140,84,${(0.72 * Math.min(1, eaten)).toFixed(3)})`;
    g.fillRect(r.x, hz, r.w, r.y + r.h - hz);
  }
  if (v.th.dark) {
    g.fillStyle = 'rgba(8,14,22,0.3)';
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
}
