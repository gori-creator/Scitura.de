/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „endliche-automaten“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Die Geräte der
 * Ansicht „Alltagsautomat“ sind immer gezeichnet, weil sie den Zustand zeigen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';
import type { EverydayId } from './model';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  kreuz: 'drehkreuz.webp',
  licht: 'stehlampe.webp',
  ampel: 'fussgaengertaste.webp',
  tuer: 'tastenschloss.webp',
  trank: 'getraenkeautomat.webp',
  lift: 'aufzugtasten.webp',
  streifen: 'lochstreifen.webp',
  stempel: 'stempel.webp',
  baukasten: 'baukasten.webp',
  setzkasten: 'setzkasten.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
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
  } else if (key in DEVICES) drawDevice(v, pic, key as EverydayId, 0);
  else drawFallback(v, pic, key);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/* ------------------------------------------------------------------ */
/* Zeichenwerkzeug auf 160 × 120                                       */
/* ------------------------------------------------------------------ */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: [number, number][], f?: string, close?: boolean) => void;
  label: (s: string, x: number, y: number, size?: number) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

function withPen(v: View, r: Rect, f: (p: Pen) => void): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  const paint = (c?: string) => {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    g.stroke();
  };
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2;
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  f({
    g,
    box: (x, y, w, h, rad = 3, c) => {
      roundRect(g, x, y, w, h, rad);
      paint(c);
    },
    disc: (x, y, rad, c) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(c);
    },
    path: (pts, c, close = false) => {
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      if (close) g.closePath();
      paint(c);
    },
    label: (t, x, y, size = 14) => {
      g.fillStyle = th.text;
      g.font = `700 ${size}px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    },
    fill: (i, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Geräte: Das Bild zeigt den Zustand                                  */
/* ------------------------------------------------------------------ */

const DEVICES: Record<EverydayId, (p: Pen, state: number) => void> = {
  kreuz: (p, s) => {
    p.box(22, 40, 40, 74, 6, p.grey);
    p.disc(42, 58, 8, s ? p.fill(2, 0.85) : p.fill(1, 0.85));
    p.label(s ? '✓' : '✗', 42, 59, 11);
    p.box(34, 74, 16, 4, 2, p.fill(3, 0.6));
    // Drei Arme; frei: ein wenig gedreht
    p.g.save();
    p.g.lineWidth = 6;
    const a0 = s ? 0.5 : 0;
    for (let k = 0; k < 3; k++) {
      const a = a0 + (k * Math.PI * 2) / 3;
      p.path([
        [66, 70],
        [66 + Math.cos(a) * (Math.cos(a) > 0 ? 78 : 30), 70 + Math.sin(a) * 38],
      ]);
    }
    p.g.restore();
    p.disc(66, 70, 8, p.fill(0, 0.5));
  },
  licht: (p, s) => {
    if (s) {
      p.g.fillStyle = p.fill(3, s === 2 ? 0.5 : 0.18);
      p.g.beginPath();
      p.g.moveTo(52, 52);
      p.g.lineTo(108, 52);
      p.g.lineTo(s === 2 ? 150 : 128, 114);
      p.g.lineTo(s === 2 ? 10 : 32, 114);
      p.g.closePath();
      p.g.fill();
    }
    p.path(
      [
        [62, 14],
        [98, 14],
        [112, 52],
        [48, 52],
      ],
      s === 2 ? p.fill(3, 0.9) : s ? p.fill(3, 0.45) : p.grey,
      true,
    );
    p.path([
      [80, 52],
      [80, 106],
    ]);
    p.box(58, 104, 44, 8, 3, p.grey);
    p.disc(80, 84, 5, p.fill(0, 0.6));
  },
  ampel: (p, s) => {
    // Autos: Grün, Gelb, Rot, Rot-Gelb; Fußgänger: gehen nur bei s = 2
    p.box(24, 8, 38, 104, 8, p.grey);
    const on = [s === 2 || s === 3, s === 1 || s === 3, s === 0];
    [1, 3, 2].forEach((c, i) => p.disc(43, 26 + i * 33, 12, on[i] ? p.fill(c, 0.9) : undefined));
    p.box(96, 22, 38, 72, 8, p.grey);
    p.disc(115, 42, 12, s !== 2 ? p.fill(1, 0.9) : undefined);
    p.disc(115, 74, 12, s === 2 ? p.fill(2, 0.9) : undefined);
    const man = (y: number, walk: boolean) => {
      p.g.save();
      p.g.lineWidth = 1.8;
      p.disc(115, y - 5, 1.8);
      p.path([
        [115, y - 3],
        [115, y + 2],
      ]);
      p.path([
        [walk ? 111 : 113.5, y + 7],
        [115, y + 2],
        [walk ? 119 : 116.5, y + 7],
      ]);
      p.g.restore();
    };
    man(42, false);
    man(74, true);
  },
  tuer: (p, s) => {
    // Tür, bei s = 3 offen; Tastenfeld mit drei Lampen
    p.box(14, 10, 66, 104, 2, s === 3 ? p.fill(3, 0.25) : p.grey);
    if (s === 3)
      p.path(
        [
          [14, 10],
          [40, 20],
          [40, 112],
          [14, 114],
        ],
        p.fill(3, 0.6),
        true,
      );
    else {
      p.box(18, 14, 58, 100, 2, p.fill(3, 0.4));
      p.disc(68, 66, 4, p.grey);
    }
    p.box(100, 18, 48, 84, 6, p.grey);
    for (let i = 0; i < 3; i++) p.disc(112 + i * 12, 32, 4.5, s > i ? p.fill(2, 0.9) : undefined);
    ['1', '2', '3'].forEach((c, i) => {
      p.box(108, 43 + i * 18, 32, 15, 3, p.fill(0, 0.2));
      p.label(c, 124, 51 + i * 18, 11);
    });
  },
  trank: (p, s) => {
    p.box(34, 6, 92, 110, 6, p.grey);
    p.box(42, 14, 50, 66, 3, p.fill(0, 0.16));
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 3; c++) {
        p.box(47 + c * 15, 22 + r * 31, 9, 20, 3, p.fill([1, 2, 3][c]!, 0.55));
      }
    p.box(98, 16, 22, 14, 2, p.fill(2, 0.3));
    p.label(['0', '0,5', '1', '✓'][s] ?? '', 109, 23.5, s === 1 ? 9 : 11);
    p.box(107, 38, 4, 12, 2, p.fill(3, 0.8));
    p.box(42, 88, 50, 20, 3, p.fill(0, 0.1));
    if (s === 3) {
      p.box(54, 93, 22, 10, 4, p.fill(1, 0.7));
      p.box(76, 95, 5, 6, 1, p.fill(1, 0.7));
    }
  },
  lift: (p, s) => {
    p.box(30, 6, 56, 108, 2, p.grey);
    for (let i = 1; i < 3; i++)
      p.path([
        [30, 6 + i * 36],
        [86, 6 + i * 36],
      ]);
    const y = 82 - s * 36;
    p.box(40, y - 1, 36, 30, 2, p.fill(3, 0.6));
    p.path([
      [58, y - 1],
      [58, y + 29],
    ]);
    p.box(106, 28, 34, 64, 6, p.grey);
    p.path(
      [
        [123, 36],
        [133, 50],
        [113, 50],
      ],
      p.fill(0, 0.5),
      true,
    );
    p.path(
      [
        [123, 84],
        [133, 70],
        [113, 70],
      ],
      p.fill(0, 0.5),
      true,
    );
  },
};

/** Gerät zum Alltagsautomaten im gegebenen Zustand. */
export function drawDevice(v: View, r: Rect, id: EverydayId, state: number): void {
  withPen(v, r, (p) => DEVICES[id](p, state));
}

/** Ersatzgrafiken der übrigen Kacheln (docs/BILDER.md, Spalte „Ersatzgrafik“). */
function drawFallback(v: View, r: Rect, key: ImageKey): void {
  withPen(v, r, (p) => {
    if (key === 'streifen') {
      p.path(
        [
          [6, 44],
          [154, 30],
          [154, 76],
          [6, 90],
        ],
        p.fill(3, 0.35),
        true,
      );
      for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) if ((i * 7 + k * 5 + i * k) % 3) p.disc(18 + i * 15.5, 56 + k * 12 - i * 1.45, 3.4, p.fill(0, 0.6));
    } else if (key === 'stempel') {
      p.box(24, 74, 112, 34, 3, p.grey);
      p.g.save();
      p.g.lineWidth = 4;
      p.g.strokeStyle = p.fill(2, 0.8);
      p.path([
        [48, 92],
        [58, 100],
        [76, 82],
      ]);
      p.g.restore();
      p.box(88, 52, 40, 16, 3, p.fill(3, 0.6));
      p.path(
        [
          [100, 52],
          [103, 30],
          [113, 30],
          [116, 52],
        ],
        p.fill(3, 0.5),
        true,
      );
      p.disc(108, 22, 11, p.fill(3, 0.6));
    } else if (key === 'baukasten') {
      const pts: [number, number][] = [
        [30, 84],
        [80, 28],
        [130, 84],
      ];
      p.g.save();
      p.g.lineWidth = 6;
      p.path(pts, undefined, true);
      p.g.restore();
      pts.forEach(([x, y], i) => {
        p.disc(x, y, 17, p.fill([0, 3, 2][i]!, 0.7));
        p.disc(x, y, 5, p.grey);
      });
    } else {
      p.box(14, 14, 132, 92, 4, p.fill(3, 0.3));
      for (let i = 1; i < 5; i++)
        p.path([
          [14 + i * 26.4, 14],
          [14 + i * 26.4, 106],
        ]);
      for (let i = 1; i < 3; i++)
        p.path([
          [14, 14 + i * 30.6],
          [146, 14 + i * 30.6],
        ]);
      [...'ababbaabbabaaba'].forEach((c, i) => p.label(c, 27 + (i % 5) * 26.4, 30 + Math.floor(i / 5) * 30.6, 15));
    }
  });
}
