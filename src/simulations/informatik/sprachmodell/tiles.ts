/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „sprachmodell“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Wortkarten, Tabellen, Balken und
 * das Glücksrad mit den Anteilen sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  papagei: 'papagei.webp',
  wuerfel: 'spielwuerfel.webp',
  steine: 'buchstabensteine.webp',
  kuehlschrank: 'kuehlschrank.webp',
  handy: 'handy.webp',
  laptop: 'laptop.webp',
  server: 'server.webp',
  buch: 'buch.webp',
  zettel: 'zettel.webp',
  kartei: 'karteikasten.webp',
  karten: 'wortkarten-stapel.webp',
  thermometer: 'thermometer.webp',
  sonne: 'sonne.webp',
  wolke: 'regenwolke.webp',
  messbecher: 'messbecher.webp',
  topf: 'kochtopf.webp',
  delfin: 'delfin.webp',
  fisch: 'fisch.webp',
  frosch: 'frosch.webp',
  rad: 'gluecksrad.webp',
  kochbuch: 'kochbuch.webp',
  maerchenbuch: 'maerchenbuch.webp',
  wetterkarte: 'wetterkarte.webp',
  magnete: 'magnetbuchstaben.webp',
  tastatur: 'handytastatur.webp',
  wortkarten: 'wortkarten.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Unterschrift. */
export interface Tile {
  key: ImageKey;
  caption?: string;
}

