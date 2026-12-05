/**
 * Gegenstände der Simulation „Elektromagnetisches Spektrum“: Geräte im Alltag
 * (Fotos für Mikrowellenherd und Radio, sonst gezeichnet), Erde, Mond, Sonne,
 * Mars und Satelliten für die Laufzeit. Alles mit Verläufen und weichen Schatten.
 */
import { roundRect, seededRandom, softShadow, withAlpha } from '../../../sim-core';
import type { GadgetId } from './model';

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

/** Seitenverhältnis (Breite/Höhe) der zugeschnittenen Fotos. */
export const PHOTO_ASPECT: Partial<Record<GadgetId, number>> = {
  mikro: 1.57,
  mittelwelle: 1.02,
  ukw: 1.02,
};

/**
 * Röntgengerät (Foto, Runde 11): Ausschnitt ohne leeren Rand. Das Fenster des
 * Strahlerkopfs liegt im Foto bei (592 | 305) und zeigt nach rechts; unten steht der Tischfuß.
 */
const XRAY_CROP = { x: 31, y: 25, w: 706, h: 589 };
const XRAY_EXIT = { x: 592, y: 305 };

/** Metallverlauf von oben nach unten. */
function steel(g: CanvasRenderingContext2D, y0: number, y1: number, dark = false): CanvasGradient {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, dark ? '#9aa1ab' : '#dfe3e8');
  gr.addColorStop(0.45, dark ? '#c3c9d1' : '#f4f6f8');
  gr.addColorStop(1, dark ? '#6c737d' : '#a9b0b9');
  return gr;
}

/**
 * Ein Gerät, das auf `baseY` steht (Satellit schwebt), mittig bei `cx`, passend in
 * ein Quadrat der Seitenlänge `s`. Gibt den Punkt zurück, an dem die Strahlung austritt.
 */
export function drawGadget(g: CanvasRenderingContext2D, t: ArtTheme, id: GadgetId, img: HTMLImageElement | null, cx: number, baseY: number, s: number): [number, number] {
  const aspect = PHOTO_ASPECT[id];
  if (img && aspect) {
    const w = aspect >= 1 ? s : s * aspect;
    const h = w / aspect;
    g.save();
    softShadow(g, t.dark, 16, 6);
    g.drawImage(img, cx - w / 2, baseY - h, w, h);
    g.restore();
    return id === 'mikro' ? [cx + w * 0.1, baseY - h * 0.5] : [cx + w * 0.38, baseY - h * 1.02];
  }
  if (img && id === 'roentgen') {
    const k = (s * 1.1) / XRAY_CROP.w;
    const w = XRAY_CROP.w * k;
    const h = XRAY_CROP.h * k;
    const x = cx - w / 2;
    const y = baseY - h;
    g.save();
    softShadow(g, t.dark, 16, 6);
    g.drawImage(img, XRAY_CROP.x, XRAY_CROP.y, XRAY_CROP.w, XRAY_CROP.h, x, y, w, h);
    g.restore();
    return [x + (XRAY_EXIT.x - XRAY_CROP.x) * k, y + (XRAY_EXIT.y - XRAY_CROP.y) * k];
  }
  switch (id) {
    case 'mikro':
      return microwave(g, t, cx, baseY, s);
    case 'mittelwelle':
    case 'ukw':
      return radio(g, t, cx, baseY, s);
    case 'handy':
      return phone(g, t, cx, baseY, s * 0.82);
    case 'gps':
      return satellite(g, t, cx, baseY - s * 0.5, s * 0.9);
    case 'wlan':
      return router(g, t, cx, baseY, s);
    case 'fernbed':
      return remote(g, t, cx, baseY, s);
    case 'lampe':
      return bulb(g, t, cx, baseY, s);
    case 'uvlampe':
      return uvTube(g, t, cx, baseY, s);
    case 'roentgen':
      return xrayTube(g, t, cx, baseY, s);
  }
}

