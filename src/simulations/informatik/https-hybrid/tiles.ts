/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „https-hybrid“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Schlüssel, Bytes, Tabellen,
 * Diagramme und Namensschilder sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  laptop: 'laptop.webp',
  handy: 'handy.webp',
  server: 'server.webp',
  router: 'heimrouter.webp',
  netz: 'netzrouter.webp',
  kiste: 'kiste-mit-schloss.webp',
  schloesser: 'offene-schloesser.webp',
  ausweis: 'ausweiskarte.webp',
  umschlag: 'briefumschlag.webp',
  bund: 'schluesselbund-gross.webp',
  siegel: 'siegelstempel.webp',
  lupe: 'lupe.webp',
  zahlen: 'zahlenschloss.webp',
  stoppuhr: 'stoppuhr.webp',
  kabel: 'netzwerkkabel.webp',
  briefkasten: 'briefkasten.webp',
  tresor: 'tresor.webp',
  schachtel: 'schluessel-schachtel.webp',
  schloss: 'vorhaengeschloss.webp',
  postkarte: 'postkarte.webp',
  schrank: 'serverschrank.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik. */
export function drawTile(v: View, r: Rect, key: ImageKey): void {
  if (r.w < 30 || r.h < 24) return;
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((r.w - 6) / img.naturalWidth, (r.h - 6) / img.naturalHeight);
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
 * Füllt eine freie Fläche mit Kacheln (bis zu vier); bei weniger als 56 px
 * Höhe bleibt sie leer.
 */
export function drawTiles(v: View, area: Rect, keys: readonly ImageKey[], maxH = 190): void {
  if (area.h < 56 || !keys.length) return;
  const gap = 10;
  const h = Math.min(maxH, area.h);
  const n = Math.min(keys.length, Math.max(1, Math.floor((area.w + gap) / (110 + gap))));
  const w = Math.min(h * 1.5, (area.w - gap * (n - 1)) / n);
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
  const tint = (i: number, a = 0.4) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a);
  const soft = (a = 0.12) => withAlpha(th.text, a);
  const paint = (c?: string) => {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    g.stroke();
  };
  const box = (x: number, y: number, w: number, h: number, c?: string, rad = 3) => {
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
  const lock = (x: number, y: number, w: number, open = false) => {
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(x - w * 0.28, y);
    g.lineTo(x - w * 0.28, y - w * 0.22);
    g.arc(x, y - w * 0.22, w * 0.28, Math.PI, 0);
    g.lineTo(x + w * 0.28, open ? y - w * 0.22 : y);
    g.stroke();
    g.lineWidth = 2;
    box(x - w / 2, y, w, w * 0.75, tint(3, 0.5), 5);
    disc(x, y + w * 0.34, w * 0.08, soft(0.2));
  };
  const key_ = (x: number, y: number, len: number) => {
    disc(x, y, 9, tint(3, 0.55));
    g.lineWidth = 4;
    path([[x + 9, y], [x + len, y]]);
    path([[x + len - 4, y], [x + len - 4, y + 9]]);
    path([[x + len - 14, y], [x + len - 14, y + 7]]);
    g.lineWidth = 2;
  };
  switch (key) {
    case 'laptop':
      box(36, 24, 88, 58, tint(0, 0.25), 4);
      path([[22, 96], [138, 96], [124, 82], [36, 82]], soft(), true);
      break;
    case 'handy':
      box(58, 14, 44, 92, tint(0, 0.25), 8);
      box(63, 24, 34, 66, tint(4, 0.2), 2);
      disc(80, 98, 3);
      break;
    case 'server':
      box(52, 14, 56, 92, soft(), 5);
      for (const y of [24, 44, 64]) {
        box(58, y, 44, 14, tint(0, 0.25));
        disc(96, y + 7, 2.5, tint(2, 1));
      }
      break;
    case 'schrank':
      box(34, 8, 92, 104, soft(), 4);
      for (let i = 0; i < 6; i++) {
        box(42, 16 + i * 15, 76, 11, tint(0, 0.22), 2);
        disc(110, 21.5 + i * 15, 2, tint(2, 1));
      }
      break;
    case 'router':
      box(34, 68, 92, 28, tint(0, 0.3), 6);
      for (const x of [48, 112]) path([[x, 68], [x, 34]]);
      for (const x of [56, 70, 84]) disc(x, 82, 3, tint(2, 1));
      g.beginPath();
      g.arc(80, 42, 14, Math.PI * 1.2, Math.PI * 1.8);
      g.stroke();
      g.beginPath();
      g.arc(80, 42, 24, Math.PI * 1.25, Math.PI * 1.75);
      g.stroke();
      break;
    case 'netz':
      box(24, 50, 112, 34, soft(), 5);
      for (let i = 0; i < 6; i++) box(34 + i * 16, 60, 11, 12, tint(0, 0.3), 1);
      path([[40, 84], [40, 100], [20, 100]]);
      path([[120, 84], [120, 100], [142, 100]]);
      break;
    case 'kiste':
      box(34, 50, 92, 52, tint(3, 0.35), 4);
      box(30, 40, 100, 14, tint(3, 0.55), 4);
      lock(80, 64, 26);
      break;
    case 'schloesser':
      lock(34, 62, 30, true);
      lock(80, 52, 30, true);
      lock(126, 62, 30, true);
      break;
    case 'ausweis':
      box(26, 30, 108, 66, tint(0, 0.14), 6);
      disc(52, 56, 11, soft(0.2));
      box(36, 72, 32, 16, soft(0.2), 8);
      for (const y of [46, 60, 74]) path([[80, y], [122, y]]);
      break;
    case 'umschlag':
      box(22, 34, 116, 68, tint(3, 0.25), 4);
      path([[22, 36], [80, 76], [138, 36]]);
      disc(80, 76, 8, tint(1, 0.7));
      break;
    case 'bund':
      disc(40, 44, 20);
      key_(52, 56, 62);
      key_(48, 70, 52);
      key_(56, 42, 56);
      break;
    case 'siegel':
      box(10, 62, 92, 44, soft(), 3);
      disc(56, 78, 18, tint(1, 0.7));
      path([[50, 78], [55, 83], [63, 73]]);
      box(112, 20, 18, 46, tint(3, 0.5), 7);
      box(104, 66, 34, 14, tint(3, 0.3), 3);
      break;
    case 'lupe':
      disc(68, 52, 34, tint(0, 0.18));
      g.lineWidth = 9;
      path([[94, 78], [126, 108]]);
      break;
    case 'zahlen':
      g.lineWidth = 6;
      g.beginPath();
      g.arc(80, 48, 24, Math.PI, 0);
      g.stroke();
      g.lineWidth = 2;
      box(44, 48, 72, 56, tint(3, 0.45), 8);
      for (let i = 0; i < 4; i++) box(52 + i * 15, 66, 12, 22, soft(), 2);
      break;
    case 'stoppuhr':
      disc(80, 66, 42, tint(0, 0.18));
      box(72, 12, 16, 12, tint(1, 0.6), 2);
      path([[80, 66], [104, 46]]);
      path([[80, 26], [80, 36]]);
      break;
    case 'kabel':
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(30, 90);
      g.bezierCurveTo(40, 20, 120, 110, 130, 34);
      g.stroke();
      g.lineWidth = 2;
      box(16, 84, 26, 22, tint(0, 0.4), 3);
      box(118, 14, 26, 22, tint(0, 0.4), 3);
      break;
    case 'briefkasten':
      box(40, 34, 80, 64, tint(3, 0.45), 10);
      box(52, 46, 56, 8, soft(0.3), 2);
      box(58, 64, 44, 24, soft(), 2);
      path([[80, 98], [80, 114]]);
      break;
    case 'tresor':
      box(36, 18, 88, 88, soft(0.18), 8);
      box(46, 28, 68, 68, tint(0, 0.2), 4);
      disc(74, 62, 18, soft(0.2));
      disc(74, 62, 5, soft(0.4));
      box(100, 52, 6, 22, soft(0.4), 2);
      path([[46, 106], [46, 114]]);
      path([[114, 106], [114, 114]]);
      break;
    case 'schachtel':
      box(30, 54, 100, 50, tint(3, 0.28), 4);
      path([[30, 54], [50, 24], [150, 24], [130, 54]], tint(3, 0.45), true);
      key_(52, 79, 52);
      lock(122, 76, 22);
      break;
    case 'schloss':
      lock(80, 54, 60);
      break;
    case 'postkarte':
      box(18, 28, 124, 74, soft(0.06), 4);
      path([[80, 36], [80, 94]]);
      box(114, 36, 20, 24, tint(2, 0.5), 1);
      for (const y of [46, 58, 70]) path([[28, y], [70, y]]);
      for (const y of [74, 86]) path([[90, y], [132, y]]);
      break;
  }
  g.restore();
}
