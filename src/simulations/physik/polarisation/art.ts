/**
 * Gegenstände der Simulation „Polarisation“: Lampe, Polarisationsfilter in einer
 * Fassung, Schirm mit Lichtfleck, Sonnenbrille (Foto oder gezeichnet), Fotos als
 * Hintergrund (zuschneiden wie `object-fit: cover`), LCD-Bauteile und 3D-Brille.
 */
import { roundRect, scaledSprite, softShadow } from '../../../sim-core';

/** Die Teile des Farbschemas, die hier gebraucht werden. */
export interface ArtTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  font: string;
  series: string[];
}

const TAU = Math.PI * 2;

/** Metallverlauf von oben nach unten. */
function steel(g: CanvasRenderingContext2D, y0: number, y1: number, dark: boolean): CanvasGradient {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, dark ? '#8d949e' : '#dfe3e8');
  gr.addColorStop(0.45, dark ? '#b7bdc6' : '#f4f6f8');
  gr.addColorStop(1, dark ? '#5f6670' : '#a3abb5');
  return gr;
}

/** Dunkles Gehäuse (Kunststoff) von oben nach unten. */
function housing(g: CanvasRenderingContext2D, y0: number, y1: number): CanvasGradient {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, '#4a515c');
  gr.addColorStop(0.5, '#2f353e');
  gr.addColorStop(1, '#1d2127');
  return gr;
}

/**
 * Bild so in ein Rechteck zeichnen, dass es es ganz füllt (wie `object-fit: cover`).
 * `fy` legt fest, welcher Teil bei zu hohem Bild sichtbar bleibt (0 oben, 1 unten).
 */
export function drawCover(g: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, fy = 0.5): void {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / s;
  const sh = h / s;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) * fy;
  g.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/**
 * Laborlampe: Gehäuse links von (x, y), die Öffnung zeigt nach rechts auf die
 * Lichtachse. `s` ist die Höhe des Gehäuses. Gibt die x-Stelle der Öffnung zurück.
 */
