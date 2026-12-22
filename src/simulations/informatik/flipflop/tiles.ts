/**
 * Bildkacheln mit Alltagsbezug (docs/BILDER.md, Abschnitt „flipflop“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Gatter, Leitungen,
 * Tafeln, Diagramme und Register bleiben gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  wippschalter: 'wippschalter.webp',
  ruftaster: 'ruftaster.webp',
  klingel: 'klingeltaster.webp',
  wippe: 'wippe.webp',
  drehkreuz: 'drehkreuz.webp',
  quarz: 'quarz.webp',
  ampel: 'ampeltaster.webp',
  riegel: 'speicherriegel.webp',
  dip: 'schalterreihe.webp',
  laufschrift: 'laufschrift.webp',
  stick: 'usbstick.webp',
  stecker: 'netzstecker.webp',
  uhr: 'armbanduhr.webp',
  stift: 'druckkugelschreiber.webp',
  brett: 'steckbrett.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Höhe der Bildunterschrift bei der Breite `w` (höchstens drei Zeilen). */
export function captionHeight(v: View, caption: string, w: number): number {
  if (!caption) return 0;
  return Math.min(3, wrap(v, caption, w - 4, 12).length) * 16 + 6;
}

/** Kachel mit Foto oder Ersatzgrafik und kurzer Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption: string): void {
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
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight);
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

export interface TileItem {
  key: ImageKey;
  caption: string;
}

/** Kacheln nebeneinander in den freien Platz `r` setzen (nichts, wenn zu klein). */
export function tileRow(v: View, r: Rect, items: readonly TileItem[], maxH = 190): void {
  const gap = 10;
  // Weniger Kacheln, bis jede breit genug ist und neben der Unterschrift Platz für das Bild bleibt
  for (let n = items.length; n > 0; n--) {
    const w = Math.min((r.w - (n - 1) * gap) / n, 230);
    const cap = Math.max(...items.slice(0, n).map((it) => captionHeight(v, it.caption, w)));
    const h = Math.min(r.h, maxH, w * 0.85 + cap);
    if (w >= 92 && h - cap >= 48) return place(v, r, items.slice(0, n), w, h, gap);
  }
}