function microwave(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, baseY: number, s: number): [number, number] {
  const w = s;
  const h = s * 0.62;
  const x = cx - w / 2;
  const y = baseY - h - 4;
  g.save();
  softShadow(g, t.dark, 16, 6);
  g.fillStyle = steel(g, y, y + h, t.dark);
  roundRect(g, x, y, w, h, 8);
  g.fill();
  g.restore();
  g.save();
  // Tür mit Sichtfenster
  g.fillStyle = '#15181d';
  roundRect(g, x + w * 0.04, y + h * 0.1, w * 0.72, h * 0.8, 5);
  g.fill();
  const win = g.createLinearGradient(0, y + h * 0.2, 0, y + h * 0.8);
  win.addColorStop(0, '#3b4049');
  win.addColorStop(1, '#1d2026');
  g.fillStyle = win;
  roundRect(g, x + w * 0.1, y + h * 0.2, w * 0.54, h * 0.58, 4);
  g.fill();
  // Gitter im Fenster
  g.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 26; i++) for (let j = 0; j < 12; j++) g.fillRect(x + w * 0.11 + i * w * 0.02, y + h * 0.22 + j * h * 0.045, 1.5, 1.5);
  // Griff
  g.fillStyle = steel(g, y, y + h, t.dark);
  roundRect(g, x + w * 0.68, y + h * 0.18, w * 0.035, h * 0.64, 3);
  g.fill();
  // Bedienfeld
  g.fillStyle = '#1b1e23';
  roundRect(g, x + w * 0.79, y + h * 0.1, w * 0.17, h * 0.8, 4);
  g.fill();
  g.fillStyle = '#3a3f47';
  for (let k = 0; k < 3; k++) {
    roundRect(g, x + w * 0.82, y + h * (0.17 + k * 0.1), w * 0.11, h * 0.06, 2);
    g.fill();
  }
  const kr = w * 0.045;
  const knob = g.createRadialGradient(x + w * 0.86, y + h * 0.6, 1, x + w * 0.875, y + h * 0.62, kr);
  knob.addColorStop(0, '#f2f4f6');
  knob.addColorStop(1, '#7b828c');
  g.fillStyle = knob;
  g.beginPath();
  g.arc(x + w * 0.875, y + h * 0.62, kr, 0, TAU);
  g.fill();
  // Füße
  g.fillStyle = '#22262c';
  g.fillRect(x + w * 0.08, baseY - 4, w * 0.06, 4);
  g.fillRect(x + w * 0.86, baseY - 4, w * 0.06, 4);
  g.restore();
  return [cx + w * 0.1, y + h * 0.5];
}

function radio(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, baseY: number, s: number): [number, number] {
  const w = s * 0.92;
  const h = s * 0.62;
  const x = cx - w / 2;
  const y = baseY - h - 4;
  g.save();
  // Antenne
  g.strokeStyle = t.dark ? '#c9ced6' : '#9aa2ac';
  g.lineWidth = 3;
  g.lineCap = 'round';
  const ax = x + w * 0.74;
  const tip: [number, number] = [ax + s * 0.18, y - s * 0.36];
  g.beginPath();
  g.moveTo(ax, y + 2);
  g.lineTo(tip[0], tip[1]);
  g.stroke();
  // Henkel
  g.strokeStyle = t.dark ? '#b9a98f' : '#d9ccb4';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(x + w * 0.06, y + h * 0.2);
  g.quadraticCurveTo(x + w * 0.08, y - h * 0.2, x + w * 0.3, y - h * 0.18);
  g.lineTo(x + w * 0.7, y - h * 0.18);
  g.quadraticCurveTo(x + w * 0.92, y - h * 0.2, x + w * 0.94, y + h * 0.2);
  g.stroke();
  softShadow(g, t.dark, 16, 6);
  const body = g.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, '#f3ead9');
  body.addColorStop(1, '#d4c6ab');
  g.fillStyle = body;
  roundRect(g, x, y, w, h, h * 0.18);
  g.fill();
  g.restore();
  g.save();
  // Lautsprechergitter
  const gx = x + w * 0.32;
  const gy = y + h * 0.48;
  const gr = h * 0.34;
  g.fillStyle = '#e8dcc4';
  g.beginPath();
  g.arc(gx, gy, gr, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(60,45,25,0.55)';
  for (let i = -6; i <= 6; i++)
    for (let j = -6; j <= 6; j++) {
      const px = gx + i * gr * 0.14;
      const py = gy + j * gr * 0.14;
      if ((px - gx) ** 2 + (py - gy) ** 2 < (gr * 0.9) ** 2) {
        g.beginPath();
        g.arc(px, py, gr * 0.035, 0, TAU);
        g.fill();
      }
    }
  // Drehknopf
  const kx = x + w * 0.74;
  const ky = y + h * 0.42;
  const kr = h * 0.17;
  const knob = g.createRadialGradient(kx - kr * 0.3, ky - kr * 0.3, 1, kx, ky, kr);
  knob.addColorStop(0, '#ffffff');
  knob.addColorStop(1, '#a3a9b2');
  g.fillStyle = knob;
  g.beginPath();
  g.arc(kx, ky, kr, 0, TAU);
  g.fill();
  // Zierrillen
  g.strokeStyle = 'rgba(120,100,70,0.35)';
  g.lineWidth = 1.2;
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    g.moveTo(x + w * 0.58, y + h * (0.74 + k * 0.07));
    g.lineTo(x + w * 0.92, y + h * (0.74 + k * 0.07));
    g.stroke();
  }
  g.restore();
  return tip;
}

