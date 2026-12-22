/**
 * Bildkacheln mit Alltagsbezug (docs/BILDER.md, Abschnitt „binaer-rechnen“).
 * Fehlt ein Foto, zeichnet die Kachel eine Ersatzgrafik. Bits, Kreis, Tafeln
 * und Rechnungen bleiben immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  kilometer: 'kilometerzaehler.webp',
  uhr: 'wanduhr.webp',
  zaehlwerk: 'zaehlwerk.webp',
  rechner: 'taschenrechner.webp',
  thermo: 'thermometer.webp',
  konto: 'kontoauszug.webp',
  aufzug: 'aufzugtasten.webp',
  abakus: 'abakus.webp',
  sparschwein: 'sparschwein.webp',
  speicher: 'speicherriegel.webp',
  heft: 'rechenheft.webp',
  prozessor: 'prozessor.webp',
  papier: 'papier-gefaltet.webp',
  punkte: 'punktezaehler.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Höhe der Bildunterschrift bei der Breite `w` (höchstens drei Zeilen). */
export function captionHeight(v: View, caption: string, w: number): number {
  return caption ? Math.min(3, wrap(v, caption, w - 4, 12).length) * 16 + 6 : 0;
}

/** Kachel mit Foto oder Ersatzgrafik und kurzer Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption: string): void {
  if (r.w < 48 || r.h < 40) return;
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length * 16 + (capLines.length ? 6 : 0);
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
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
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/** Zwei bis drei Kacheln nebeneinander. */
export function drawTileRow(v: View, r: Rect, items: readonly [ImageKey, string][]): void {
  const gap = 10;
  const w = (r.w - gap * (items.length - 1)) / items.length;
  items.forEach(([key, cap], i) => drawTile(v, { x: r.x + i * (w + gap), y: r.y, w, h: r.h }, key, cap));
}

/** Ersatzgrafiken, auf 160 × 120 entworfen. */
function drawFallback(v: View, r: Rect, key: ImageKey): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  const fill = (i: number, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a);
  const grey = withAlpha(th.text, 0.14);
  const paint = (f?: string) => {
    if (f) {
      g.fillStyle = f;
      g.fill();
    }
    g.stroke();
  };
  const box = (x: number, y: number, w: number, h: number, rad = 4, f?: string) => {
    roundRect(g, x, y, w, h, rad);
    paint(f);
  };
  const disc = (x: number, y: number, rad: number, f?: string) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    paint(f);
  };
  const path = (pts: [number, number][], f?: string, close = false) => {
    g.beginPath();
    pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
    if (close) g.closePath();
    paint(f);
  };
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2;
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  switch (key) {
    case 'kilometer':
      box(12, 34, 136, 52, 10, grey);
      for (let i = 0; i < 6; i++) box(20 + i * 21, 44, 18, 32, 3, i === 5 ? fill(3, 0.6) : fill(0, 0.2));
      for (let i = 0; i < 6; i++) path([[24 + i * 21, 60], [34 + i * 21, 60]]);
      break;
    case 'uhr':
      disc(80, 60, 46, grey);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        path([[80 + 38 * Math.cos(a), 60 + 38 * Math.sin(a)], [80 + 43 * Math.cos(a), 60 + 43 * Math.sin(a)]]);
      }
      path([[80, 60], [80, 28]]);
      path([[80, 60], [102, 72]]);
      break;
    case 'zaehlwerk':
      box(36, 36, 88, 66, 18, grey);
      box(48, 52, 64, 30, 4, fill(0, 0.2));
      for (let i = 1; i < 4; i++) path([[48 + i * 16, 52], [48 + i * 16, 82]]);
      disc(80, 20, 12);
      box(124, 58, 12, 20, 3, fill(3, 0.5));
      break;
    case 'rechner':
      box(48, 6, 64, 108, 8, grey);
      box(56, 14, 48, 22, 3, fill(2, 0.35));
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) box(56 + x * 12.5, 44 + y * 16, 9, 11, 2, x === 3 ? fill(3, 0.6) : undefined);
      break;
    case 'thermo':
      box(70, 8, 20, 84, 10, grey);
      disc(80, 98, 17, fill(1, 0.75));
      box(76, 52, 8, 40, 3, fill(1, 0.75));
      for (let i = 0; i < 7; i++) path([[92, 18 + i * 11], [100, 18 + i * 11]]);
      break;
    case 'konto':
      box(36, 6, 88, 108, 3, grey);
      for (let i = 0; i < 7; i++) {
        path([[46, 24 + i * 12], [86, 24 + i * 12]]);
        path([[102, 24 + i * 12], [114, 24 + i * 12]]);
      }
      path([[96, 108], [106, 108]]);
      break;
    case 'aufzug':
      box(52, 8, 56, 104, 6, grey);
      disc(80, 40, 17, fill(3, 0.5));
      disc(80, 80, 17);
      path([[80, 31], [72, 46], [88, 46]], undefined, true);
      path([[80, 89], [72, 74], [88, 74]], undefined, true);
      break;
    case 'abakus':
      box(18, 14, 124, 92, 5);
      for (const [y, k] of [[34, 4], [60, 6], [86, 3]] as const) {
        path([[18, y], [142, y]]);
        for (let i = 0; i < 10; i++) disc(i < k ? 28 + i * 10 : 40 + i * 10, y, 5, fill(i < 5 ? 3 : 0, 0.7));
      }
      break;
    case 'sparschwein':
      disc(76, 62, 40, fill(1, 0.45));
      box(108, 52, 24, 20, 8, fill(1, 0.45));
      path([[62, 24], [90, 24]]);
      path([[92, 34], [104, 16], [112, 36]], fill(1, 0.45), true);
      for (const x of [52, 92]) box(x, 96, 14, 18, 3, fill(1, 0.45));
      disc(108, 52, 2.5);
      break;
    case 'speicher':
      box(8, 40, 144, 36, 3, fill(2, 0.4));
      for (let i = 0; i < 6; i++) box(16 + i * 22, 46, 18, 22, 2, withAlpha(th.text, 0.6));
      for (let i = 0; i < 34; i++) g.fillRect(12 + i * 4, 76, 2, 8);
      break;
    case 'heft':
      box(34, 8, 92, 104, 3, grey);
      for (let y = 20; y < 108; y += 11) path([[34, y], [126, y]]);
      for (let x = 46; x < 126; x += 11) path([[x, 8], [x, 112]]);
      break;
    case 'prozessor':
      box(42, 22, 76, 76, 6, grey);
      box(60, 40, 40, 40, 3, withAlpha(th.text, 0.55));
      for (let i = 0; i < 7; i++) {
        const k = 48 + i * 10.6;
        path([[k, 22], [k, 10]]);
        path([[k, 98], [k, 110]]);
        path([[42, k - 14], [30, k - 14]]);
        path([[118, k - 14], [130, k - 14]]);
      }
      break;
    case 'papier':
      path([[20, 96], [78, 96], [78, 20], [20, 40]], fill(0, 0.18), true);
      path([[78, 96], [140, 96], [140, 40], [78, 20]], grey, true);
      path([[78, 20], [78, 96]]);
      break;
    case 'punkte':
      box(20, 24, 120, 76, 8, grey);
      box(30, 36, 100, 34, 4, withAlpha(th.text, 0.6));
      for (let i = 0; i < 4; i++) box(40 + i * 22, 42, 14, 22, 2, fill(3, 0.8));
      disc(60, 86, 6, fill(1, 0.6));
      disc(100, 86, 6, fill(2, 0.6));
      break;
  }
  g.restore();
}
