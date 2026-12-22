/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „halteproblem“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Programme, Tabellen, Diagramme
 * und Zahlen sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { box, text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  sanduhr: 'sanduhr.webp',
  stoppuhr: 'stoppuhr.webp',
  laptop: 'laptop.webp',
  lupe: 'lupe.webp',
  buch: 'woerterbuch.webp',
  treppe: 'treppe.webp',
  labyrinth: 'heckenlabyrinth.webp',
  roboter: 'lernroboter.webp',
  zaehler: 'handzaehler.webp',
  klemmbrett: 'klemmbrett.webp',
  kartei: 'karteikasten.webp',
  stempel: 'stempel.webp',
  waage: 'balkenwaage.webp',
  wuerfel: 'spielwuerfel.webp',
  schluessel: 'schluesselbund.webp',
  hamsterrad: 'hamsterrad.webp',
  moebius: 'moebiusband.webp',
  endlostreppe: 'endlostreppe.webp',
  spiegel: 'spiegel-im-spiegel.webp',
  domino: 'dominoreihe.webp',
  schneekugel: 'schneekugel.webp',
  marken: 'wartemarken.webp',
  hagel: 'hagelkoerner.webp',
  karussell: 'karussell.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 16 + 4 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  box(v, pic);
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight) * 0.94;
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key);
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: v.th.muted }));
}