export function phone(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, baseY: number, s: number): [number, number] {
  const h = s;
  const w = s * 0.5;
  const x = cx - w / 2;
  const y = baseY - h - 2;
  g.save();
  softShadow(g, t.dark, 16, 6);
  g.fillStyle = '#1c1f25';
  roundRect(g, x, y, w, h, w * 0.16);
  g.fill();
  g.restore();
  g.save();
  const scr = g.createLinearGradient(x, y, x + w, y + h);
  scr.addColorStop(0, '#2f5fd0');
  scr.addColorStop(0.55, '#7a5be0');
  scr.addColorStop(1, '#e0739a');
  g.fillStyle = scr;
  roundRect(g, x + w * 0.06, y + w * 0.06, w * 0.88, h - w * 0.12, w * 0.11);
  g.fill();
  // App-Symbole
  g.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      roundRect(g, x + w * (0.16 + i * 0.25), y + h * (0.22 + j * 0.13), w * 0.18, w * 0.18, w * 0.05);
      g.fill();
    }
  g.fillStyle = '#1c1f25';
  roundRect(g, cx - w * 0.15, y + w * 0.1, w * 0.3, w * 0.07, w * 0.035);
  g.fill();
  // Glanz
  const gl = g.createLinearGradient(x, y, x + w * 0.7, y + h * 0.5);
  gl.addColorStop(0, 'rgba(255,255,255,0.25)');
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gl;
  roundRect(g, x + w * 0.06, y + w * 0.06, w * 0.88, h * 0.5, w * 0.11);
  g.fill();
  g.restore();
  return [x + w, y + h * 0.15];
}

