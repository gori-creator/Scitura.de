/**
 * Bildkacheln mit Alltagsbezug (docs/BILDER.md, Abschnitt „addierer“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik aus der Spalte
 * „Ersatzgrafik“. Gatter, Leitungen, Tafeln und Diagramme bleiben gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  brett: 'steckbrett.webp',
  abakus: 'rechenrahmen.webp',
  baustein: 'addiererbaustein.webp',
  zaehlwerk: 'zaehlwerk.webp',
  heft: 'rechenheft.webp',
  prozessor: 'prozessor.webp',
  domino: 'dominosteine.webp',
  uhr: 'stoppuhr.webp',
  rechner: 'taschenrechner.webp',
  maschine: 'rechenmaschine.webp',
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
    case 'brett':
      box(14, 20, 132, 80, 6, grey);
      for (let i = 0; i < 12; i++) for (const y of [30, 40, 82, 92]) g.fillRect(24 + i * 10, y, 2.5, 2.5);
      box(52, 50, 56, 22, 3, withAlpha(th.text, 0.5));
      path([
        [34, 30],
        [34, 60],
        [52, 60],
      ]);
      path([
        [108, 62],
        [128, 62],
        [128, 40],
      ]);
      disc(128, 34, 7, fill(1, 0.7));
      break;
    case 'abakus':
      box(18, 14, 124, 92, 5);
      for (const [y, k] of [
        [34, 4],
        [60, 6],
        [86, 3],
      ] as const) {
        path([
          [18, y],
          [142, y],
        ]);
        for (let i = 0; i < 10; i++) disc(i < k ? 28 + i * 10 : 40 + i * 10, y, 5, fill(i < 5 ? 3 : 0, 0.7));
      }
      break;
    case 'baustein':
      box(24, 36, 112, 48, 5, withAlpha(th.text, 0.55));
      for (let i = 0; i < 8; i++) {
        box(30 + i * 13, 24, 7, 12, 1, grey);
        box(30 + i * 13, 84, 7, 12, 1, grey);
      }
      g.strokeStyle = th.bg;
      g.beginPath();
      g.arc(24, 60, 7, -Math.PI / 2, Math.PI / 2);
      g.stroke();
      break;
    case 'zaehlwerk':
      box(14, 34, 132, 52, 8, grey);
      for (let i = 0; i < 4; i++) {
        box(24 + i * 29, 40, 25, 40, 3, fill(i === 3 ? 3 : 0, i === 3 ? 0.5 : 0.12));
        path([
          [24 + i * 29, 52],
          [49 + i * 29, 52],
        ]);
        path([
          [24 + i * 29, 68],
          [49 + i * 29, 68],
        ]);
      }
      break;
    case 'heft':
      box(30, 8, 100, 104, 4, th.bg);
      g.lineWidth = 0.8;
      for (let i = 1; i < 10; i++)
        path([
          [30 + i * 10, 8],
          [30 + i * 10, 112],
        ]);
      for (let i = 1; i < 11; i++)
        path([
          [30, 8 + i * 9.5],
          [130, 8 + i * 9.5],
        ]);
      g.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        box(54 + i * 16, 30, 8, 12, 2, fill(0, 0.6));
        box(54 + i * 16, 50, 8, 12, 2, fill(2, 0.6));
      }
      path([
        [40, 72],
        [122, 72],
      ]);
      g.lineWidth = 2;
      break;
    case 'prozessor':
      box(34, 14, 92, 92, 6, grey);
      box(56, 36, 48, 48, 4, fill(4, 0.45));
      for (let i = 0; i < 9; i++) {
        path([
          [42 + i * 9.5, 14],
          [42 + i * 9.5, 4],
        ]);
        path([
          [42 + i * 9.5, 106],
          [42 + i * 9.5, 116],
        ]);
        path([
          [34, 22 + i * 9.5],
          [24, 22 + i * 9.5],
        ]);
        path([
          [126, 22 + i * 9.5],
          [136, 22 + i * 9.5],
        ]);
      }
      break;
    case 'domino':
      for (let i = 0; i < 6; i++) {
        g.save();
        g.translate(24 + i * 22, 96);
        g.rotate(i < 3 ? 0.85 - i * 0.2 : 0);
        box(-6, -64, 12, 64, 2, fill(i < 3 ? 3 : 0, 0.3));
        disc(0, -48, 2.5);
        disc(0, -16, 2.5);
        g.restore();
      }
      path([
        [8, 98],
        [154, 98],
      ]);
      break;
    case 'uhr':
      disc(80, 66, 44, grey);
      disc(80, 66, 35, th.bg);
      box(73, 12, 14, 10, 3, grey);
      path([
        [80, 66],
        [80, 40],
      ]);
      path([
        [80, 66],
        [100, 76],
      ]);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        path([
          [80 + Math.cos(a) * 30, 66 + Math.sin(a) * 30],
          [80 + Math.cos(a) * 34, 66 + Math.sin(a) * 34],
        ]);
      }
      break;
    case 'rechner':
      box(46, 8, 68, 104, 9, grey);
      box(54, 18, 52, 22, 3, fill(2, 0.35));
      for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) box(55 + x * 18, 48 + y * 15, 14, 11, 3, x === 2 ? fill(3, 0.5) : th.bg);
      break;
    default:
      // historische Rechenmaschine: Sockel, Zahnräder, Kurbel
      box(12, 70, 136, 36, 6, fill(3, 0.3));
      for (const [x, y, rad] of [
        [50, 52, 20],
        [88, 58, 16],
        [118, 46, 14],
      ] as const) {
        disc(x, y, rad, grey);
        disc(x, y, 4, fill(0, 0.6));
        for (let i = 0; i < 10; i++) {
          const a = (i * Math.PI) / 5;
          path([
            [x + Math.cos(a) * rad, y + Math.sin(a) * rad],
            [x + Math.cos(a) * (rad + 5), y + Math.sin(a) * (rad + 5)],
          ]);
        }
      }
      path([
        [118, 46],
        [142, 22],
        [150, 22],
      ]);
      disc(152, 22, 4, fill(1, 0.7));
  }
  g.restore();
}
