/**
 * Bildkacheln mit Alltagsbezug (docs/BILDER.md, Abschnitt „suchen“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Listen, Zahlenstrahl und
 * Diagramme bleiben immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  truhe: 'schatztruhe.webp',
  nuesse: 'huetchen.webp',
  karten: 'spielkarten.webp',
  regal: 'buecherregal.webp',
  lexikon: 'woerterbuch.webp',
  schluessel: 'schluesselbund.webp',
  heuhaufen: 'heuhaufen.webp',
  kasse: 'kassenscanner.webp',
  kartei: 'karteikasten.webp',
  lager: 'paketlager.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption: string): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 4) : [];
  const capH = capLines.length ? capLines.length * 16 + 6 : 0;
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

/** Ersatzgrafiken (docs/BILDER.md, Spalte „Ersatzgrafik“), auf 160 × 120 entworfen. */
function drawFallback(v: View, r: Rect, key: ImageKey): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  const fill = (i: number, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a);
  const grey = withAlpha(th.text, 0.12);
  const box = (x: number, y: number, w: number, h: number, rad = 3, f?: string) => {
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
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineWidth = 2;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  switch (key) {
    case 'truhe':
      box(28, 58, 104, 44, 4, fill(3));
      g.beginPath();
      g.moveTo(28, 58);
      g.quadraticCurveTo(30, 24, 58, 24);
      g.lineTo(102, 24);
      g.quadraticCurveTo(130, 24, 132, 58);
      g.closePath();
      g.fillStyle = fill(3, 0.5);
      g.fill();
      g.stroke();
      path([
        [50, 26],
        [50, 102],
      ]);
      path([
        [110, 26],
        [110, 102],
      ]);
      box(70, 50, 20, 24, 3, fill(2, 0.5));
      disc(80, 60, 3, withAlpha(th.text, 0.7));
      break;
    case 'nuesse':
      for (const [i, x] of [18, 62, 106].entries())
        path(
          [
            [x + 9, 34],
            [x + 27, 34],
            [x + 36, 92],
            [x, 92],
          ],
          fill(1, i === 1 ? 0.5 : 0.3),
          true,
        );
      disc(80, 100, 7, fill(3, 0.7));
      break;
    case 'karten': {
      const at: [number, number, number][] = [
        [52, 58, -0.5],
        [104, 50, 0.4],
        [78, 74, 0.1],
        [40, 82, 0.9],
        [118, 82, -0.3],
      ];
      for (const [x, y, a] of at) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        box(-17, -24, 34, 48, 4, th.bg);
        box(-12, -19, 24, 38, 2, fill(0, 0.4));
        g.restore();
      }
      break;
    }
    case 'regal': {
      let x = 16;
      [
        [11, 34, 0],
        [13, 40, 2],
        [10, 46, 3],
        [14, 50, 4],
        [12, 56, 1],
        [13, 61, 0],
        [11, 66, 2],
        [15, 71, 3],
        [12, 76, 4],
      ].forEach(([w, h, c]) => {
        box(x, 100 - h!, w!, h!, 2, fill(c!, 0.4));
        x += w! + 2;
      });
      g.lineWidth = 4;
      path([
        [8, 103],
        [152, 103],
      ]);
      break;
    }
    case 'lexikon':
      path(
        [
          [80, 34],
          [22, 26],
          [22, 90],
          [80, 98],
        ],
        th.bg,
        true,
      );
      path(
        [
          [80, 34],
          [138, 26],
          [138, 90],
          [80, 98],
        ],
        th.bg,
        true,
      );
      g.lineWidth = 1.2;
      for (let k = 0; k < 6; k++) {
        path([
          [30, 38 + k * 8],
          [70, 43 + k * 8],
        ]);
        path([
          [90, 43 + k * 8],
          [128, 38 + k * 8],
        ]);
      }
      g.lineWidth = 2;
      for (let k = 0; k < 5; k++) box(138, 28 + k * 12, 7, 9, 2, fill(k % 2 ? 0 : 3, 0.5));
      break;
    case 'schluessel':
      disc(80, 34, 20);
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
        g.save();
        g.translate(80, 34);
        g.rotate(a);
        g.translate(0, 24);
        disc(0, 4, 7, fill(3, 0.5));
        box(-2, 11, 4, 36, 1, fill(3, 0.5));
        box(2, 36, 7, 4, 1, fill(3, 0.5));
        box(2, 43, 5, 4, 1, fill(3, 0.5));
        g.restore();
      }
      break;
    case 'heuhaufen':
      g.beginPath();
      g.moveTo(14, 102);
      g.quadraticCurveTo(26, 24, 80, 22);
      g.quadraticCurveTo(134, 24, 146, 102);
      g.closePath();
      g.fillStyle = fill(3, 0.4);
      g.fill();
      g.stroke();
      g.lineWidth = 1.4;
      for (let k = 0; k < 13; k++) {
        const x = 30 + ((k * 37) % 98);
        const y = 48 + ((k * 23) % 48);
        path([
          [x, y],
          [x + (k % 2 ? 10 : -9), y - 8],
        ]);
      }
      g.lineWidth = 3;
      g.strokeStyle = th.text;
      path([
        [108, 72],
        [146, 34],
      ]);
      disc(148, 32, 3.5);
      break;
    case 'kasse':
      path(
        [
          [24, 26],
          [72, 18],
          [78, 42],
          [54, 48],
          [48, 92],
          [30, 92],
        ],
        grey,
        true,
      );
      g.strokeStyle = th.series[1]!;
      path([
        [78, 30],
        [104, 58],
      ]);
      path([
        [78, 34],
        [104, 92],
      ]);
      g.strokeStyle = withAlpha(th.text, 0.65);
      box(100, 50, 48, 50, 3, th.bg);
      g.fillStyle = th.text;
      [2, 1, 3, 1, 2, 1, 1, 3, 2].reduce((x, w, k) => {
        g.fillRect(x, 58, w, 34);
        return x + w + (k % 2 ? 3 : 2);
      }, 106);
      break;
    case 'kartei':
      box(26, 14, 108, 92, 3, fill(3, 0.25));
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 3; x++) {
          const open = x === 1 && y === 2;
          box(32 + x * 33, 20 + y * 21, 30, 18, 2, open ? th.bg : fill(3, 0.3));
          if (open)
            for (let k = 0; k < 5; k++)
              path([
                [68 + k * 6, 64],
                [68 + k * 6, 78],
              ]);
          else disc(47 + x * 33, 30 + y * 21, 2.2, withAlpha(th.text, 0.6));
        }
      break;
    case 'lager':
      for (const y of [40, 72, 104])
        path([
          [14, y],
          [146, y],
        ]);
      for (const x of [16, 80, 144])
        path([
          [x, 12],
          [x, 110],
        ]);
      for (const [x, y, w, h] of [
        [22, 22, 24, 18],
        [50, 28, 22, 12],
        [86, 18, 30, 22],
        [120, 26, 18, 14],
        [22, 54, 18, 18],
        [44, 48, 28, 24],
        [88, 56, 22, 16],
        [114, 50, 24, 22],
        [24, 84, 30, 20],
        [58, 90, 16, 14],
        [86, 82, 20, 22],
        [110, 86, 28, 18],
      ] as const)
        box(x, y, w, h, 2, fill(3, 0.35));
      break;
  }
  g.restore();
}
