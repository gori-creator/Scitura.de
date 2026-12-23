/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „datenspuren“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Tabellen, Zahlen, Namen und
 * Kennnummern sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  lupe: 'lupe.webp',
  karteikasten: 'karteikasten.webp',
  handy: 'handy.webp',
  laptop: 'laptop.webp',
  kamera: 'kamera.webp',
  kassenbon: 'kassenbon.webp',
  router: 'router.webp',
  puzzle: 'puzzle.webp',
  klasse: 'klassenzimmer.webp',
  briefkasten: 'briefkasten.webp',
  lampe: 'taschenlampe.webp',
  fahrrad: 'fahrrad.webp',
  marke: 'garderobenmarke.webp',
  fahrkarte: 'fahrkarte.webp',
  uhr: 'fitnessuhr.webp',
  schrank: 'aktenschrank.webp',
  vernichter: 'aktenvernichter.webp',
  spuren: 'fussspuren.webp',
  kino: 'kinokarten.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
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
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

export interface Photo {
  key: ImageKey;
  /** Text aus `strings`. */
  caption: string;
}

/** Restlichen Platz unten mit Fotos füllen, damit keine großen leeren Flächen bleiben. */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: Photo[]): void {
  const h = Math.min(250, bottom - y);
  if (h < 80) return;
  const count = Math.max(1, Math.min(list.length, Math.floor((w + 10) / Math.max(150, Math.min(230, h)))));
  const each = (w - (count - 1) * 10) / count;
  const tw = Math.min(each, Math.max(170, h * 1.6));
  const left = x + (w - (tw * count + 10 * (count - 1))) / 2;
  list.slice(0, count).forEach((p, i) => drawTile(v, { x: left + i * (tw + 10), y: bottom - h, w: tw, h }, p.key, v.tr(p.caption)));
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
/* Ersatzgrafiken                                                      */
/* ------------------------------------------------------------------ */

const lines = (p: Pen, x1: number, x2: number, ys: number[]) => ys.forEach((y) => p.path([[x1, y], [x2, y]]));

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  lupe: (p) => {
    p.disc(66, 52, 34, p.fill(0, 0.18));
    p.g.save();
    p.g.lineWidth = 10;
    p.path([[92, 78], [132, 108]]);
    p.g.restore();
  },
  karteikasten: (p) => {
    p.box(28, 44, 104, 62, 5, p.fill(3, 0.3));
    for (let i = 0; i < 4; i++) p.box(38 + i * 6, 26 + i * 7, 84 - i * 12, 34, 2, p.grey);
    p.box(66, 76, 28, 14, 2, p.grey);
  },
  handy: (p) => {
    p.box(56, 8, 48, 104, 9, p.grey);
    p.box(61, 18, 38, 80, 3, p.fill(0, 0.25));
    p.disc(80, 105, 3);
  },
  laptop: (p) => {
    p.box(36, 18, 88, 62, 5, p.grey);
    p.box(42, 24, 76, 50, 2, p.fill(0, 0.25));
    p.path([[18, 100], [32, 82], [128, 82], [142, 100]], p.grey, true);
  },
  kamera: (p) => {
    p.box(28, 36, 104, 68, 9, p.grey);
    p.box(58, 24, 34, 14, 3, p.grey);
    p.disc(80, 70, 25, p.fill(0, 0.3));
    p.disc(80, 70, 12, p.fill(0, 0.5));
    p.disc(117, 48, 4, p.fill(3, 0.8));
  },
  kassenbon: (p) => {
    p.path([[48, 8], [112, 8], [112, 106], [104, 100], [96, 108], [88, 100], [80, 108], [72, 100], [64, 108], [56, 100], [48, 108]], p.grey, true);
    lines(p, 58, 102, [24, 36, 48, 60]);
    p.path([[58, 76], [102, 76]]);
    lines(p, 78, 102, [88]);
  },
  router: (p) => {
    p.box(26, 66, 108, 34, 6, p.grey);
    for (const x of [46, 62, 78]) p.disc(x, 83, 4, p.fill(2, 0.9));
    p.path([[42, 66], [32, 28]]);
    p.path([[118, 66], [128, 28]]);
    for (const r of [14, 26]) {
      p.g.beginPath();
      p.g.arc(80, 56, r, Math.PI * 1.2, Math.PI * 1.8);
      p.g.stroke();
    }
  },
  puzzle: (p) => {
    const piece = (x: number, y: number, c: number) => {
      p.box(x, y, 42, 42, 4, p.fill(c, 0.35));
      p.disc(x + 42, y + 21, 8, p.fill(c, 0.35));
    };
    piece(26, 18, 0);
    piece(84, 18, 3);
    piece(26, 66, 2);
    piece(84, 66, 4);
  },
  klasse: (p) => {
    p.box(18, 10, 124, 46, 3, p.fill(2, 0.35));
    for (const x of [22, 66, 110]) {
      p.box(x, 74, 30, 8, 2, p.fill(3, 0.45));
      p.path([[x + 4, 82], [x + 4, 106]]);
      p.path([[x + 26, 82], [x + 26, 106]]);
    }
  },
  briefkasten: (p) => {
    p.box(42, 12, 76, 96, 6, p.fill(0, 0.28));
    p.box(54, 26, 52, 9, 2, p.grey);
    lines(p, 50, 110, [50]);
    p.disc(80, 72, 7, p.grey);
  },
  lampe: (p) => {
    p.path([[46, 44], [100, 44], [116, 34], [116, 86], [100, 76], [46, 76]], p.grey, true);
    p.box(24, 48, 22, 24, 3, p.fill(0, 0.3));
    for (const y of [38, 60, 82]) p.path([[126, y === 60 ? 60 : y], [148, y === 38 ? 28 : y === 82 ? 92 : 60]]);
    p.disc(72, 60, 6, p.fill(3, 0.8));
  },
  fahrrad: (p) => {
    p.disc(40, 80, 26);
    p.disc(120, 80, 26);
    p.path([[40, 80], [68, 44], [108, 44], [82, 80], [40, 80]]);
    p.path([[68, 44], [82, 80], [120, 80], [104, 30], [116, 26]]);
    p.path([[58, 38], [76, 38]]);
  },
  marke: (p) => {
    p.disc(80, 64, 40, p.fill(3, 0.4));
    p.disc(80, 34, 6);
    p.label('47', 80, 72, 28);
    p.path([[80, 28], [68, 8], [92, 8], [80, 28]]);
  },
  fahrkarte: (p) => {
    p.box(18, 30, 124, 66, 8, p.fill(0, 0.3));
    p.box(30, 44, 24, 20, 3, p.fill(3, 0.6));
    lines(p, 68, 128, [48, 60]);
    lines(p, 30, 128, [78]);
  },
  uhr: (p) => {
    p.box(60, 4, 40, 26, 6, p.grey);
    p.box(60, 90, 40, 26, 6, p.grey);
    p.box(48, 28, 64, 64, 18, p.fill(0, 0.3));
    p.path([[56, 62], [68, 62], [74, 48], [84, 76], [90, 60], [104, 60]]);
  },
  schrank: (p) => {
    p.box(46, 6, 68, 108, 4, p.grey);
    for (let i = 0; i < 3; i++) {
      p.box(52, 12 + i * 34, 56, 30, 3, p.fill(0, 0.25));
      p.box(70, 20 + i * 34, 20, 6, 2, p.grey);
    }
  },
  vernichter: (p) => {
    p.box(30, 36, 100, 30, 6, p.grey);
    p.box(58, 8, 44, 30, 2, p.fill(0, 0.2));
    p.path([[44, 50], [116, 50]]);
    for (let i = 0; i < 9; i++) p.path([[46 + i * 9, 66], [42 + i * 9 + (i % 3) * 3, 108]]);
  },
  spuren: (p) => {
    for (const [x, y] of [
      [38, 90],
      [72, 80],
      [82, 42],
      [116, 32],
    ] as const) {
      for (const [dx, dy, rx, ry] of [
        [0, -7, 10, 14],
        [-6, 15, 7, 8],
      ] as const) {
        p.g.beginPath();
        p.g.ellipse(x + dx, y + dy, rx, ry, 0.45, 0, Math.PI * 2);
        p.g.fillStyle = p.fill(0, 0.45);
        p.g.fill();
        p.g.stroke();
      }
    }
  },
  kino: (p) => {
    p.path([[20, 36], [140, 36], [140, 56], [132, 60], [140, 66], [140, 86], [20, 86], [20, 66], [28, 60], [20, 56]], p.fill(1, 0.3), true);
    p.path([[104, 40], [104, 82]]);
    lines(p, 40, 90, [52, 68]);
  },
};