/** Satellit mit zwei Solarflügeln, Mitte (cx, cy). */
export function satellite(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, cy: number, s: number): [number, number] {
  const bw = s * 0.26;
  const bh = s * 0.3;
  g.save();
  softShadow(g, true, 12, 3);
  // Solarflügel
  for (const side of [-1, 1]) {
    const px = side < 0 ? cx - bw / 2 - s * 0.42 : cx + bw / 2 + s * 0.06;
    const pw = s * 0.36;
    const ph = s * 0.2;
    const pg = g.createLinearGradient(px, cy - ph / 2, px + pw, cy + ph / 2);
    pg.addColorStop(0, '#1f3f86');
    pg.addColorStop(0.5, '#3566c4');
    pg.addColorStop(1, '#182f66');
    g.fillStyle = pg;
    g.fillRect(px, cy - ph / 2, pw, ph);
    g.strokeStyle = 'rgba(200,220,255,0.45)';
    g.lineWidth = 0.8;
    for (let k = 1; k < 4; k++) {
      g.beginPath();
      g.moveTo(px + (pw * k) / 4, cy - ph / 2);
      g.lineTo(px + (pw * k) / 4, cy + ph / 2);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(px, cy);
    g.lineTo(px + pw, cy);
    g.stroke();
    g.strokeStyle = '#9aa2ac';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(side < 0 ? px + pw : px, cy);
    g.lineTo(side < 0 ? cx - bw / 2 : cx + bw / 2, cy);
    g.stroke();
  }
  // Körper mit Goldfolie
  const gold = g.createLinearGradient(cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2);
  gold.addColorStop(0, '#f2d27a');
  gold.addColorStop(0.5, '#c89a32');
  gold.addColorStop(1, '#8a6418');
  g.fillStyle = gold;
  roundRect(g, cx - bw / 2, cy - bh / 2, bw, bh, 3);
  g.fill();
  g.restore();
  g.save();
  // Antennenschüssel
  g.fillStyle = '#e8ebef';
  g.beginPath();
  g.ellipse(cx, cy + bh / 2 + s * 0.05, s * 0.09, s * 0.035, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#c9ced6';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(cx, cy + bh / 2);
  g.lineTo(cx, cy + bh / 2 + s * 0.04);
  g.stroke();
  void t;
  g.restore();
  return [cx, cy + bh / 2 + s * 0.08];
}

/** WLAN-Router mit drei Antennen. */
export function router(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, baseY: number, s: number): [number, number] {
  const w = s * 0.8;
  const h = s * 0.18;
  const x = cx - w / 2;
  const y = baseY - h - 3;
  g.save();
  g.strokeStyle = '#2a2e35';
  g.lineWidth = Math.max(3, s * 0.035);
  g.lineCap = 'round';
  for (const [u, a] of [
    [0.15, -0.18],
    [0.5, 0],
    [0.85, 0.18],
  ] as const) {
    g.beginPath();
    g.moveTo(x + w * u, y + 2);
    g.lineTo(x + w * u + Math.sin(a) * s * 0.42, y - Math.cos(a) * s * 0.42);
    g.stroke();
  }
  softShadow(g, t.dark, 14, 5);
  const body = g.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, '#454b55');
  body.addColorStop(1, '#22262c');
  g.fillStyle = body;
  roundRect(g, x, y, w, h, h * 0.3);
  g.fill();
  g.restore();
  g.save();
  for (let k = 0; k < 5; k++) {
    g.fillStyle = k === 4 ? '#ffb347' : '#5cff9d';
    g.shadowColor = g.fillStyle;
    g.shadowBlur = 6;
    g.beginPath();
    g.arc(x + w * (0.3 + k * 0.1), y + h * 0.5, Math.max(1.6, s * 0.012), 0, TAU);
    g.fill();
  }
  g.restore();
  return [cx, y - s * 0.42];
}

function remote(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, baseY: number, s: number): [number, number] {
  const h = s * 0.85;
  const w = s * 0.24;
  const x = cx - w / 2;
  const y = baseY - h - 2;
  g.save();
  softShadow(g, t.dark, 14, 5);
  const body = g.createLinearGradient(x, 0, x + w, 0);
  body.addColorStop(0, '#2b2f36');
  body.addColorStop(0.5, '#4a505a');
  body.addColorStop(1, '#23262c');
  g.fillStyle = body;
  roundRect(g, x, y, w, h, w * 0.3);
  g.fill();
  g.restore();
  g.save();
  // IR-Diode oben
  g.fillStyle = '#7a1f2b';
  roundRect(g, cx - w * 0.22, y - 3, w * 0.44, 7, 3);
  g.fill();
  // Tasten
  g.fillStyle = '#d64545';
  g.beginPath();
  g.arc(cx, y + h * 0.1, w * 0.13, 0, TAU);
  g.fill();
  g.fillStyle = '#9aa2ac';
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      g.beginPath();
      g.arc(x + w * (0.24 + i * 0.26), y + h * (0.32 + j * 0.1), w * 0.08, 0, TAU);
      g.fill();
    }
  g.fillStyle = '#6b737e';
  g.beginPath();
  g.arc(cx, y + h * 0.2, w * 0.2, 0, TAU);
  g.fill();
  g.restore();
  return [cx, y - 4];
}