export function drawLamp(g: CanvasRenderingContext2D, t: ArtTheme, x: number, y: number, s: number, glow = 1): number {
  const w = s * 1.15;
  const x0 = x - w;
  g.save();
  // Stiel und Fuß
  const footY = y + s * 1.05;
  g.fillStyle = steel(g, y, footY, t.dark);
  g.fillRect(x0 + w * 0.42, y + s * 0.4, w * 0.16, footY - y - s * 0.4);
  g.fillStyle = housing(g, footY - s * 0.14, footY);
  roundRect(g, x0 + w * 0.12, footY - s * 0.14, w * 0.76, s * 0.14, s * 0.05);
  g.fill();
  // Gehäuse
  softShadow(g, t.dark, 10, 3);
  g.fillStyle = housing(g, y - s / 2, y + s / 2);
  roundRect(g, x0, y - s / 2, w, s, s * 0.16);
  g.fill();
  g.restore();
  // Lüftungsschlitze
  g.strokeStyle = 'rgba(255,255,255,0.14)';
  g.lineWidth = 1.5;
  for (let k = 0; k < 3; k++) {
    const lx = x0 + w * (0.2 + k * 0.14);
    g.beginPath();
    g.moveTo(lx, y - s * 0.3);
    g.lineTo(lx, y + s * 0.3);
    g.stroke();
  }
  // Öffnung mit Linse
  const lr = s * 0.36;
  g.fillStyle = steel(g, y - lr * 1.2, y + lr * 1.2, t.dark);
  roundRect(g, x - s * 0.12, y - lr * 1.18, s * 0.2, lr * 2.36, s * 0.06);
  g.fill();
  if (glow > 0) {
    const halo = g.createRadialGradient(x + s * 0.05, y, lr * 0.3, x + s * 0.05, y, lr * 3.2);
    halo.addColorStop(0, `rgba(255,226,140,${0.6 * glow})`);
    halo.addColorStop(1, 'rgba(255,226,140,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(x + s * 0.05, y, lr * 3.2, 0, TAU);
    g.fill();
  }
  const lens = g.createRadialGradient(x - lr * 0.2, y - lr * 0.3, lr * 0.1, x, y, lr);
  lens.addColorStop(0, '#fffdf2');
  lens.addColorStop(0.55, glow > 0 ? '#ffe7a0' : '#d9dde3');
  lens.addColorStop(1, glow > 0 ? '#f2bf55' : '#9aa1ab');
  g.fillStyle = lens;
  g.beginPath();
  g.ellipse(x + s * 0.02, y, lr * 0.42, lr, 0, 0, TAU);
  g.fill();
  return x + s * 0.08;
}

/**
 * Polarisationsfilter in einer runden Fassung, schräg gesehen. `ring` sind die
 * Punkte des Randes (schon projiziert), `cx, cy` die Mitte, `foot` der Fußpunkt des
 * Stiels. Die Durchlassrichtung zeichnet der Aufrufer darüber.
 */
export function drawFilterDisk(g: CanvasRenderingContext2D, t: ArtTheme, ring: [number, number][], cx: number, cy: number, bottomY: number, footY: number, r: number): void {
  // Stiel und Fuß
  g.fillStyle = steel(g, bottomY, footY, t.dark);
  g.fillRect(cx - 3, bottomY - 2, 6, footY - bottomY);
  g.fillStyle = housing(g, footY - 6, footY);
  roundRect(g, cx - r * 0.45, footY - 6, r * 0.9, 6, 3);
  g.fill();
  // Glas: grau getönt, leicht spiegelnd
  const path = () => {
    g.beginPath();
    ring.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
  };
  const glass = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  glass.addColorStop(0, t.dark ? 'rgba(150,160,175,0.42)' : 'rgba(120,130,145,0.30)');
  glass.addColorStop(0.45, t.dark ? 'rgba(110,120,135,0.36)' : 'rgba(80,90,105,0.24)');
  glass.addColorStop(1, t.dark ? 'rgba(70,78,90,0.45)' : 'rgba(55,62,75,0.34)');
  path();
  g.fillStyle = glass;
  g.fill();
  // Fassung: dunkler Ring mit Glanzkante
  g.lineJoin = 'round';
  path();
  g.strokeStyle = '#2a2f37';
  g.lineWidth = 6;
  g.stroke();
  path();
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 1.5;
  g.stroke();
}

/**
 * Schirm (Mattscheibe) auf einem Fuß, schräg gesehen: `quad` sind die vier Ecken
 * (oben links, oben rechts, unten rechts, unten links). Der Lichtfleck in der
 * Mitte (cx, cy) leuchtet mit Helligkeit `I` (0 … 1).
 */
export function drawScreen(g: CanvasRenderingContext2D, t: ArtTheme, quad: [number, number][], cx: number, cy: number, spotR: number, I: number, footY: number): void {
  const bottom = Math.max(quad[2]![1], quad[3]![1]);
  const mx = (quad[2]![0] + quad[3]![0]) / 2;
  g.fillStyle = steel(g, bottom, footY, t.dark);
  g.fillRect(mx - 3, bottom - 2, 6, footY - bottom);
  g.fillStyle = housing(g, footY - 6, footY);
  roundRect(g, mx - 16, footY - 6, 32, 6, 3);
  g.fill();
  g.save();
  softShadow(g, t.dark, 10, 3);
  g.beginPath();
  quad.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.fillStyle = t.dark ? '#cfd4da' : '#f7f7f4';
  g.fill();
  g.restore();
  g.save();
  g.beginPath();
  quad.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.clip();
  if (I > 0.003) {
    const spot = g.createRadialGradient(cx, cy, 0, cx, cy, spotR);
    spot.addColorStop(0, `rgba(255,214,90,${Math.min(1, 0.15 + 0.95 * I)})`);
    spot.addColorStop(0.55, `rgba(255,200,70,${0.75 * I})`);
    spot.addColorStop(1, 'rgba(255,200,70,0)');
    g.fillStyle = spot;
    g.beginPath();
    g.ellipse(cx, cy, spotR * 0.45, spotR, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  g.beginPath();
  quad.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  g.strokeStyle = '#3a4049';
  g.lineWidth = 2.5;
  g.stroke();
}

/** Seitenverhältnis (Breite/Höhe) des zugeschnittenen Sonnenbrillen-Fotos. */
export const GLASSES_ASPECT = 741 / 250;

/**
 * Sonnenbrille von vorn, mittig bei (cx, cy), Breite `w`. Mit Foto, sonst gezeichnet:
 * zwei dunkle, leicht verlaufende Gläser, Steg und Bügelansätze.
 */
export function drawSunglasses(g: CanvasRenderingContext2D, t: ArtTheme, img: HTMLImageElement | null, cx: number, cy: number, w: number): void {
  const h = w / GLASSES_ASPECT;
  g.save();
  softShadow(g, t.dark, 12, 4);
  if (img) {
    g.drawImage(img, cx - w / 2, cy - h / 2, w, h);
    g.restore();
    return;
  }
  const lw = w * 0.4;
  const lh = h * 0.82;
  for (const side of [-1, 1]) {
    const lx = cx + side * w * 0.24;
    const glass = g.createLinearGradient(0, cy - lh / 2, 0, cy + lh / 2);
    glass.addColorStop(0, '#3b4250');
    glass.addColorStop(1, '#0f1217');
    g.fillStyle = glass;
    g.beginPath();
    g.ellipse(lx, cy, lw / 2, lh / 2, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  g.strokeStyle = '#111418';
  g.lineWidth = Math.max(2, w * 0.03);
  for (const side of [-1, 1]) {
    const lx = cx + side * w * 0.24;
    g.beginPath();
    g.ellipse(lx, cy, lw / 2, lh / 2, 0, 0, TAU);
    g.stroke();
    // Glanz
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = Math.max(1.5, w * 0.018);
    g.beginPath();
    g.ellipse(lx - lw * 0.08, cy - lh * 0.08, lw * 0.3, lh * 0.3, 0, Math.PI * 1.1, Math.PI * 1.45);
    g.stroke();
    g.strokeStyle = '#111418';
    g.lineWidth = Math.max(2, w * 0.03);
  }
  g.beginPath();
  g.moveTo(cx - w * 0.06, cy - lh * 0.22);
  g.quadraticCurveTo(cx, cy - lh * 0.38, cx + w * 0.06, cy - lh * 0.22);
  g.stroke();
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + side * w * 0.44, cy - lh * 0.3);
    g.lineTo(cx + side * w * 0.5, cy - lh * 0.36);
    g.stroke();
  }
}

/**
 * See im Querschnitt: Wasser unter der Linie `sy` mit Tiefenverlauf und kleinen
 * Wellen, darüber Himmel. Ersatz, wenn das Foto fehlt.
 */
export function drawLakeFallback(g: CanvasRenderingContext2D, t: ArtTheme, x: number, y: number, w: number, h: number, sy: number): void {
  const sky = g.createLinearGradient(0, y, 0, sy);
  sky.addColorStop(0, t.dark ? '#1d2a40' : '#cfe3f5');
  sky.addColorStop(1, t.dark ? '#2b3a52' : '#eef5fb');
  g.fillStyle = sky;
  g.fillRect(x, y, w, sy - y);
  const water = g.createLinearGradient(0, sy, 0, y + h);
  water.addColorStop(0, t.dark ? '#25507a' : '#7fb2dc');
  water.addColorStop(1, t.dark ? '#10263f' : '#3f7cb4');
  g.fillStyle = water;
  g.fillRect(x, sy, w, y + h - sy);
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = 1.2;
  for (let k = 0; k < 7; k++) {
    const yy = sy + 10 + k * ((y + h - sy) / 7);
    for (let xx = x + ((k * 37) % 60); xx < x + w - 20; xx += 70) {
      g.beginPath();
      g.moveTo(xx, yy);
      g.quadraticCurveTo(xx + 8, yy - 3, xx + 16, yy);
      g.stroke();
    }
  }
}

/** Polarisationsfolie als Platte, von der Seite leicht schräg gesehen. */
export function drawFilterPlate(g: CanvasRenderingContext2D, t: ArtTheme, x: number, cy: number, hh: number): void {
  const d = hh * 0.07;
  const pts: [number, number][] = [
    [x - 5 + d, cy - hh - d * 0.5],
    [x + 5 + d, cy - hh - d * 0.5],
    [x + 5 - d, cy + hh + d * 0.5],
    [x - 5 - d, cy + hh + d * 0.5],
  ];
  g.beginPath();
  pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.closePath();
  const gr = g.createLinearGradient(x - d, 0, x + d, 0);
  gr.addColorStop(0, t.dark ? 'rgba(140,150,165,0.55)' : 'rgba(90,100,115,0.35)');
  gr.addColorStop(1, t.dark ? 'rgba(90,100,115,0.55)' : 'rgba(60,68,80,0.45)');
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = '#2a2f37';
  g.lineWidth = 2;
  g.stroke();
}

/**
 * Taschenrechner-Anzeige: Gehäuse mit grün-grauem Flüssigkristall-Feld, in das die
 * Segmente gezeichnet werden. Gibt das Feld zurück.
 */
export function drawLcdPanel(g: CanvasRenderingContext2D, t: ArtTheme, x: number, y: number, w: number, h: number): { x: number; y: number; w: number; h: number } {
  g.save();
  softShadow(g, t.dark, 16, 5);
  g.fillStyle = housing(g, y, y + h);
  roundRect(g, x, y, w, h, Math.min(w, h) * 0.1);
  g.fill();
  g.restore();
  const m = Math.min(w, h) * 0.09;
  const field = { x: x + m, y: y + m, w: w - 2 * m, h: h - 2 * m };
  const lcd = g.createLinearGradient(0, field.y, 0, field.y + field.h);
  lcd.addColorStop(0, '#c9d4b8');
  lcd.addColorStop(1, '#b3c09f');
  g.fillStyle = lcd;
  roundRect(g, field.x, field.y, field.w, field.h, m * 0.4);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 1.5;
  g.stroke();
  return field;
}

/** Farbe eines Segments auf der Flüssigkristall-Anzeige (0 = unsichtbar, 1 = schwarz). */
export function lcdInk(dark: number): string {
  return `rgba(24,30,22,${0.05 + 0.88 * dark})`;
}

/**
 * 3D-Brille mit dunklem Rahmen, mittig bei (0, 0) im aktuellen Koordinatensystem,
 * Glasbreite `lw`. Die Gläser sind leicht grau getönt.
 */
export function drawCinemaGlasses(g: CanvasRenderingContext2D, lw: number, tinted: boolean, frame = '#1b1f25'): void {
  const lh = lw * 0.72;
  for (const side of [-1, 1]) {
    const dx = side * lw * 0.65;
    roundRect(g, dx - lw / 2, -lh / 2, lw, lh, lw * 0.22);
    if (tinted) {
      const gr = g.createLinearGradient(0, -lh / 2, 0, lh / 2);
      gr.addColorStop(0, 'rgba(110,120,135,0.35)');
      gr.addColorStop(1, 'rgba(60,68,80,0.45)');
      g.fillStyle = gr;
      g.fill();
    }
    g.strokeStyle = frame;
    g.lineWidth = Math.max(3, lw * 0.1);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(-lw * 0.16, -lh * 0.12);
  g.quadraticCurveTo(0, -lh * 0.32, lw * 0.16, -lh * 0.12);
  g.stroke();
  for (const side of [-1, 1]) {
    g.beginPath();
    g.moveTo(side * lw * 1.15, -lh * 0.3);
    g.lineTo(side * lw * 1.32, -lh * 0.4);
    g.stroke();
  }
}

/* ------------------------------------------------------------------ */
/* Fotos (Runde 14); ohne Foto bleiben die gezeichneten Fassungen     */
/* ------------------------------------------------------------------ */

/**
 * Maße im Foto der Experimentierleuchte (512 × 384): Gehäuse y 35 … 178, Lichtaustritt
 * rechts bei (487 | 106), Kabel ab x 80 abgeschnitten, Fuß unten bei y 374.
 */
const LAMP = { exitX: 487, axisY: 106, head: 143, left: 80, foot: 374 } as const;

/** Maßstab der fotografierten Leuchte: Gehäuse 0,8 · s hoch (wie die gezeichnete Lampe der Höhe s). */
export function lampPhotoScale(s: number): number {
  return (0.8 * s) / LAMP.head;
}
/** Wie weit die fotografierte Leuchte links vom Lichtaustritt reicht. */
export function lampPhotoReach(s: number): number {
  return (LAMP.exitX - LAMP.left) * lampPhotoScale(s);
}
/** Unterkante des Fußes der fotografierten Leuchte, gemessen von der Lichtachse. */
export function lampPhotoFoot(s: number): number {
  return (LAMP.foot - LAMP.axisY) * lampPhotoScale(s);
}

/** Experimentierleuchte als Foto, Lichtaustritt bei (x, y), mit Lichtschein. Gibt x des Austritts zurück. */
export function drawLampPhoto(g: CanvasRenderingContext2D, t: ArtTheme, img: HTMLImageElement, x: number, y: number, s: number, glow: number, dpr: number): number {
  const k = lampPhotoScale(s);
  const crop = { x: LAMP.left, y: 0, w: 512 - LAMP.left, h: 384 };
  const w = crop.w * k;
  const h = crop.h * k;
  g.save();
  softShadow(g, t.dark, 10, 3);
  g.drawImage(scaledSprite(img, w, h, dpr, { crop }), x - (LAMP.exitX - LAMP.left) * k, y - LAMP.axisY * k, w, h);
  g.restore();
  if (glow > 0) {
    const lr = s * 0.36;
    const halo = g.createRadialGradient(x, y, lr * 0.3, x, y, lr * 3.2);
    halo.addColorStop(0, `rgba(255,226,140,${0.6 * glow})`);
    halo.addColorStop(1, 'rgba(255,226,140,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(x, y, lr * 3.2, 0, TAU);
    g.fill();
  }
  return x;
}

/**
 * Flüssigkristall-Anzeige als Foto (Glas mit Kontakten), um 90° gedreht, damit das graue
 * Feld hochkant um eine Ziffer der Höhe `dh` liegt (Mitte cx | cy). Foto 384 × 512:
 * Feld x 30 … 355, y 140 … 362.
 */
export function drawLcdPanelPhoto(g: CanvasRenderingContext2D, t: ArtTheme, img: HTMLImageElement, cx: number, cy: number, dh: number, dpr: number): void {
  const k = (1.3 * dh) / 325;
  g.save();
  g.translate(cx, cy);
  g.rotate(Math.PI / 2);
  softShadow(g, t.dark, 16, 5);
  g.drawImage(scaledSprite(img, 384 * k, 512 * k, dpr), -192.5 * k, -251 * k, 384 * k, 512 * k);
  g.restore();
}