function place(v: View, r: Rect, items: readonly TileItem[], w: number, h: number, gap: number): void {
  const n = items.length;
  const x = r.x + (r.w - n * w - (n - 1) * gap) / 2;
  items.forEach((it, i) => drawTile(v, { x: x + i * (w + gap), y: r.y, w, h }, it.key, it.caption));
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
    case 'wippschalter':
      box(30, 10, 100, 100, 12, grey);
      box(54, 24, 52, 72, 6, th.bg);
      path([[54, 60], [106, 60]]);
      box(58, 28, 44, 30, 4, fill(3, 0.55));
      disc(80, 80, 4, grey);
      break;
    case 'ruftaster':
      box(48, 6, 64, 108, 10, grey);
      disc(80, 46, 19, fill(3, 0.65));
      path([[72, 50], [80, 38], [88, 50]], th.bg, true);
      disc(80, 90, 13, th.bg);
      path([[74, 86], [80, 96], [86, 86]], grey, true);
      break;
    case 'klingel':
      box(50, 16, 60, 90, 10, grey);
      disc(80, 70, 16, th.bg);
      disc(80, 70, 9, fill(1, 0.5));
      box(60, 26, 40, 16, 3, th.bg);
      for (const k of [1, 2]) {
        g.beginPath();
        g.arc(114, 34, 8 * k, -0.9, 0.9);
        g.stroke();
      }
      break;
    case 'wippe':
      path([[62, 100], [80, 66], [98, 100]], grey, true);
      g.lineWidth = 7;
      path([[16, 86], [144, 46]]);
      g.lineWidth = 2;
      disc(30, 71, 10, fill(0, 0.7));
      disc(130, 40, 10, fill(3, 0.7));
      path([[8, 101], [152, 101]]);
      break;
    case 'drehkreuz':
      box(20, 36, 24, 74, 5, grey);
      disc(58, 58, 10, fill(0, 0.6));
      g.lineWidth = 6;
      for (const a of [0.12, 2.2, 4.3]) path([[58, 58], [58 + Math.cos(a) * 62, 58 + Math.sin(a) * 46]]);
      g.lineWidth = 2;
      disc(32, 50, 4, fill(2, 0.8));
      path([[10, 111], [150, 111]]);
      break;
    case 'quarz':
      box(46, 18, 68, 62, 24, grey);
      box(54, 26, 52, 46, 18, th.bg);
      g.beginPath();
      g.moveTo(62, 50);
      for (let i = 0; i < 3; i++) g.quadraticCurveTo(68 + i * 12, i % 2 ? 66 : 34, 74 + i * 12, 50);
      g.stroke();
      box(36, 80, 88, 8, 3, grey);
      path([[60, 88], [60, 112]]);
      path([[100, 88], [100, 112]]);
      break;
    case 'ampel':
      box(70, 4, 20, 112, 4, grey);
      box(46, 36, 68, 60, 10, fill(3, 0.55));
      disc(80, 74, 12, th.bg);
      box(58, 44, 44, 14, 3, th.bg);
      break;
    case 'riegel':
      box(8, 36, 144, 46, 3, fill(2, 0.3));
      for (let i = 0; i < 6; i++) box(18 + i * 22, 45, 16, 24, 2, withAlpha(th.text, 0.55));
      for (let i = 0; i < 27; i++) if (i !== 12) path([[14 + i * 5, 82], [14 + i * 5, 92]]);
      break;
    case 'dip':
      box(14, 30, 132, 60, 6, fill(0, 0.4));
      for (let i = 0; i < 8; i++) {
        box(22 + i * 15, 42, 11, 36, 2, grey);
        box(23 + i * 15, i % 3 === 0 ? 43 : 61, 9, 16, 2, th.bg);
      }
      break;
    case 'laufschrift':
      box(8, 30, 144, 60, 8, withAlpha(th.text, 0.45));
      g.lineWidth = 0.6;
      for (let x = 0; x < 16; x++)
        for (let y = 0; y < 5; y++) disc(20 + x * 8, 42 + y * 9, 2.8, (x + y * 2) % 5 < 2 ? fill(3, 0.95) : th.bg);
      g.lineWidth = 2;
      path([[60, 104], [100, 104]]);
      path([[92, 98], [102, 104], [92, 110]]);
      break;
    case 'stick':
      box(20, 44, 84, 34, 8, fill(0, 0.45));
      box(104, 50, 34, 22, 2, grey);
      box(114, 55, 8, 5, 1, th.bg);
      box(114, 63, 8, 5, 1, th.bg);
      disc(34, 61, 6, th.bg);
      break;
    case 'stecker':
      box(12, 26, 66, 68, 8, grey);
      disc(45, 60, 24, th.bg);
      disc(36, 60, 4, withAlpha(th.text, 0.6));
      disc(54, 60, 4, withAlpha(th.text, 0.6));
      box(104, 40, 34, 40, 8, fill(1, 0.45));
      path([[104, 50], [88, 50]]);
      path([[104, 70], [88, 70]]);
      g.lineWidth = 4;
      path([[138, 60], [156, 60]]);
      break;
    case 'uhr':
      box(62, 4, 36, 32, 4, fill(3, 0.45));
      box(62, 84, 36, 32, 4, fill(3, 0.45));
      disc(80, 60, 34, grey);
      disc(80, 60, 27, th.bg);
      path([[80, 60], [80, 40]]);
      path([[80, 60], [95, 67]]);
      disc(117, 60, 4, grey);
      break;
    case 'stift':
      g.save();
      g.translate(80, 60);
      g.rotate(-0.6);
      box(-60, -9, 100, 18, 7, fill(0, 0.45));
      path([[40, -7], [62, 0], [40, 7]], grey, true);
      box(-74, -5, 14, 10, 2, fill(1, 0.7));
      path([[-48, -13], [-8, -13]]);
      g.restore();
      break;
    default:
      // Steckbrett mit Baustein, Leitungen und Lämpchen
      box(14, 20, 132, 80, 6, grey);
      for (let i = 0; i < 12; i++) for (const y of [30, 40, 82, 92]) g.fillRect(24 + i * 10, y, 2.5, 2.5);
      box(52, 50, 56, 22, 3, withAlpha(th.text, 0.5));
      path([[34, 30], [34, 60], [52, 60]]);
      path([[108, 62], [128, 62], [128, 40]]);
      disc(128, 34, 7, fill(1, 0.7));
  }
  g.restore();
}
