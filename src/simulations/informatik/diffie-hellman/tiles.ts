/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „diffie-hellman“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Farbdosen mit Rezept,
 * Zahlen, Tabellen, Uhr-Kreis und Namensschilder sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  eimer: 'farbeimer.webp',
  dosen: 'farbdosen.webp',
  pinsel: 'pinsel.webp',
  postkarte: 'postkarte.webp',
  umschlag: 'briefumschlag.webp',
  uhr: 'wanduhr.webp',
  lupe: 'lupe.webp',
  zahlen: 'zahlenschloss.webp',
  stoppuhr: 'stoppuhr.webp',
  telefon: 'telefon.webp',
  siegel: 'siegelstempel.webp',
  schloesser: 'offene-schloesser.webp',
  laptop: 'laptop.webp',
  handy: 'handy.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik. */
export function drawTile(v: View, r: Rect, key: ImageKey): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((r.w - 8) / img.naturalWidth, (r.h - 8) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  } else drawFallback(v, r, key);
  g.restore();
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

/**
 * Füllt den freien Platz unter einer Ansicht mit bis zu drei Kacheln; bei
 * weniger als 56 px Höhe bleibt er leer.
 */
export function drawTiles(v: View, area: Rect, keys: readonly ImageKey[]): void {
  if (area.h < 56 || !keys.length) return;
  const h = Math.min(170, area.h);
  const gap = 10;
  const wMax = h * 1.45;
  const n = Math.min(keys.length, Math.max(1, Math.floor((area.w + gap) / (Math.min(wMax, 110) + gap))));
  const w = Math.min(wMax, (area.w - gap * (n - 1)) / n);
  let x = area.x + (area.w - (w * n + gap * (n - 1))) / 2;
  const y = area.y + (area.h - h) / 2;
  for (const key of keys.slice(0, n)) {
    drawTile(v, { x, y, w, h }, key);
    x += w + gap;
  }
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken auf 160 × 120                                        */
/* ------------------------------------------------------------------ */

function drawFallback(v: View, r: Rect, key: ImageKey): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = withAlpha(th.text, 0.65);
  const fill = (i: number, a = 0.4) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a);
  const paint = (c?: string) => {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    g.stroke();
  };
  const box = (x: number, y: number, w: number, h: number, rad = 3, c?: string) => {
    roundRect(g, x, y, w, h, rad);
    paint(c);
  };
  const disc = (x: number, y: number, rad: number, c?: string) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    paint(c);
  };
  const path = (pts: [number, number][], c?: string, close = false) => {
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    if (close) g.closePath();
    paint(c);
  };
  const ellipse = (x: number, y: number, rx: number, ry: number, c?: string) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    paint(c);
  };
  const can = (x: number, y: number, w: number, h: number, c: string) => {
    box(x, y, w, h, 4, withAlpha(th.text, 0.1));
    box(x, y + h * 0.3, w, h * 0.45, 0, c);
    ellipse(x + w / 2, y, w / 2, w * 0.14, c);
  };
  const phone = (x: number, y: number) => {
    box(x, y, 34, 62, 7, fill(0, 0.25));
    box(x + 4, y + 8, 26, 42, 2, fill(4, 0.2));
    disc(x + 17, y + 56, 3);
  };
  switch (key) {
    case 'eimer':
      path([[46, 40], [58, 108], [102, 108], [114, 40]], fill(3, 0.45), true);
      ellipse(80, 40, 34, 10, fill(3, 0.7));
      g.beginPath();
      g.arc(80, 40, 34, Math.PI, 0);
      g.stroke();
      break;
    case 'dosen':
      can(18, 52, 36, 54, fill(3, 0.8));
      can(62, 40, 36, 66, fill(1, 0.8));
      can(106, 56, 36, 50, fill(0, 0.8));
      break;
    case 'pinsel':
      box(66, 10, 14, 52, 6, fill(3, 0.45));
      box(60, 60, 26, 16, 2, withAlpha(th.text, 0.14));
      path([[62, 76], [84, 76], [82, 108], [70, 112], [66, 96]], fill(1, 0.7), true);
      path([[100, 110], [130, 96], [142, 104]], undefined);
      break;
    case 'postkarte':
      box(18, 28, 124, 74, 4, withAlpha(th.text, 0.06));
      path([[80, 36], [80, 94]]);
      box(114, 36, 20, 24, 1, fill(2, 0.5));
      for (const y of [46, 58, 70]) path([[28, y], [70, y]]);
      for (const y of [74, 86]) path([[90, y], [132, y]]);
      break;
    case 'umschlag':
      box(22, 34, 116, 68, 4, fill(3, 0.25));
      path([[22, 36], [80, 76], [138, 36]]);
      disc(80, 76, 8, fill(1, 0.7));
      break;
    case 'uhr':
      disc(80, 60, 52, fill(0, 0.14));
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        path([[80 + 45 * Math.cos(a), 60 + 45 * Math.sin(a)], [80 + 51 * Math.cos(a), 60 + 51 * Math.sin(a)]]);
      }
      path([[80, 60], [106, 60]]);
      path([[80, 60], [80, 22]]);
      disc(80, 60, 4, fill(1, 0.8));
      break;
    case 'lupe':
      disc(68, 52, 34, fill(0, 0.18));
      g.lineWidth = 9;
      path([[94, 78], [126, 108]]);
      break;
    case 'zahlen':
      g.lineWidth = 6;
      g.beginPath();
      g.arc(80, 48, 24, Math.PI, 0);
      g.stroke();
      g.lineWidth = 2;
      box(44, 48, 72, 56, 8, fill(3, 0.45));
      for (let i = 0; i < 4; i++) box(52 + i * 15, 66, 12, 22, 2, withAlpha(th.text, 0.1));
      break;
    case 'stoppuhr':
      disc(80, 66, 42, fill(0, 0.18));
      box(72, 12, 16, 12, 2, fill(1, 0.6));
      path([[80, 66], [104, 46]]);
      path([[80, 26], [80, 36]]);
      break;
    case 'telefon':
      box(34, 66, 92, 40, 10, fill(1, 0.35));
      for (let i = 0; i < 6; i++) disc(66 + (i % 3) * 14, 80 + Math.floor(i / 3) * 14, 4, withAlpha(th.text, 0.15));
      g.lineWidth = 12;
      g.strokeStyle = fill(1, 0.8);
      g.beginPath();
      g.moveTo(30, 54);
      g.quadraticCurveTo(80, 12, 130, 54);
      g.stroke();
      break;
    case 'siegel':
      box(10, 62, 92, 44, 3, withAlpha(th.text, 0.1));
      disc(56, 78, 18, fill(1, 0.7));
      path([[50, 78], [55, 83], [63, 73]]);
      box(112, 20, 18, 46, 7, fill(3, 0.5));
      box(104, 66, 34, 14, 3, fill(3, 0.3));
      break;
    case 'schloesser':
      for (const [x, y] of [[36, 66], [80, 54], [124, 66]] as const) {
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(x - 11, y);
        g.lineTo(x - 11, y - 14);
        g.arc(x, y - 14, 11, Math.PI, -0.2);
        g.stroke();
        g.lineWidth = 2;
        box(x - 17, y, 34, 28, 4, fill(3, 0.45));
        disc(x, y + 13, 3, withAlpha(th.text, 0.2));
      }
      break;
    case 'laptop':
      box(36, 24, 88, 58, 4, fill(0, 0.25));
      path([[22, 96], [138, 96], [124, 82], [36, 82]], withAlpha(th.text, 0.12), true);
      break;
    default:
      phone(63, 28);
  }
  g.restore();
}
