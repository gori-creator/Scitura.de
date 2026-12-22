/**
 * Fotokacheln (Alltagsgegenstände) mit gezeichneter Ersatzgrafik: Solange das
 * Foto fehlt oder lädt, steht die Zeichnung an seiner Stelle. Der Lochstreifen
 * hat keine Ersatzgrafik und erscheint erst mit dem Foto.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { wrapLines, type Env } from './common';

export const IMAGES = {
  schalter: 'lichtschalter.webp',
  uhr: 'binaeruhr.webp',
  ram: 'speicherriegel.webp',
  tasse: 'kaffeetasse.webp',
  farben: 'farbfaecher.webp',
  abakus: 'abakus.webp',
  lochstreifen: 'lochstreifen.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Seitenverhältnis (Breite : Höhe) der bestellten Fotos. */
export const RATIO: Record<ImageKey, number> = { schalter: 1, uhr: 4 / 3, ram: 3, tasse: 1, farben: 4 / 3, abakus: 4 / 3, lochstreifen: 3 };

const CAPTIONS: Record<ImageKey, { de: string; en: string }> = {
  schalter: { de: '1 Bit: an oder aus', en: '1 bit: on or off' },
  uhr: { de: 'Bits im Alltag: Binäruhr', en: 'Everyday bits: binary clock' },
  ram: { de: '16 Bit = 2 Byte', en: '16 bits = 2 bytes' },
  tasse: { de: 'CAFE₁₆ ist eine Zahl', en: 'CAFE₁₆ is a number' },
  farben: { de: 'Hex im Alltag: Farbcodes', en: 'Everyday hex: colour codes' },
  abakus: { de: 'Stellenwerte zum Anfassen: Abakus', en: 'Place value you can touch: abacus' },
  lochstreifen: { de: 'Bits als Löcher: Lochstreifen', en: 'Bits as holes: punched tape' },
};

const CAP_SIZE = 12;
const CAP_LINE = 15;

/** Zeilen der Bildunterschrift in der Breite `w`. */
function captionLines(env: Env, key: ImageKey, w: number): string[] {
  env.g.save();
  env.g.font = `500 ${CAP_SIZE}px ${env.theme.font}`;
  const lines = wrapLines(env.g, CAPTIONS[key][env.lang], w);
  env.g.restore();
  return lines;
}

function drawCaption(env: Env, lines: string[], x: number, y: number, align: CanvasTextAlign): void {
  const g = env.g;
  g.save();
  g.font = `500 ${CAP_SIZE}px ${env.theme.font}`;
  g.fillStyle = env.theme.muted;
  g.textAlign = align;
  g.textBaseline = 'top';
  lines.forEach((l, i) => g.fillText(l, x, y + i * CAP_LINE));
  g.restore();
}

/** Bildfläche mit Foto (unverzerrt eingepasst) oder Ersatzgrafik. */
function drawPicture(env: Env, key: ImageKey, x: number, y: number, w: number, h: number): void {
  const g = env.g;
  const th = env.theme;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.clip();
  const img = env.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const iw = img.naturalWidth * s;
    const ih = img.naturalHeight * s;
    g.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  } else {
    const s = Math.min(w / 160, h / 120);
    g.translate(x + (w - 160 * s) / 2, y + (h - 120 * s) / 2);
    g.scale(s, s);
    g.lineWidth = 2.5;
    g.lineJoin = 'round';
    g.strokeStyle = withAlpha(th.text, 0.65);
    DRAWINGS[key](env);
  }
  g.restore();
}

/** Breite einer Kachel „Bild links, Unterschrift rechts“ (Bildhöhe `h`). */
export function sideWidth(env: Env, key: ImageKey, h: number, capW: number): number {
  const lines = captionLines(env, key, capW);
  env.g.save();
  env.g.font = `500 ${CAP_SIZE}px ${env.theme.font}`;
  const tw = Math.max(...lines.map((l) => env.g.measureText(l).width));
  env.g.restore();
  return h * RATIO[key] + 8 + tw;
}

/** Kachel „Bild links, Unterschrift rechts“, linke obere Ecke (x, y), Bildhöhe `h`. */
export function drawSideTile(env: Env, key: ImageKey, x: number, y: number, h: number, capW: number): void {
  const w = h * RATIO[key];
  drawPicture(env, key, x, y, w, h);
  const lines = captionLines(env, key, capW);
  drawCaption(env, lines, x + w + 8, y + Math.max(0, (h - lines.length * CAP_LINE) / 2), 'left');
}

/** Kachel mit dem Bild am linken Rand (`left`) und der Unterschrift am rechten Rand (`right`). */
export function drawSplitTile(env: Env, key: ImageKey, left: number, right: number, y: number, h: number, capW: number): void {
  drawPicture(env, key, left, y, h * RATIO[key], h);
  const lines = captionLines(env, key, capW);
  drawCaption(env, lines, right, y + Math.max(0, (h - lines.length * CAP_LINE) / 2), 'right');
}