function bulb(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, baseY: number, s: number): [number, number] {
  const r = s * 0.27;
  const cy = baseY - s * 0.32 - r;
  g.save();
  // Leuchten
  const halo = g.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 2.4);
  halo.addColorStop(0, 'rgba(255,220,120,0.55)');
  halo.addColorStop(1, 'rgba(255,220,120,0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(cx, cy, r * 2.4, 0, TAU);
  g.fill();
  // Kolben
  const glass = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  glass.addColorStop(0, '#fffdf2');
  glass.addColorStop(0.6, '#ffe9a6');
  glass.addColorStop(1, '#f5c860');
  g.fillStyle = glass;
  g.beginPath();
  g.arc(cx, cy, r, Math.PI * 0.78, Math.PI * 2.22);
  g.lineTo(cx + r * 0.42, cy + r * 1.2);
  g.lineTo(cx - r * 0.42, cy + r * 1.2);
  g.closePath();
  g.fill();
  // Sockel mit Gewinde
  const by = cy + r * 1.2;
  for (let k = 0; k < 4; k++) {
    g.fillStyle = steel(g, by + k * r * 0.18, by + (k + 1) * r * 0.18, t.dark);
    roundRect(g, cx - r * 0.44, by + k * r * 0.18, r * 0.88, r * 0.16, 2);
    g.fill();
  }
  // Fassung auf einem Fuß
  g.fillStyle = '#2a2e35';
  roundRect(g, cx - r * 0.3, by + r * 0.72, r * 0.6, baseY - by - r * 0.72 - r * 0.2, 3);
  g.fill();
  const foot = g.createLinearGradient(0, baseY - r * 0.24, 0, baseY);
  foot.addColorStop(0, '#4b515a');
  foot.addColorStop(1, '#1f2328');
  g.fillStyle = foot;
  roundRect(g, cx - r * 0.9, baseY - r * 0.24, r * 1.8, r * 0.24, r * 0.1);
  g.fill();
  g.restore();
  return [cx + r * 0.9, cy];
}

function uvTube(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, baseY: number, s: number): [number, number] {
  const w = s;
  const th = s * 0.11;
  const cy = baseY - s * 0.3;
  g.save();
  // Halterung
  softShadow(g, t.dark, 14, 5);
  g.fillStyle = steel(g, cy, baseY, t.dark);
  roundRect(g, cx - w / 2, cy + th * 0.2, w, s * 0.12, 5);
  g.fill();
  g.restore();
  g.save();
  const glow = g.createRadialGradient(cx, cy, th, cx, cy, w * 0.6);
  glow.addColorStop(0, 'rgba(150,90,255,0.45)');
  glow.addColorStop(1, 'rgba(150,90,255,0)');
  g.fillStyle = glow;
  g.fillRect(cx - w * 0.7, cy - w * 0.45, w * 1.4, w * 0.7);
  const tube = g.createLinearGradient(0, cy - th / 2, 0, cy + th / 2);
  tube.addColorStop(0, '#e9dcff');
  tube.addColorStop(0.5, '#a874ff');
  tube.addColorStop(1, '#6b3fd6');
  g.fillStyle = tube;
  roundRect(g, cx - w * 0.44, cy - th / 2, w * 0.88, th, th / 2);
  g.fill();
  g.fillStyle = steel(g, cy - th, cy + th, t.dark);
  roundRect(g, cx - w * 0.5, cy - th * 0.7, w * 0.07, th * 1.4, 2);
  g.fill();
  roundRect(g, cx + w * 0.43, cy - th * 0.7, w * 0.07, th * 1.4, 2);
  g.fill();
  g.restore();
  return [cx + w * 0.3, cy - th];
}

