/**
 * Bildkacheln mit Alltagsbezug (docs/BILDER.md, Abschnitt „logikgatter“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik aus der Spalte
 * „Ersatzgrafik“. Gatter, Leitungen und Tafeln bleiben immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  presse: 'zweihandpresse.webp',
  klingel: 'klingel.webp',
  kuehl: 'kuehlschrank.webp',
  treppe: 'treppenlicht.webp',
  warn: 'warnlampe.webp',
  park: 'parkhaus.webp',
  waage: 'waage.webp',
  alarm: 'alarmanlage.webp',
  brett: 'steckbrett.webp',
  relais: 'relais.webp',
  chip: 'nand-chip.webp',
  wafer: 'wafer.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und kurzer Bildunterschrift; `on` zeigt den Ausgang im Bild. */
export function drawTile(v: View, r: Rect, key: string, caption: string, on = false): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 8, 12).slice(0, 3) : [];
  const capH = capLines.length * 16 + (capLines.length ? 6 : 0);
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key, on);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/** Ersatzgrafiken (docs/BILDER.md, Spalte „Ersatzgrafik“), auf 160 × 120 entworfen. */
function drawFallback(v: View, r: Rect, key: string, on: boolean): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  const fill = (i: number, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a);
  const box = (x: number, y: number, w: number, h: number, rad = 4, f?: string) => {
    roundRect(g, x, y, w, h, rad);
    if (f) {
      g.fillStyle = f;
      g.fill();
    }
    g.stroke();
  };
  const disc = (x: number, y: number, rad: number, f?: string) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    if (f) {
      g.fillStyle = f;
      g.fill();
    }
    g.stroke();
  };
  const path = (pts: [number, number][], f?: string, close = false) => {
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    if (close) g.closePath();
    if (f) {
      g.fillStyle = f;
      g.fill();
    }
    g.stroke();
  };
  const glow = (x: number, y: number, rad: number) => {
    g.fillStyle = withAlpha(th.series[3]!, 0.28);
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  };
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2;
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const grey = withAlpha(th.text, 0.14);
  switch (key) {
    case 'presse':
      box(40, 12, 80, 18, 4, grey);
      box(70, 30, 20, on ? 34 : 18, 2, withAlpha(th.text, 0.25));
      box(52, 66, 56, 8, 2, grey);
      box(16, 78, 128, 28, 6, grey);
      disc(36, 90, 10, fill(2, 0.6));
      disc(124, 90, 10, fill(2, 0.6));
      break;
    case 'klingel':
      g.beginPath();
      g.arc(80, 40, 24, Math.PI, 0);
      g.closePath();
      g.fillStyle = fill(3, 0.5);
      g.fill();
      g.stroke();
      disc(80, 46, 5, grey);
      if (on)
        for (const k of [-1, 1]) {
          path([
            [80 + k * 32, 22],
            [80 + k * 40, 16],
          ]);
          path([
            [80 + k * 34, 34],
            [80 + k * 44, 34],
          ]);
        }
      path([
        [46, 74],
        [46, 62],
        [80, 62],
        [80, 52],
      ]);
      path([
        [114, 74],
        [114, 62],
        [80, 62],
      ]);
      for (const x of [46, 114]) {
        box(x - 14, 74, 28, 34, 5, grey);
        disc(x, 91, 7, fill(0, 0.5));
      }
      break;
    case 'kuehl':
      box(34, 8, 50, 104, 6, on ? fill(3, 0.35) : grey);
      path([
        [34, 44],
        [84, 44],
      ]);
      path([
        [34, 74],
        [84, 74],
      ]);
      disc(59, 18, 5, on ? fill(3, 0.9) : undefined);
      path(
        [
          [84, 8],
          [126, 20],
          [126, 122],
          [84, 112],
        ],
        withAlpha(th.text, 0.1),
        true,
      );
      path([
        [118, 56],
        [118, 78],
      ]);
      box(42, 56, 10, 18, 2, fill(2));
      disc(66, 67, 7, fill(1));
      break;
    case 'treppe':
      path(
        [
          [16, 108],
          [16, 94],
          [42, 94],
          [42, 80],
          [68, 80],
          [68, 66],
          [94, 66],
          [94, 52],
          [120, 52],
          [120, 108],
        ],
        grey,
        true,
      );
      if (on) glow(74, 26, 22);
      path([
        [74, 4],
        [74, 16],
      ]);
      path(
        [
          [62, 28],
          [68, 16],
          [80, 16],
          [86, 28],
        ],
        on ? fill(3, 0.8) : grey,
        true,
      );
      box(6, 58, 12, 18, 2, fill(0, 0.3));
      box(130, 18, 12, 18, 2, fill(0, 0.3));
      break;
    case 'warn':
      box(92, 42, 34, 46, 5, grey);
      box(100, 36, 18, 8, 2, fill(1, 0.6));
      box(40, 52, 30, 22, 3, withAlpha(th.text, 0.25));
      box(46, 58, 12, 10, 2, th.bg);
      path([
        [40, 58],
        [6, 46],
      ]);
      path([
        [40, 70],
        [6, 58],
      ]);
      path([
        [109, 88],
        [109, 112],
      ]);
      if (on) glow(80, 20, 18);
      disc(80, 20, 11, on ? fill(1, 0.8) : grey);
      break;
    case 'park':
      path([
        [14, 108],
        [34, 50],
      ]);
      path([
        [80, 108],
        [80, 50],
      ]);
      path([
        [146, 108],
        [126, 50],
      ]);
      if (on) glow(80, 22, 22);
      disc(80, 22, 10, on ? fill(2, 0.85) : grey);
      path([
        [80, 2],
        [80, 12],
      ]);
      g.fillStyle = withAlpha(th.text, 0.6);
      g.font = `700 26px ${th.font}`;
      g.textAlign = 'center';
      g.fillText('P', 54, 94);
      g.fillText('P', 106, 94);
      break;
    case 'waage': {
      const t = on ? 0 : 10;
      path([
        [80, 108],
        [80, 24],
      ]);
      path([
        [56, 108],
        [104, 108],
      ]);
      path([
        [30, 30 + t],
        [130, 30 - t],
      ]);
      for (const [x, y] of [
        [30, 30 + t],
        [130, 30 - t],
      ] as const) {
        path([
          [x, y],
          [x - 16, y + 38],
        ]);
        path([
          [x, y],
          [x + 16, y + 38],
        ]);
        g.beginPath();
        g.arc(x, y + 38, 18, 0, Math.PI);
        g.closePath();
        g.fillStyle = fill(3, 0.45);
        g.fill();
        g.stroke();
      }
      disc(80, 22, 4, grey);
      break;
    }
    case 'alarm':
      if (on) glow(80, 34, 34);
      g.beginPath();
      g.arc(80, 44, 24, Math.PI, 0);
      g.closePath();
      g.fillStyle = fill(1, on ? 0.85 : 0.35);
      g.fill();
      g.stroke();
      box(48, 44, 64, 14, 3, grey);
      box(26, 74, 40, 30, 4, grey);
      box(94, 74, 40, 30, 4, grey);
      box(34, 82, 8, 14, 1, fill(0));
      box(102, 82, 8, 14, 1, fill(0));
      break;
    case 'brett':
      box(10, 22, 140, 80, 5, grey);
      g.fillStyle = withAlpha(th.text, 0.35);
      for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) if (j !== 4) g.fillRect(17 + i * 8.2, 29 + j * 8, 2.4, 2.4);
      box(52, 52, 52, 20, 2, withAlpha(th.text, 0.6));
      path([
        [24, 34],
        [40, 10],
        [58, 48],
      ]);
      g.strokeStyle = th.series[1]!;
      path([
        [98, 76],
        [118, 112],
        [134, 88],
      ]);
      if (on) glow(134, 40, 14);
      g.strokeStyle = withAlpha(th.text, 0.65);
      disc(134, 40, 6, fill(1, 0.8));
      break;
    case 'relais':
      box(24, 40, 56, 46, 4, grey);
      for (let i = 0; i < 7; i++)
        path(
          [
            [30 + i * 7.4, 40],
            [30 + i * 7.4, 86],
          ],
          undefined,
        );
      path([
        [80, 50],
        [92, 50],
        [92, 30],
        [134, on ? 34 : 26],
      ]);
      path([
        [134, 42],
        [134, 84],
      ]);
      disc(134, 41, 3, fill(3, 0.9));
      path([
        [16, 94],
        [146, 94],
      ]);
      break;
    case 'chip':
      box(24, 38, 112, 44, 4, withAlpha(th.text, 0.55));
      for (let i = 0; i < 7; i++) {
        box(31 + i * 15, 26, 7, 12, 1, grey);
        box(31 + i * 15, 82, 7, 12, 1, grey);
      }
      g.strokeStyle = th.bg;
      g.beginPath();
      g.arc(24, 60, 7, -Math.PI / 2, Math.PI / 2);
      g.stroke();
      break;
    default: {
      // Wafer: Scheibe mit Raster
      disc(80, 60, 52, fill(4, 0.2));
      g.save();
      g.beginPath();
      g.arc(80, 60, 50, 0, Math.PI * 2);
      g.clip();
      g.lineWidth = 1;
      for (let i = 0; i <= 9; i++) {
        path([
          [28 + i * 11.6, 8],
          [28 + i * 11.6, 112],
        ]);
        path([
          [28, 8 + i * 11.6],
          [132, 8 + i * 11.6],
        ]);
      }
      for (const [a, b] of [
        [3, 3],
        [5, 2],
        [6, 5],
        [2, 6],
        [4, 7],
      ] as const) {
        g.fillStyle = fill(5, 0.5);
        g.fillRect(28 + a * 11.6, 8 + b * 11.6, 11.6, 11.6);
      }
      g.restore();
    }
  }
  g.restore();
}
