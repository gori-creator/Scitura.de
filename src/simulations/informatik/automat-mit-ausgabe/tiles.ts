/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „automat-mit-ausgabe“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Automat, Ampel,
 * Diagramme und Münzwerte sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { View } from './common';
import type { MachineId } from './model';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  automat: 'getraenkeautomat.webp',
  muenzen: 'muenzen.webp',
  flasche: 'flasche.webp',
  rueckgabe: 'rueckgabeschale.webp',
  taster: 'ampeltaster.webp',
  ampel: 'fussgaengerampel.webp',
  zebra: 'zebrastreifen.webp',
  paritaet: 'datenkabel.webp',
  invert: 'negativ.webp',
  zweite: 'reissverschluss.webp',
  schieben: 'foerderband.webp',
  wechsel: 'kippschalter.webp',
  doppelt: 'wuerfelpaar.webp',
  drei: 'drei-kegel.webp',
  addierer: 'rechenrahmen.webp',
  baukasten: 'baukasten.webp',
  stempel: 'stempel.webp',
  lupe: 'lupe.webp',
  karten: 'karteikarten.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export const machineImage = (id: MachineId): ImageKey => id;

/** Zeichenfläche der Ersatzgrafiken: 100 × 75, mittig. */
function fallback(v: View, key: ImageKey): void {
  const g = v.g;
  const th = v.th;
  const col = (i: number, a = 0.55) => withAlpha(th.series[i]!, a);
  const ink = withAlpha(th.text, 0.6);
  g.strokeStyle = ink;
  g.lineWidth = 1.6;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const paint = (f: string) => {
    g.fillStyle = f;
    g.fill();
    g.stroke();
  };
  const box = (x: number, y: number, w: number, h: number, f: string, rad = 4) => {
    roundRect(g, x, y, w, h, rad);
    paint(f);
  };
  const disc = (x: number, y: number, r: number, f: string) => {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    paint(f);
  };
  const line = (...p: number[]) => {
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) {
      if (i) g.lineTo(p[i]!, p[i + 1]!);
      else g.moveTo(p[i]!, p[i + 1]!);
    }
    g.stroke();
  };
  switch (key) {
    case 'automat':
      box(27, 4, 46, 68, col(0, 0.3), 6);
      box(32, 10, 26, 40, th.bg, 3);
      for (let i = 0; i < 6; i++) box(35 + (i % 3) * 8, 14 + Math.floor(i / 3) * 18, 6, 13, col([1, 2, 3][i % 3]!), 2);
      for (let i = 0; i < 3; i++) disc(65, 16 + i * 8, 2.5, col(3));
      box(34, 56, 24, 10, withAlpha(th.text, 0.25), 2);
      break;
    case 'muenzen':
      for (const [x, y, r] of [
        [34, 46, 17],
        [62, 50, 15],
        [52, 28, 13],
      ] as const) {
        disc(x, y, r, col(3, 0.7));
        disc(x, y, r - 5, col(3, 0.35));
      }
      break;
    case 'flasche':
      box(43, 4, 14, 8, col(1), 2);
      box(44, 12, 12, 12, col(0, 0.2), 1);
      box(36, 22, 28, 50, col(0, 0.35), 9);
      box(36, 40, 28, 16, col(2), 0);
      break;
    case 'rueckgabe':
      box(14, 10, 72, 56, withAlpha(th.text, 0.14), 8);
      box(24, 34, 52, 24, withAlpha(th.text, 0.3), 10);
      disc(42, 49, 8, col(3, 0.8));
      disc(58, 50, 7, col(3, 0.8));
      break;
    case 'taster':
      box(32, 6, 36, 64, col(3, 0.75), 8);
      box(37, 12, 26, 14, th.bg, 3);
      disc(50, 46, 13, withAlpha(th.text, 0.25));
      disc(50, 46, 7, col(0));
      break;
    case 'ampel':
      box(35, 4, 30, 52, withAlpha(th.text, 0.35), 8);
      disc(50, 18, 10, col(1, 0.85));
      disc(50, 42, 10, col(2, 0.3));
      box(46, 56, 8, 18, withAlpha(th.text, 0.2), 1);
      break;
    case 'zebra':
      box(6, 16, 88, 44, withAlpha(th.text, 0.45), 4);
      for (let i = 0; i < 5; i++) box(14 + i * 16, 20, 9, 36, th.bg, 1);
      break;
    case 'paritaet':
      box(8, 24, 26, 28, withAlpha(th.text, 0.3), 5);
      box(66, 24, 26, 28, withAlpha(th.text, 0.3), 5);
      g.beginPath();
      g.moveTo(34, 38);
      g.bezierCurveTo(48, 6, 52, 70, 66, 38);
      g.stroke();
      for (let i = 0; i < 4; i++) disc(14 + i * 5, 38, 1.6, col(3));
      break;
    case 'invert':
      box(8, 14, 84, 48, withAlpha(th.text, 0.6), 3);
      for (let i = 0; i < 9; i++) {
        box(12 + i * 9, 17, 4, 5, th.bg, 1);
        box(12 + i * 9, 54, 4, 5, th.bg, 1);
      }
      box(16, 26, 30, 24, col(0, 0.7), 2);
      box(54, 26, 30, 24, col(1, 0.7), 2);
      break;
    case 'zweite':
      for (let i = 0; i < 8; i++) box(i % 2 ? 50 : 40, 6 + i * 8, 10, 6, col(3, 0.7), 2);
      box(38, 48, 24, 18, withAlpha(th.text, 0.35), 5);
      line(50, 66, 50, 73);
      break;
    case 'schieben':
      box(8, 46, 84, 16, withAlpha(th.text, 0.35), 8);
      for (let i = 0; i < 5; i++) disc(16 + i * 17, 54, 5, th.bg);
      for (let i = 0; i < 3; i++) box(16 + i * 26, 26, 18, 20, col([3, 0, 2][i]!), 2);
      break;
    case 'wechsel':
      box(28, 10, 44, 56, withAlpha(th.text, 0.12), 6);
      box(40, 20, 20, 36, withAlpha(th.text, 0.2), 8);
      line(50, 38, 63, 17);
      disc(64, 16, 7, col(1, 0.8));
      break;
    case 'doppelt':
      for (const x of [12, 54]) {
        box(x, 22, 34, 34, th.bg, 7);
        for (const [dx, dy] of [
          [9, 9],
          [25, 25],
          [17, 17],
        ] as const)
          disc(x + dx, 22 + dy, 3, ink);
      }
      break;
    case 'drei':
      for (const x of [24, 50, 76]) {
        g.beginPath();
        g.moveTo(x - 10, 66);
        g.bezierCurveTo(x - 14, 40, x - 2, 38, x - 5, 24);
        g.arc(x, 17, 9, Math.PI * 0.7, Math.PI * 2.3);
        g.bezierCurveTo(x + 2, 38, x + 14, 40, x + 10, 66);
        g.closePath();
        paint(col(1, 0.35));
      }
      break;
    case 'addierer':
      box(10, 8, 80, 60, withAlpha(th.text, 0.08), 4);
      for (let i = 0; i < 4; i++) {
        line(10, 19 + i * 13, 90, 19 + i * 13);
        for (let k = 0; k < 4; k++) disc(k < 2 + (i % 2) ? 19 + k * 9 : 54 + k * 9, 19 + i * 13, 4.5, col(i % 2 ? 0 : 1, 0.85));
      }
      break;
    case 'baukasten':
      line(22, 54, 50, 20, 78, 54, 22, 54);
      for (const [x, y, c] of [
        [22, 54, 0],
        [50, 20, 3],
        [78, 54, 2],
      ] as const)
        disc(x, y, 12, col(c, 0.8));
      break;
    case 'stempel':
      disc(50, 16, 11, col(3, 0.75));
      box(43, 24, 14, 20, col(3, 0.75), 3);
      box(26, 44, 48, 14, withAlpha(th.text, 0.3), 3);
      line(34, 67, 44, 73, 66, 61);
      break;
    case 'lupe':
      disc(42, 32, 24, col(0, 0.18));
      g.lineWidth = 8;
      line(59, 49, 80, 68);
      break;
    case 'karten':
      for (let i = 2; i >= 0; i--) {
        box(18 + i * 9, 24 - i * 8, 56, 40, i ? withAlpha(th.text, 0.1) : th.bg, 4);
        if (!i) for (let k = 0; k < 3; k++) line(26, 36 + k * 9, 62 - k * 7, 36 + k * 9);
      }
      break;
  }
}

/** Kachel mit Foto oder Ersatzgrafik. */
export function drawTile(v: View, r: Rect, key: ImageKey): void {
  if (r.w < 40 || r.h < 34) return;
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.18);
  g.lineWidth = 1;
  g.stroke();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  } else {
    const s = Math.min(r.w / 108, r.h / 82);
    g.translate(r.x + (r.w - 100 * s) / 2, r.y + (r.h - 75 * s) / 2);
    g.scale(s, s);
    fallback(v, key);
  }
  g.restore();
}
