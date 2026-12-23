/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „passwoerter“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Zahlen, Zahlenräder, Zeitstrahl,
 * Tabellen und Abläufe sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  zahlen: 'zahlenschloss.webp',
  rad: 'fahrradschloss.webp',
  tresor: 'tresor.webp',
  uhr: 'stoppuhr.webp',
  server: 'server.webp',
  laptop: 'laptop.webp',
  zettel: 'monitor-zettel.webp',
  notiz: 'zettel.webp',
  buch: 'woerterbuch.webp',
  wuerfel: 'spielwuerfel.webp',
  bund: 'schluesselbund.webp',
  hausschluessel: 'hausschluessel.webp',
  tuer: 'haustuer.webp',
  handy: 'handy.webp',
  tasten: 'tastenschloss.webp',
  karte: 'chipkarte.webp',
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
 * Füllt den freien Platz unter einer Ansicht mit Kacheln; bei weniger als
 * 56 px Höhe bleibt er leer.
 */
export function drawTiles(v: View, area: Rect, keys: readonly ImageKey[]): void {
  if (area.h < 56 || !keys.length) return;
  const h = Math.min(230, area.h);
  const gap = 10;
  const wMax = h * 1.45;
  const n = Math.min(keys.length, Math.max(1, Math.floor((area.w + gap) / (Math.min(wMax, 100) + gap))));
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
  const shackle = (x: number, y: number, rad: number, w = 6) => {
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x - rad, y + rad);
    g.arc(x, y, rad, Math.PI, 0);
    g.lineTo(x + rad, y + rad);
    g.stroke();
    g.lineWidth = 2;
  };
  const key1 = (x: number, y: number) => {
    disc(x, y, 14, fill(3, 0.45));
    disc(x, y, 5);
    g.lineWidth = 6;
    path([[x + 14, y], [x + 68, y]]);
    path([[x + 52, y], [x + 52, y + 12]]);
    path([[x + 66, y], [x + 66, y + 10]]);
    g.lineWidth = 2;
  };
  switch (key) {
    case 'zahlen':
      shackle(80, 32, 22);
      box(44, 50, 72, 56, 8, fill(3, 0.45));
      for (let i = 0; i < 4; i++) box(52 + i * 15, 66, 12, 22, 2, withAlpha(th.text, 0.1));
      break;
    case 'rad':
      g.lineWidth = 8;
      for (let i = 0; i < 3; i++) disc(60 + i * 20, 46, 30);
      g.lineWidth = 2;
      box(54, 74, 52, 28, 6, fill(1, 0.45));
      for (let i = 0; i < 4; i++) box(60 + i * 11, 80, 8, 16, 1, withAlpha(th.text, 0.1));
      break;
    case 'tresor':
      box(34, 16, 92, 90, 6, fill(0, 0.3));
      box(44, 26, 72, 70, 4, fill(0, 0.2));
      disc(80, 61, 17, withAlpha(th.text, 0.1));
      path([[80, 44], [80, 78]]);
      path([[63, 61], [97, 61]]);
      path([[44, 106], [44, 114]]);
      path([[116, 106], [116, 114]]);
      break;
    case 'uhr':
      disc(80, 66, 42, fill(0, 0.18));
      box(72, 12, 16, 12, 2, fill(1, 0.6));
      path([[80, 66], [104, 46]]);
      path([[80, 26], [80, 36]]);
      break;
    case 'server':
      for (let i = 0; i < 4; i++) {
        box(46, 14 + i * 24, 68, 20, 3, fill(0, 0.25));
        disc(58, 24 + i * 24, 3, fill(2, 0.9));
        path([[74, 24 + i * 24], [104, 24 + i * 24]]);
      }
      break;
    case 'laptop':
      box(36, 24, 88, 58, 4, fill(0, 0.25));
      path([[22, 96], [138, 96], [124, 82], [36, 82]], withAlpha(th.text, 0.12), true);
      break;
    case 'zettel':
      box(30, 16, 100, 70, 4, fill(0, 0.2));
      path([[80, 86], [80, 100]]);
      path([[56, 104], [104, 104]]);
      box(92, 50, 34, 34, 1, fill(3, 0.85));
      for (const y of [60, 68, 76]) path([[98, y], [120, y]]);
      break;
    case 'notiz':
      box(46, 14, 68, 92, 3, fill(3, 0.2));
      for (const y of [34, 48, 62, 76, 90]) path([[56, y], [104, y]]);
      break;
    case 'buch':
      path([[80, 34], [30, 24], [30, 94], [80, 104]], fill(0, 0.14), true);
      path([[80, 34], [130, 24], [130, 94], [80, 104]], fill(0, 0.22), true);
      for (const y of [44, 56, 68, 80]) {
        path([[40, y], [70, y + 5]]);
        path([[90, y + 5], [120, y]]);
      }
      break;
    case 'wuerfel':
      box(46, 28, 68, 68, 12, fill(1, 0.18));
      for (const [x, y] of [[62, 44], [98, 44], [80, 62], [62, 80], [98, 80]] as const) disc(x, y, 5, withAlpha(th.text, 0.75));
      break;
    case 'bund':
      disc(52, 40, 22);
      for (let i = 0; i < 3; i++) {
        g.save();
        g.translate(62, 56);
        g.rotate(0.25 + i * 0.4);
        g.lineWidth = 6;
        path([[0, 0], [52, 0]]);
        path([[40, 0], [40, 10]]);
        path([[52, 0], [52, 10]]);
        g.restore();
      }
      break;
    case 'hausschluessel':
      key1(48, 56);
      break;
    case 'tuer':
      box(50, 8, 60, 106, 3, fill(3, 0.35));
      box(58, 18, 44, 36, 2, fill(0, 0.2));
      disc(100, 66, 4, fill(3, 0.9));
      path([[36, 114], [124, 114]]);
      break;
    case 'handy':
      box(60, 8, 40, 106, 8, fill(0, 0.25));
      box(65, 18, 30, 82, 3, fill(4, 0.2));
      disc(80, 107, 3);
      break;
    case 'tasten':
      box(44, 12, 72, 96, 8, fill(0, 0.2));
      box(54, 20, 52, 16, 2, fill(2, 0.3));
      for (let i = 0; i < 12; i++) disc(62 + (i % 3) * 18, 48 + Math.floor(i / 3) * 16, 6, withAlpha(th.text, 0.1));
      break;
    default:
      box(26, 30, 108, 70, 8, fill(0, 0.2));
      box(40, 48, 28, 22, 3, fill(3, 0.7));
      path([[40, 84], [110, 84]]);
  }
  g.restore();
}