function xrayTube(g: CanvasRenderingContext2D, t: ArtTheme, cx: number, baseY: number, s: number): [number, number] {
  const w = s * 1.2;
  const cy = baseY - s * 0.42;
  const r = s * 0.25;
  g.save();
  softShadow(g, t.dark, 14, 5);
  // Glaskolben mit Hälsen
  const glass = g.createLinearGradient(0, cy - r, 0, cy + r);
  glass.addColorStop(0, withAlpha('#e6f2ff', 0.75));
  glass.addColorStop(0.5, withAlpha('#b9d4f0', 0.45));
  glass.addColorStop(1, withAlpha('#7fa3c8', 0.7));
  g.fillStyle = glass;
  g.beginPath();
  g.ellipse(cx, cy, r * 1.25, r, 0, 0, TAU);
  g.fill();
  g.fillRect(cx - w * 0.46, cy - r * 0.3, w * 0.26, r * 0.6);
  g.fillRect(cx + w * 0.2, cy - r * 0.3, w * 0.26, r * 0.6);
  g.restore();
  g.save();
  // Kathode (links) und schräge Anode (rechts, Kupfer)
  g.fillStyle = '#5a616b';
  g.fillRect(cx - w * 0.5, cy - r * 0.16, w * 0.38, r * 0.32);
  const cu = g.createLinearGradient(cx, cy - r, cx + r, cy + r);
  cu.addColorStop(0, '#f0b27a');
  cu.addColorStop(1, '#a0522d');
  g.fillStyle = cu;
  g.beginPath();
  g.moveTo(cx + r * 0.05, cy - r * 0.45);
  g.lineTo(cx + r * 0.45, cy - r * 0.45);
  g.lineTo(cx + r * 0.45, cy + r * 0.25);
  g.lineTo(cx + r * 0.05, cy + r * 0.45);
  g.closePath();
  g.fill();
  g.fillStyle = '#5a616b';
  g.fillRect(cx + r * 0.45, cy - r * 0.16, w * 0.5 - r * 0.45, r * 0.32);
  // Elektronenstrahl
  g.strokeStyle = 'rgba(120,180,255,0.9)';
  g.lineWidth = 2;
  g.setLineDash([3, 3]);
  g.beginPath();
  g.moveTo(cx - w * 0.12, cy);
  g.lineTo(cx + r * 0.05, cy);
  g.stroke();
  g.setLineDash([]);
  // Sockel
  g.fillStyle = steel(g, baseY - s * 0.08, baseY, t.dark);
  roundRect(g, cx - w * 0.3, baseY - s * 0.08, w * 0.6, s * 0.08, 4);
  g.fill();
  g.fillStyle = t.dark ? '#7b838e' : '#9aa2ac';
  g.fillRect(cx - s * 0.02, cy + r * 0.3, s * 0.04, baseY - s * 0.08 - cy - r * 0.3);
  g.restore();
  return [cx + r * 0.3, cy + r * 0.5];
}

/* ---------- Himmelskörper ---------- */

/** Erde mit Ozean, Landflächen und Atmosphäre (Foto, sonst gezeichnet). */
export function drawEarth(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, img: HTMLImageElement | null = null): void {
  g.save();
  if (img) {
    const halo = g.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.3);
    halo.addColorStop(0, 'rgba(120,180,255,0.4)');
    halo.addColorStop(1, 'rgba(120,180,255,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, r * 1.3, 0, TAU);
    g.fill();
    g.drawImage(img, cx - r, cy - r, 2 * r, 2 * r);
    g.restore();
    return;
  }
  const halo = g.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.35);
  halo.addColorStop(0, 'rgba(120,180,255,0.45)');
  halo.addColorStop(1, 'rgba(120,180,255,0)');
  g.fillStyle = halo;
  g.beginPath();
  g.arc(cx, cy, r * 1.35, 0, TAU);
  g.fill();
  const sea = g.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
  sea.addColorStop(0, '#5aa2ff');
  sea.addColorStop(0.7, '#1f5fc4');
  sea.addColorStop(1, '#0d2f72');
  g.fillStyle = sea;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();
  g.clip();
  g.fillStyle = 'rgba(70,150,80,0.9)';
  for (const [u, v, a, b, rot] of [
    [-0.35, -0.25, 0.42, 0.26, 0.5],
    [0.25, 0.15, 0.3, 0.45, -0.3],
    [-0.15, 0.45, 0.25, 0.14, 0.1],
    [0.45, -0.45, 0.2, 0.12, 0.8],
  ] as const) {
    g.beginPath();
    g.ellipse(cx + u * r, cy + v * r, a * r, b * r, rot, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.55)';
  g.beginPath();
  g.ellipse(cx - r * 0.1, cy - r * 0.6, r * 0.5, r * 0.08, 0.2, 0, TAU);
  g.fill();
  const shade = g.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.4, cx, cy, r * 1.05);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.45)');
  g.fillStyle = shade;
  g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.restore();
}

/** Lage der Scheibe in den Fotos (Mitte und Radius in Bildpunkten des Originals). */
const DISC = { mond: [256, 254.5, 153], sonne: [200.5, 200.5, 200.5] } as const;