/** Kachel nur, wenn genug Platz da ist; die Höhe wird begrenzt. */
export function tileIfRoom(v: View, r: Rect, key: ImageKey, caption = '', maxH = 200): void {
  if (r.h >= 64 && r.w >= 70) drawTile(v, { ...r, h: Math.min(r.h, maxH) }, key, r.h >= 110 ? caption : '');
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken auf einer Fläche von 160 × 120                       */
/* ------------------------------------------------------------------ */

interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: [number, number][], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

const spokes = (p: Pen, x: number, y: number, r: number, n: number): void => {
  for (let i = 0; i < n; i++) p.path([[x, y], [x + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n)]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  sanduhr: (p) => {
    p.box(44, 10, 72, 9, 3, p.fill(3, 0.6));
    p.box(44, 101, 72, 9, 3, p.fill(3, 0.6));
    p.path([[54, 19], [106, 19], [84, 60], [106, 101], [54, 101], [76, 60]], p.fill(0, 0.15), true);
    p.path([[66, 101], [80, 80], [94, 101]], p.fill(3, 0.8), true);
  },
  stoppuhr: (p) => {
    p.box(72, 8, 16, 12, 3, p.grey);
    p.disc(80, 66, 46, p.grey);
    p.disc(80, 66, 37, p.fill(0, 0.12));
    p.path([[80, 66], [102, 46]]);
  },
  laptop: (p) => {
    p.box(34, 18, 92, 64, 5, p.fill(0, 0.3));
    p.path([[18, 100], [34, 84], [126, 84], [142, 100]], p.grey, true);
  },
  lupe: (p) => {
    p.disc(68, 52, 36, p.fill(0, 0.15));
    p.disc(68, 52, 28);
    p.path([[94, 76], [132, 110], [142, 100], [104, 68]], p.fill(3, 0.6), true);
  },
  buch: (p) => {
    p.path([[14, 26], [78, 36], [78, 104], [14, 92]], p.grey, true);
    p.path([[146, 26], [82, 36], [82, 104], [146, 92]], p.grey, true);
    for (const y of [50, 64, 78]) {
      p.path([[24, y - 6], [68, y]]);
      p.path([[136, y - 6], [92, y]]);
    }
  },
  treppe: (p) => {
    p.path([[16, 104], [16, 86], [46, 86], [46, 68], [76, 68], [76, 50], [106, 50], [106, 32], [144, 32], [144, 104]], p.fill(5, 0.3), true);
  },
  labyrinth: (p) => {
    p.box(34, 10, 92, 100, 4, p.fill(2, 0.25));
    p.path([[48, 24], [112, 24], [112, 96], [48, 96], [48, 40]]);
    p.path([[62, 40], [98, 40], [98, 82], [62, 82], [62, 56]]);
    p.path([[76, 56], [86, 56], [86, 68]]);
  },
  roboter: (p) => {
    p.box(34, 40, 92, 52, 22, p.grey);
    p.disc(36, 80, 14, p.fill(0, 0.6));
    p.disc(124, 80, 14, p.fill(0, 0.6));
    p.disc(66, 60, 6, p.fill(4, 0.9));
    p.disc(94, 60, 6, p.fill(4, 0.9));
  },
  zaehler: (p) => {
    p.disc(80, 70, 40, p.grey);
    p.disc(80, 22, 11);
    p.box(56, 58, 48, 24, 3, p.fill(0, 0.35));
    for (const x of [68, 80, 92]) p.path([[x, 58], [x, 82]]);
  },
  klemmbrett: (p) => {
    p.box(44, 14, 72, 96, 6, p.fill(3, 0.35));
    p.box(52, 24, 56, 78, 2, p.grey);
    p.box(66, 8, 28, 14, 3, p.fill(0, 0.6));
    for (const y of [44, 62, 80]) {
      p.box(60, y - 6, 9, 9, 1);
      p.path([[76, y], [100, y]]);
    }
  },
  kartei: (p) => {
    p.box(24, 16, 112, 92, 4, p.fill(3, 0.35));
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        p.box(32 + i * 33, 24 + j * 27, 29, 22, 2, p.grey);
        p.disc(46.5 + i * 33, 35 + j * 27, 2.5, p.fill(3, 0.9));
      }
  },
  stempel: (p) => {
    p.disc(58, 24, 14, p.fill(3, 0.6));
    p.path([[50, 36], [66, 36], [72, 70], [44, 70]], p.fill(3, 0.6), true);
    p.box(36, 70, 44, 22, 4, p.fill(3, 0.4));
    p.box(92, 72, 52, 30, 4, p.fill(2, 0.4));
    p.path([[104, 88], [114, 97], [134, 78]]);
  },
  waage: (p) => {
    p.path([[80, 24], [80, 102]]);
    p.path([[30, 30], [130, 30]]);
    p.box(56, 102, 48, 9, 3, p.fill(3, 0.6));
    for (const x of [30, 130]) {
      p.path([[x, 30], [x - 18, 66]]);
      p.path([[x, 30], [x + 18, 66]]);
      p.path([[x - 20, 66], [x + 20, 66], [x + 10, 76], [x - 10, 76]], p.fill(3, 0.6), true);
    }
  },
  wuerfel: (p) => {
    p.box(42, 24, 76, 76, 14, p.grey);
    for (const [x, y] of [[62, 44], [98, 44], [80, 62], [62, 80], [98, 80]] as const) p.disc(x, y, 7, p.fill(0, 0.95));
  },
  schluessel: (p) => {
    p.disc(80, 30, 20);
    for (const [x, y] of [[48, 92], [80, 104], [112, 92]] as const) {
      p.path([[80, 50], [x, y]]);
      p.disc(80 + (x - 80) * 0.25, 50 + (y - 50) * 0.25, 7, p.fill(3, 0.6));
      p.path([[x, y], [x + 9, y - 2]]);
    }
  },
  hamsterrad: (p) => {
    p.disc(80, 58, 46, p.fill(0, 0.1));
    p.disc(80, 58, 39);
    spokes(p, 80, 58, 39, 8);
    p.path([[62, 110], [80, 58], [98, 110]]);
    p.disc(92, 86, 10, p.fill(3, 0.8));
    p.disc(103, 81, 6, p.fill(3, 0.8));
  },
  moebius: (p) => {
    // Band mit halber Drehung: Kreis in der Ebene, Breite dreht sich um 180°
    const at = (t: number, w: number): [number, number] => {
      const r = 48 + w * Math.cos(t / 2);
      return [80 + r * Math.cos(t) * 1.15, 60 + r * Math.sin(t) * 0.55 - w * Math.sin(t / 2)];
    };
    const n = 28;
    for (let i = 0; i < n; i++) {
      const [t0, t1] = [(i / n) * 2 * Math.PI, ((i + 1) / n) * 2 * Math.PI];
      p.path([at(t0, -15), at(t1, -15), at(t1, 15), at(t0, 15)], p.fill(4, 0.2 + 0.25 * Math.abs(Math.cos(t0 / 2))), true);
    }
  },
  endlostreppe: (p) => {
    // Quadratischer Treppenring: Jede Stufe liegt höher als die vorige, und doch schließt er sich
    const cells: [number, number][] = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1]];
    const order = cells.map((c, i) => ({ c, i })).sort((a, b) => a.c[0] + a.c[1] - (b.c[0] + b.c[1]));
    for (const { c, i } of order) {
      const x = 80 + (c[0] - c[1]) * 18;
      const y = 36 + (c[0] + c[1]) * 10;
      const h = 6 + i * 2.2;
      p.path([[x - 18, y - h], [x, y + 10 - h], [x, y + 16], [x - 18, y + 6]], p.fill(5, 0.55), true);
      p.path([[x, y + 10 - h], [x + 18, y - h], [x + 18, y + 6], [x, y + 16]], p.fill(5, 0.8), true);
      p.path([[x, y - 10 - h], [x + 18, y - h], [x, y + 10 - h], [x - 18, y - h]], p.fill(5, 0.25), true);
    }
  },
  spiegel: (p) => {
    for (let i = 0; i < 4; i++) p.box(20 + i * 14, 12 + i * 10, 120 - i * 28, 96 - i * 20, 3, p.fill(0, 0.1 + i * 0.07));
  },
  domino: (p) => {
    [0, 1, 2, 3].forEach((i) => p.path([[22 + i * 32, 30 + i * 3], [38 + i * 32, 28 + i * 3], [46 + i * 32, 96], [30 + i * 32, 98]], p.fill(3, 0.2 + i * 0.1), true));
    p.path([[10, 100], [156, 100]]);
  },
  schneekugel: (p) => {
    p.disc(80, 54, 42, p.fill(0, 0.14));
    p.path([[46, 108], [56, 88], [104, 88], [114, 108]], p.fill(3, 0.6), true);
    p.path([[62, 82], [80, 44], [98, 82]], p.fill(2, 0.6), true);
    for (const [x, y] of [[58, 40], [100, 34], [112, 60], [72, 26], [52, 62]] as const) p.disc(x, y, 3, p.grey);
  },
  marken: (p) => {
    p.box(46, 18, 68, 46, 10, p.fill(1, 0.45));
    p.path([[62, 62], [98, 62], [96, 108], [64, 108]], p.grey, true);
    p.path([[64, 90], [96, 90]]);
    p.disc(80, 40, 9, p.grey);
  },
  hagel: (p) => {
    for (const [x, y, r] of [[40, 82, 17], [78, 90, 13], [114, 78, 19], [62, 56, 9], [98, 44, 11], [44, 30, 7], [124, 26, 6]] as const) p.disc(x, y, r, p.fill(5, 0.3));
    p.path([[12, 104], [148, 104]]);
  },
  karussell: (p) => {
    p.path([[24, 44], [80, 12], [136, 44]], p.fill(1, 0.45), true);
    p.box(22, 98, 116, 12, 4, p.fill(3, 0.5));
    for (const x of [40, 80, 120]) {
      p.path([[x, 44], [x, 98]]);
      p.box(x - 13, 66, 26, 14, 7, p.fill(0, 0.55));
    }
  },
};

function drawFallback(v: View, r: Rect, key: ImageKey): void {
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
  DRAWINGS[key]({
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
    fill: (i, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}