/** Kachel „Bild oben, Unterschrift darunter“, mittig um `cx`; Bildbreite `w`. */
export function drawStackTile(env: Env, key: ImageKey, cx: number, y: number, w: number, capW: number): void {
  const h = w / RATIO[key];
  drawPicture(env, key, cx - w / 2, y, w, h);
  drawCaption(env, captionLines(env, key, capW), cx, y + h + 5, 'center');
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken auf 160 × 120                                        */
/* ------------------------------------------------------------------ */

function box(env: Env, x: number, y: number, w: number, h: number, rad: number, fill: string): void {
  roundRect(env.g, x, y, w, h, rad);
  env.g.fillStyle = fill;
  env.g.fill();
  env.g.stroke();
}

function disc(env: Env, x: number, y: number, r: number, fill: string): void {
  env.g.beginPath();
  env.g.arc(x, y, r, 0, Math.PI * 2);
  env.g.fillStyle = fill;
  env.g.fill();
  env.g.stroke();
}

function line(env: Env, x1: number, y1: number, x2: number, y2: number): void {
  env.g.beginPath();
  env.g.moveTo(x1, y1);
  env.g.lineTo(x2, y2);
  env.g.stroke();
}

const soft = (env: Env, i: number, a = 0.4): string => withAlpha(env.theme.series[i]!, a);
const grey = (env: Env): string => withAlpha(env.theme.text, 0.14);

const DRAWINGS: Record<ImageKey, (env: Env) => void> = {
  // Papierstreifen: fünf Lochspuren und die kleine Führungsspur
  lochstreifen: ({ g, theme }) => {
    g.fillStyle = withAlpha(theme.series[1]!, 0.2);
    g.fillRect(-40, 34, 240, 52);
    g.strokeRect(-40, 34, 240, 52);
    g.fillStyle = withAlpha(theme.text, 0.65);
    for (let c = 0; c < 22; c++)
      for (let k = 0; k < 6; k++) {
        if (k !== 3 && (c * 7 + k * 5) % 3 === 0) continue;
        g.beginPath();
        g.arc(-29 + c * 10.4, 41 + k * 7.6, k === 3 ? 1.2 : 2.4, 0, Math.PI * 2);
        g.fill();
      }
  },
  // Kippschalter: Rahmen und Wippe
  schalter: (env) => {
    box(env, 35, 10, 90, 100, 10, grey(env));
    box(env, 58, 28, 44, 64, 6, soft(env, 0, 0.3));
    line(env, 58, 60, 102, 60);
  },
  // Binäruhr: Spalten kleiner Kreise
  uhr: (env) => {
    box(env, 8, 18, 144, 84, 8, grey(env));
    for (let c = 0; c < 6; c++) {
      const rows = [2, 4, 3, 4, 3, 4][c]!;
      for (let r = 0; r < rows; r++) disc(env, 26 + c * 22, 88 - r * 18, 6, soft(env, 0, 0.25));
    }
  },
  // Platine mit acht Chips
  ram: (env) => {
    box(env, 4, 34, 152, 52, 4, soft(env, 2, 0.45));
    for (let i = 0; i < 8; i++) box(env, 10 + i * 18, 44, 13, 24, 2, withAlpha(env.theme.text, 0.55));
    for (let i = 0; i < 24; i++) line(env, 12 + i * 6, 78, 12 + i * 6, 86);
  },
  tasse: (env) => {
    env.g.beginPath();
    env.g.ellipse(72, 98, 56, 11, 0, 0, Math.PI * 2);
    env.g.fillStyle = grey(env);
    env.g.fill();
    env.g.stroke();
    env.g.beginPath();
    env.g.arc(108, 62, 17, -Math.PI / 2, Math.PI / 2);
    env.g.stroke();
    env.g.beginPath();
    env.g.moveTo(34, 42);
    env.g.lineTo(110, 42);
    env.g.quadraticCurveTo(106, 98, 72, 98);
    env.g.quadraticCurveTo(38, 98, 34, 42);
    env.g.fillStyle = soft(env, 0, 0.25);
    env.g.fill();
    env.g.stroke();
    for (const x of [58, 74, 90]) line(env, x, 30, x + 5, 14);
  },
  // Fächer aus sechs farbigen Streifen
  farben: (env) => {
    for (let i = 0; i < 6; i++) {
      env.g.save();
      env.g.translate(80, 108);
      env.g.rotate(((i - 2.5) * Math.PI) / 8);
      box(env, -11, -96, 22, 92, 4, soft(env, [1, 3, 2, 0, 4, 5][i]!, 0.75));
      env.g.restore();
    }
    disc(env, 80, 102, 4, grey(env));
  },
  // Abakus: Rahmen, Stäbe, Kugeln
  abakus: (env) => {
    box(env, 10, 10, 140, 100, 4, grey(env));
    for (let r = 0; r < 5; r++) {
      const y = 24 + r * 18;
      line(env, 10, y, 150, y);
      const left = [3, 6, 2, 7, 4][r]!;
      for (let i = 0; i < 9; i++) disc(env, i < left ? 22 + i * 11 : 50 + i * 11, y, 5.5, soft(env, i % 2 ? 0 : 3, 0.65));
    }
  },
};