/** Mond (grau, Krater), Mars (rot) oder Sonne (leuchtend); Mond und Sonne auch als Foto. */
export function drawBody(g: CanvasRenderingContext2D, kind: 'mond' | 'mars' | 'sonne', cx: number, cy: number, r: number, img: HTMLImageElement | null = null): void {
  g.save();
  if (img && kind !== 'mars') {
    if (kind === 'sonne') {
      const glow = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 2.2);
      glow.addColorStop(0, 'rgba(255,200,80,0.55)');
      glow.addColorStop(1, 'rgba(255,160,40,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(cx, cy, r * 2.2, 0, TAU);
      g.fill();
    }
    const [ix, iy, ir] = DISC[kind];
    const k = r / ir;
    g.drawImage(img, cx - ix * k, cy - iy * k, img.naturalWidth * k, img.naturalHeight * k);
    g.restore();
    return;
  }
  if (kind === 'sonne') {
    const glow = g.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 2.2);
    glow.addColorStop(0, 'rgba(255,200,80,0.6)');
    glow.addColorStop(1, 'rgba(255,160,40,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(cx, cy, r * 2.2, 0, TAU);
    g.fill();
    const sun = g.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
    sun.addColorStop(0, '#fff7d6');
    sun.addColorStop(0.5, '#ffd23f');
    sun.addColorStop(1, '#f08a12');
    g.fillStyle = sun;
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.fill();
    g.restore();
    return;
  }
  const col = kind === 'mond' ? ['#f1f1ee', '#b9b8b2', '#6f6e69'] : ['#f2a074', '#c8562c', '#6e2512'];
  const body = g.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
  body.addColorStop(0, col[0]!);
  body.addColorStop(0.6, col[1]!);
  body.addColorStop(1, col[2]!);
  g.fillStyle = body;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();
  g.clip();
  const rnd = seededRandom(kind === 'mond' ? 7 : 11);
  g.fillStyle = kind === 'mond' ? 'rgba(90,90,85,0.35)' : 'rgba(90,30,15,0.35)';
  for (let k = 0; k < 7; k++) {
    const a = rnd() * TAU;
    const d = rnd() * r * 0.7;
    g.beginPath();
    g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.08 + rnd() * 0.16), 0, TAU);
    g.fill();
  }
  g.restore();
}

/** Sternenhimmel in einem abgerundeten Feld (Foto wie `object-fit: cover`, sonst gezeichnet). */
export function drawSpace(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, img: HTMLImageElement | null = null): void {
  g.save();
  roundRect(g, x, y, w, h, 14);
  if (img) {
    g.fillStyle = '#0a1024';
    g.fill();
    g.clip();
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    g.drawImage(img, x + (w - img.naturalWidth * k) / 2, y + (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    g.restore();
    return;
  }
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1024');
  sky.addColorStop(1, '#1a2448');
  g.fillStyle = sky;
  g.fill();
  g.clip();
  const rnd = seededRandom(5);
  for (let k = 0; k < 120; k++) {
    g.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.6})`;
    g.beginPath();
    g.arc(x + rnd() * w, y + rnd() * h, rnd() * 1.3 + 0.3, 0, TAU);
    g.fill();
  }
  g.restore();
}

/** Zimmer (Wand und Boden) für das WLAN-Beispiel. */
export function drawRoom(g: CanvasRenderingContext2D, t: ArtTheme, x: number, y: number, w: number, h: number, floorY: number): void {
  g.save();
  roundRect(g, x, y, w, h, 14);
  g.clip();
  const wall = g.createLinearGradient(0, y, 0, floorY);
  wall.addColorStop(0, t.dark ? '#2a3140' : '#f3efe6');
  wall.addColorStop(1, t.dark ? '#323a4b' : '#e7e1d3');
  g.fillStyle = wall;
  g.fillRect(x, y, w, floorY - y);
  const floor = g.createLinearGradient(0, floorY, 0, y + h);
  floor.addColorStop(0, t.dark ? '#5a4632' : '#c79a6b');
  floor.addColorStop(1, t.dark ? '#3f3124' : '#a87a4c');
  g.fillStyle = floor;
  g.fillRect(x, floorY, w, y + h - floorY);
  g.strokeStyle = 'rgba(0,0,0,0.12)';
  g.lineWidth = 1;
  for (let k = 1; k < 12; k++) {
    g.beginPath();
    g.moveTo(x + (w * k) / 12, floorY);
    g.lineTo(x + (w * k) / 12 + (k - 6) * 6, y + h);
    g.stroke();
  }
  g.restore();
}
