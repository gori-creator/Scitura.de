/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „nea-dea“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Diagramme, Bäume, Tabellen und
 * Bänder sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  labyrinth: 'heckenlabyrinth.webp',
  gabelung: 'weggabelung.webp',
  wuerfel: 'wuerfel.webp',
  faden: 'wollknaeuel.webp',
  baum: 'astgabel.webp',
  zahlenschloss: 'zahlenschloss.webp',
  lupe: 'lupe.webp',
  hunde: 'suchhunde.webp',
  socken: 'sockenpaar.webp',
  zaehler: 'handzaehler.webp',
  perlen: 'perlenkette.webp',
  fernglas: 'fernglas.webp',
  schluessel: 'schluesselbund.webp',
  karten: 'karteikasten.webp',
  baukasten: 'baukasten.webp',
  stempel: 'stempel.webp',
  wegweiser: 'wegweiser.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Zeichenfläche der Ersatzgrafiken: 100 × 75, mittig. */
function fallback(v: View, key: ImageKey): void {
  const g = v.g;
  const th = v.th;
  const col = (i: number, a = 0.55) => withAlpha(th.series[i]!, a);
  const ink = withAlpha(th.text, 0.6);
  const soft = (a: number) => withAlpha(th.text, a);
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
  const shape = (f: string, ...p: number[]) => {
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) {
      if (i) g.lineTo(p[i]!, p[i + 1]!);
      else g.moveTo(p[i]!, p[i + 1]!);
    }
    g.closePath();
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
    case 'labyrinth':
      box(14, 5, 72, 65, col(2, 0.28), 5);
      g.lineWidth = 4;
      g.strokeStyle = col(2, 0.95);
      line(24, 15, 76, 15, 76, 60, 24, 60, 24, 27);
      line(36, 27, 64, 27, 64, 48, 36, 48, 36, 38);
      line(50, 38, 50, 27);
      g.strokeStyle = ink;
      g.lineWidth = 1.6;
      disc(30, 66, 4, col(3, 0.9));
      break;
    case 'gabelung':
      shape(col(2, 0.2), 4, 72, 96, 72, 96, 6, 4, 6);
      shape(soft(0.28), 40, 72, 60, 72, 56, 46, 88, 12, 74, 8, 50, 36, 26, 8, 12, 12, 44, 46);
      box(47, 26, 6, 24, col(3, 0.8), 1);
      shape(col(3, 0.7), 32, 20, 60, 20, 66, 25, 60, 30, 32, 30);
      break;
    case 'wuerfel':
      box(14, 26, 34, 34, th.bg, 7);
      box(52, 14, 34, 34, col(0, 0.2), 7);
      for (const [x, y] of [
        [23, 35],
        [39, 51],
        [31, 43],
        [61, 23],
        [77, 23],
        [61, 39],
        [77, 39],
      ] as const)
        disc(x, y, 3, ink);
      break;
    case 'faden':
      disc(56, 36, 25, col(1, 0.5));
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.ellipse(56, 36, 25, 6 + i * 6, -0.5 + i * 0.6, 0, Math.PI * 2);
        g.stroke();
      }
      g.strokeStyle = col(1, 0.95);
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(36, 52);
      g.bezierCurveTo(10, 74, 30, 66, 14, 58);
      g.stroke();
      break;
    case 'baum':
      g.lineWidth = 7;
      g.strokeStyle = col(3, 0.8);
      line(50, 72, 50, 46, 30, 30, 18, 12);
      line(50, 46, 70, 30, 84, 14);
      line(30, 30, 40, 12);
      line(70, 30, 60, 10);
      g.lineWidth = 1.4;
      g.strokeStyle = ink;
      for (const [x, y] of [
        [18, 11],
        [40, 11],
        [60, 9],
        [84, 13],
      ] as const)
        disc(x, y, 6, col(2, 0.8));
      break;
    case 'zahlenschloss':
      g.lineWidth = 6;
      g.beginPath();
      g.arc(50, 28, 19, Math.PI, 0);
      g.stroke();
      g.lineWidth = 1.6;
      box(22, 28, 56, 42, col(3, 0.6), 8);
      for (let i = 0; i < 3; i++) box(30 + i * 14, 40, 12, 18, th.bg, 3);
      break;
    case 'lupe':
      box(10, 10, 58, 60, soft(0.06), 4);
      for (let i = 0; i < 5; i++) line(17, 21 + i * 10, 56 - (i % 3) * 8, 21 + i * 10);
      disc(60, 36, 20, col(0, 0.22));
      g.lineWidth = 7;
      line(73, 51, 90, 68);
      break;
    case 'hunde':
      for (const [x, y, c] of [
        [8, 26, 3],
        [52, 30, 0],
      ] as const) {
        box(x + 6, y + 16, 26, 18, col(c, 0.65), 8);
        disc(x + 32, y + 12, 9, col(c, 0.65));
        shape(col(c, 0.9), x + 26, y + 6, x + 22, y - 4, x + 33, y + 3);
        disc(x + 39, y + 14, 4, col(c, 0.65));
        for (const dx of [10, 18, 26]) line(x + dx, y + 34, x + dx, y + 42);
        line(x + 7, y + 20, x + 1, y + 12);
        disc(x + 34, y + 10, 1.4, th.text);
      }
      break;
    case 'socken':
      for (const x of [18, 54]) {
        shape(col(0, 0.55), x, 8, x + 20, 8, x + 20, 42, x + 34, 56, x + 26, 68, x + 2, 48, x, 40);
        line(x, 18, x + 20, 18);
        line(x, 24, x + 20, 24);
      }
      break;
    case 'zaehler':
      disc(50, 42, 27, soft(0.18));
      box(32, 30, 36, 18, th.bg, 3);
      for (let i = 0; i < 4; i++) line(36 + i * 8, 35, 36 + i * 8, 44);
      box(43, 5, 14, 11, col(1, 0.75), 3);
      line(50, 16, 50, 15);
      disc(80, 42, 7, col(3, 0.8));
      break;
    case 'perlen':
      g.beginPath();
      g.moveTo(8, 22);
      g.bezierCurveTo(30, 72, 70, 72, 92, 22);
      g.stroke();
      [
        [13, 32, 1],
        [22, 44, 1],
        [33, 54, 1],
        [46, 59, 1],
        [60, 58, 0],
        [72, 51, 0],
        [81, 41, 0],
      ].forEach(([x, y, c]) => disc(x!, y!, 7, col(c!, 0.85)));
      break;
    case 'fernglas':
      for (const x of [16, 56]) {
        box(x + 4, 12, 20, 18, soft(0.3), 4);
        box(x, 28, 28, 36, col(0, 0.45), 8);
        disc(x + 14, 64, 11, col(0, 0.2));
      }
      box(44, 34, 12, 12, soft(0.35), 3);
      break;
    case 'schluessel':
      g.lineWidth = 3.5;
      g.beginPath();
      g.arc(50, 22, 16, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = 1.6;
      for (const [x, y, c] of [
        [30, 62, 3],
        [50, 70, 0],
        [70, 62, 2],
      ] as const) {
        g.lineWidth = 5;
        g.strokeStyle = col(c, 0.9);
        line(50 + (x - 50) * 0.35, 38, x, y);
        line(x, y - 4, x + 7, y - 7);
        g.strokeStyle = ink;
        g.lineWidth = 1.6;
        disc(50 + (x - 50) * 0.35, 39, 6, col(c, 0.8));
      }
      break;
    case 'karten':
      shape(soft(0.14), 14, 38, 86, 38, 80, 70, 20, 70);
      for (let i = 0; i < 4; i++) box(22 + i * 3, 10 + i * 8, 50, 28, i === 3 ? th.bg : soft(0.08 + i * 0.03), 3);
      box(52, 30, 16, 8, col(3, 0.8), 2);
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
      box(26, 44, 48, 14, soft(0.3), 3);
      line(34, 67, 44, 73, 66, 61);
      break;
    case 'wegweiser':
      box(47, 8, 6, 64, soft(0.35), 2);
      shape(col(3, 0.75), 20, 12, 70, 12, 70, 26, 20, 26, 10, 19);
      shape(col(0, 0.6), 30, 32, 80, 32, 90, 39, 80, 46, 30, 46);
      line(34, 72, 66, 72);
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

export const exampleImage = (id: string): ImageKey =>
  (({ ab: 'zahlenschloss', aba: 'lupe', rand: 'hunde', paar: 'socken', oder: 'zaehler', folge: 'perlen', hinten: 'fernglas' }) as const)[id as 'ab'] ?? 'labyrinth';