/** Kachel mit Foto oder Ersatzgrafik und optionaler Unterschrift unter dem Bild. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption?: string): void {
  if (r.w < 30 || r.h < 30) return;
  const g = v.g;
  const th = v.th;
  const capH = caption && r.h >= 70 ? 17 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: r.h - capH };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 8) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  if (capH) text(v, caption!, r.x + r.w / 2, r.y + r.h - 4, { size: 12, color: th.muted, align: 'center', max: r.w });
}

/** Kacheln nebeneinander in einem Bereich; bei zu wenig Platz bleibt er leer. */
export function drawTiles(v: View, area: Rect, keys: readonly Tile[]): void {
  if (area.h < 56 || area.w < 56 || !keys.length) return;
  const h = Math.min(220, area.h);
  const gap = 10;
  const n = Math.min(keys.length, Math.max(1, Math.floor((area.w + gap) / (90 + gap))));
  const w = Math.min(h * 1.6, (area.w - gap * (n - 1)) / n);
  let x = area.x + (area.w - (w * n + gap * (n - 1))) / 2;
  const y = area.y + (area.h - h) / 2;
  for (const k of keys.slice(0, n)) {
    drawTile(v, { x, y, w, h }, k.key, k.caption);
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
  const fill = (i: number, a = 0.45) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a);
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
  const oval = (x: number, y: number, rx: number, ry: number, c?: string) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    paint(c);
  };
  const path = (pts: [number, number][], c?: string, close = false) => {
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    if (close) g.closePath();
    paint(c);
  };
  const lines = (x: number, y: number, w: number, n: number, gap = 9) => {
    for (let i = 0; i < n; i++) path([[x, y + i * gap], [x + w - (i % 2) * 8, y + i * gap]]);
  };
  const bookShape = (c: string) => {
    path([[18, 30], [78, 40], [78, 104], [18, 92]], c, true);
    path([[142, 30], [82, 40], [82, 104], [142, 92]], c, true);
    lines(28, 48, 40, 5);
    lines(92, 48, 40, 5);
  };
  switch (key) {
    case 'papagei':
      oval(80, 68, 24, 34, fill(1, 0.6));
      disc(80, 36, 18, fill(3, 0.6));
      path([[94, 34], [112, 42], [94, 46]], fill(5, 0.7), true);
      disc(84, 32, 3, th.text);
      path([[72, 100], [62, 116], [84, 100]], fill(0, 0.5), true);
      path([[30, 104], [130, 104]]);
      break;
    case 'wuerfel': {
      box(46, 30, 68, 68, 12, fill(0, 0.12));
      for (const [x, y] of [[62, 46], [98, 46], [80, 64], [62, 82], [98, 82]] as const) disc(x, y, 5, th.text);
      break;
    }
    case 'steine':
      for (const [x, y, ch] of [[24, 40, 'A'], [66, 24, 'B'], [108, 42, 'C'], [42, 72, 'D'], [88, 68, 'E']] as const) {
        box(x, y, 30, 30, 4, fill(3, 0.45));
        g.fillStyle = th.text;
        g.font = `700 18px ${th.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(ch, x + 15, y + 16);
      }
      break;
    case 'kuehlschrank':
      box(48, 8, 64, 104, 6, fill(5, 0.25));
      path([[48, 44], [112, 44]]);
      path([[58, 20], [58, 34]]);
      path([[58, 54], [58, 74]]);
      for (const [x, y, i] of [[70, 62, 1], [86, 56, 2], [78, 82, 3]] as const) box(x, y, 18, 10, 2, fill(i, 0.65));
      break;
    case 'handy':
    case 'tastatur':
      box(52, 6, 56, 108, 9, fill(5, 0.2));
      box(58, 18, 44, 40, 3);
      lines(62, 28, 34, 3);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) box(58 + i * 9, 68 + row * 10, 7, 8, 1.5, fill(0, 0.3));
      if (key === 'tastatur') for (let i = 0; i < 3; i++) box(58 + i * 15, 60, 13, 6, 2, fill(2, 0.6));
      break;
    case 'laptop':
      box(36, 24, 88, 60, 4, fill(0, 0.25));
      path([[24, 92], [136, 92], [146, 102], [14, 102]], fill(5, 0.3), true);
      lines(46, 38, 60, 4, 10);
      break;
    case 'server':
      box(46, 8, 68, 104, 4, fill(5, 0.3));
      for (let i = 0; i < 6; i++) {
        box(52, 16 + i * 15, 56, 11, 2, fill(0, 0.2));
        disc(100, 21.5 + i * 15, 2, fill(2, 0.9));
      }
      break;
    case 'buch':
      bookShape(fill(0, 0.18));
      break;
    case 'kochbuch':
      bookShape(fill(3, 0.22));
      oval(46, 100, 16, 8, fill(1, 0.45));
      break;
    case 'maerchenbuch':
      bookShape(fill(4, 0.2));
      path([[108, 28], [112, 12], [118, 22], [124, 10], [128, 22], [134, 14], [132, 30]], fill(3, 0.7), true);
      break;
    case 'zettel':
      path([[36, 16], [124, 24], [116, 106], [30, 98]], fill(3, 0.18), true);
      lines(46, 40, 62, 5, 12);
      break;
    case 'kartei':
      box(30, 58, 100, 52, 4, fill(3, 0.4));
      for (let i = 0; i < 4; i++) box(40 + i * 8, 24 + i * 9, 74, 40, 2, i % 2 ? fill(0, 0.18) : withAlpha(th.bg, 0.9));
      box(30, 70, 100, 40, 4, fill(3, 0.4));
      box(62, 82, 36, 14, 2, th.bg);
      break;
    case 'karten':
    case 'wortkarten':
      for (let i = 0; i < 4; i++) {
        box(22 + i * 24, 30 + (i % 2) * 14, 48, 60, 5, fill((i * 2) % 6, 0.25));
        lines(30 + i * 24, 52 + (i % 2) * 14, 28, 2);
      }
      break;
    case 'thermometer':
      box(72, 10, 16, 80, 8, fill(5, 0.15));
      disc(80, 98, 14, fill(1, 0.75));
      path([[80, 90], [80, 40]]);
      for (let i = 0; i < 6; i++) path([[92, 20 + i * 12], [102, 20 + i * 12]]);
      break;
    case 'sonne':
      disc(80, 60, 26, fill(3, 0.75));
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        path([[80 + 34 * Math.cos(a), 60 + 34 * Math.sin(a)], [80 + 48 * Math.cos(a), 60 + 48 * Math.sin(a)]]);
      }
      break;
    case 'wolke':
      oval(68, 52, 26, 22, fill(5, 0.35));
      oval(98, 58, 28, 20, fill(5, 0.35));
      oval(78, 64, 40, 17, fill(5, 0.45));
      for (const x of [58, 80, 102]) path([[x, 88], [x - 6, 102]]);
      break;
    case 'messbecher':
      path([[52, 22], [108, 22], [100, 104], [60, 104]], fill(0, 0.18), true);
      path([[108, 34], [126, 44], [108, 66]]);
      for (let i = 0; i < 5; i++) path([[64, 40 + i * 13], [80, 40 + i * 13]]);
      break;
    case 'topf':
      box(36, 48, 88, 56, 6, fill(5, 0.4));
      box(30, 40, 100, 10, 4, fill(5, 0.55));
      path([[36, 60], [18, 56], [18, 68], [36, 70]], fill(5, 0.3), true);
      path([[124, 60], [142, 56], [142, 68], [124, 70]], fill(5, 0.3), true);
      for (const x of [62, 80, 98]) path([[x, 32], [x - 6, 22], [x + 4, 12]]);
      break;
    case 'delfin':
      g.beginPath();
      g.moveTo(20, 84);
      g.bezierCurveTo(38, 30, 98, 24, 132, 52);
      g.lineTo(148, 56);
      g.lineTo(132, 64);
      g.bezierCurveTo(100, 58, 70, 66, 50, 90);
      g.closePath();
      paint(fill(0, 0.4));
      path([[70, 40], [78, 20], [90, 36]], fill(0, 0.4), true);
      disc(120, 52, 3, th.text);
      path([[10, 104], [40, 96], [70, 106], [100, 96], [130, 106], [152, 98]]);
      break;
    case 'fisch':
      oval(74, 60, 46, 24, fill(3, 0.5));
      path([[116, 60], [146, 40], [146, 80]], fill(3, 0.5), true);
      disc(48, 52, 4, th.text);
      path([[64, 40], [72, 26], [90, 38]], fill(1, 0.4), true);
      break;
    case 'frosch':
      oval(80, 74, 40, 28, fill(2, 0.55));
      for (const x of [56, 104]) {
        disc(x, 40, 13, fill(2, 0.55));
        disc(x, 40, 4, th.text);
      }
      path([[62, 76], [80, 84], [98, 76]]);
      break;
    case 'rad': {
      const colors = [0, 1, 2, 3, 4, 5];
      colors.forEach((c, i) => {
        g.beginPath();
        g.moveTo(80, 66);
        g.arc(80, 66, 44, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3);
        g.closePath();
        paint(fill(c, 0.55));
      });
      disc(80, 66, 6, th.bg);
      path([[72, 12], [88, 12], [80, 28]], th.text, true);
      break;
    }
    case 'wetterkarte':
      box(18, 16, 124, 88, 6, fill(0, 0.14));
      path([[30, 66], [52, 40], [80, 48], [100, 32], [132, 56], [118, 88], [72, 94], [44, 88]], fill(2, 0.3), true);
      disc(62, 58, 9, fill(3, 0.8));
      oval(102, 66, 16, 10, fill(5, 0.6));
      for (const x of [94, 104, 114]) path([[x, 80], [x - 3, 88]]);
      break;
    case 'magnete':
      box(14, 12, 132, 96, 8, fill(5, 0.18));
      for (const [x, y, i, ch] of [[26, 30, 1, 'D'], [60, 44, 2, 'A'], [96, 26, 0, 'S'], [44, 72, 3, 'W'], [100, 66, 4, 'O']] as const) {
        box(x, y, 26, 26, 6, fill(i, 0.6));
        g.fillStyle = th.text;
        g.font = `800 17px ${th.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(ch, x + 13, y + 14);
      }
      break;
  }
  g.restore();
}
