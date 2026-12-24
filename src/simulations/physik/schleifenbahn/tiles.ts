/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  sonne: 'sonne.webp',
  erde: 'erde.webp',
  mond: 'mond.webp',
  sterne: 'sternenhimmel.webp',
  marsboden: 'hintergrund-mars.webp',
  satellit: 'gps-satellit.webp',
  auto: 'auto-oben.webp',
  stadion: 'stadion.webp',
  kompass: 'kompass.webp',
  lineal: 'lineal.webp',
  stativ: 'stativ.webp',
  kamera: 'kamera.webp',
  laptop: 'laptop.webp',
  stoppuhr: 'stoppuhr.webp',
  wanduhr: 'wanduhr.webp',
  sanduhr: 'sanduhr.webp',
  teleskop: 'teleskop.webp',
  fernglas: 'fernglas.webp',
  sternwarte: 'sternwarte.webp',
  orrery: 'orrery.webp',
  armillar: 'armillarsphaere.webp',
  globus: 'himmelsglobus.webp',
  altfernrohr: 'fernrohr-historisch.webp',
  merkur: 'merkur.webp',
  venus: 'venus.webp',
  mars: 'mars.webp',
  jupiter: 'jupiter.webp',
  saturn: 'saturn.webp',
  karussell: 'karussell.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift (höchstens drei Zeilen). */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 2, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 14 + 3 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(24, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = th.dark ? withAlpha(th.text, 0.09) : withAlpha(th.text, 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 6) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 13 + k * 14, { size: 12, color: th.muted, align: 'center' }));
}

const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(3, wrap(v, caption, w - 2, 12).length) * 14 + 3 : 0);

/**
 * Fotos nebeneinander zwischen `y` und `bottom`, jedes mit Unterschrift (Schlüssel `c_<bild>`).
 * Am Handy passen mindestens zwei bis drei nebeneinander.
 */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly ImageKey[], maxW = 190): void {
  const avail = bottom - y;
  if (avail < 56 || w < 90 || !list.length) return;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 118)));
  const tw = Math.min(maxW, (w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((k) => captionHeight(v, v.tr(`c_${k}`), tw)));
  const withCaption = avail - capH >= 40;
  const h = Math.min(tw * 0.8 + (withCaption ? capH : 0), avail);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  items.forEach((k, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, k, withCaption ? v.tr(`c_${k}`) : ''));
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  curve: (x0: number, x1: number, y: (x: number) => number) => void;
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
  g.strokeStyle = withAlpha(th.text, 0.6);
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
    curve: (x0, x1, y) => {
      g.beginPath();
      for (let x = x0; x <= x1; x += 2) {
        if (x === x0) g.moveTo(x, y(x));
        else g.lineTo(x, y(x));
      }
      g.stroke();
    },
    fill: (i, a = 0.4) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const clock = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.grey);
  p.path([[x, y - r * 0.6], [x, y], [x + r * 0.45, y + r * 0.1]]);
};
/** Planet als Scheibe mit Streifen oder Flecken. */
const planet = (p: Pen, color: string, spots: readonly (readonly [number, number, number])[] = [], bands: readonly number[] = []): void => {
  p.disc(80, 60, 44, color);
  for (const y of bands) {
    const half = Math.sqrt(Math.max(0, 44 * 44 - (y - 60) ** 2));
    p.path([[80 - half, y], [80 + half, y]]);
  }
  for (const [x, y, r] of spots) p.disc(x, y, r, p.grey);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  sonne: (p) => {
    p.disc(80, 60, 30, p.fill(3, 0.8));
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.path([[80 + 38 * Math.cos(a), 60 + 38 * Math.sin(a)], [80 + 52 * Math.cos(a), 60 + 52 * Math.sin(a)]]);
    }
  },
  erde: (p) => {
    p.disc(80, 60, 44, p.fill(0, 0.5));
    p.path([[56, 36], [84, 30], [92, 50], [70, 62], [54, 52]], p.fill(2, 0.7), true);
    p.path([[88, 68], [110, 70], [100, 90], [84, 84]], p.fill(2, 0.7), true);
  },
  mond: (p) => planet(p, p.grey, [[66, 46, 9], [96, 70, 12], [70, 82, 6]]),
  sterne: (p) => {
    p.box(10, 14, 140, 92, 8, p.fill(4, 0.35));
    for (const [x, y, r] of [[30, 34, 3], [62, 78, 2], [86, 38, 4], [118, 66, 2.5], [134, 30, 2], [48, 58, 1.5], [104, 92, 3]] as const) p.disc(x, y, r, p.fill(3, 0.9));
  },
  marsboden: (p) => {
    p.box(10, 16, 140, 88, 6, p.fill(1, 0.2));
    p.path([[10, 78], [40, 66], [60, 80], [96, 60], [120, 76], [150, 68], [150, 104], [10, 104]], p.fill(3, 0.5), true);
  },
  satellit: (p) => {
    p.box(66, 46, 28, 30, 3, p.fill(3, 0.6));
    for (const x of [14, 100]) p.box(x, 50, 46, 22, 2, p.fill(0, 0.5));
    p.path([[60, 61], [66, 61]]);
    p.path([[94, 61], [100, 61]]);
    p.disc(80, 34, 9, p.grey);
  },
  auto: (p) => {
    p.box(34, 38, 92, 44, 18, p.fill(3, 0.6));
    p.box(62, 44, 40, 32, 6, p.grey);
  },
  stadion: (p) => {
    p.box(14, 24, 132, 72, 36, p.fill(1, 0.35));
    p.box(36, 40, 88, 40, 20, p.fill(2, 0.5));
    p.path([[80, 40], [80, 80]]);
  },
  kompass: (p) => {
    p.disc(80, 60, 44, p.grey);
    p.path([[80, 24], [90, 60], [80, 96], [70, 60]], p.fill(1, 0.6), true);
  },
  lineal: (p) => {
    p.box(12, 48, 136, 26, 3, p.fill(3, 0.4));
    for (let x = 22; x < 146; x += 10) p.path([[x, 48], [x, x % 20 === 2 ? 62 : 56]]);
  },
  stativ: (p) => {
    p.path([[80, 36], [80, 66]]);
    p.path([[46, 108], [80, 66], [114, 108]]);
    p.path([[80, 66], [80, 108]]);
    p.box(68, 24, 24, 12, 2, p.grey);
  },
  kamera: (p) => {
    p.box(30, 38, 100, 60, 8, p.grey);
    p.box(46, 28, 28, 10, 2, p.grey);
    p.disc(88, 68, 22, p.fill(0, 0.3));
    p.disc(88, 68, 10);
  },
  laptop: (p) => {
    p.box(36, 20, 88, 60, 4, p.grey);
    p.box(42, 26, 76, 48, 2, p.fill(0, 0.3));
    p.path([[18, 96], [34, 82], [126, 82], [142, 96]], p.grey, true);
  },
  stoppuhr: (p) => {
    p.box(72, 8, 16, 14, 3, p.fill(1, 0.6));
    clock(p, 80, 66, 42);
  },
  wanduhr: (p) => clock(p, 80, 60, 46),
  sanduhr: (p) => {
    p.box(48, 8, 64, 8, 2, p.fill(3, 0.6));
    p.box(48, 104, 64, 8, 2, p.fill(3, 0.6));
    p.path([[54, 16], [106, 16], [82, 60], [106, 104], [54, 104], [78, 60]], p.grey, true);
    p.path([[62, 104], [80, 84], [98, 104]], p.fill(3, 0.7), true);
  },
  teleskop: (p) => {
    p.path([[34, 60], [118, 20], [126, 36], [42, 74]], p.fill(0, 0.5), true);
    p.path([[34, 60], [26, 72], [34, 78], [42, 74]], p.grey, true);
    p.path([[80, 52], [58, 110]]);
    p.path([[80, 52], [104, 110]]);
    p.path([[80, 52], [80, 110]]);
  },
  fernglas: (p) => {
    for (const x of [30, 88]) p.box(x, 34, 42, 56, 16, p.grey);
    p.box(72, 48, 16, 16, 4, p.grey);
    for (const x of [51, 109]) p.disc(x, 78, 14, p.fill(0, 0.5));
  },
  sternwarte: (p) => {
    p.box(40, 66, 80, 42, 3, p.grey);
    p.path([[40, 66], [46, 42], [62, 28], [80, 24], [98, 28], [114, 42], [120, 66]], p.fill(0, 0.3), true);
    p.path([[76, 25], [72, 66], [88, 66], [86, 25]], p.fill(4, 0.7), true);
  },
  orrery: (p) => {
    p.box(62, 100, 36, 10, 3, p.fill(3, 0.6));
    p.path([[80, 100], [80, 58]]);
    p.disc(80, 52, 12, p.fill(3, 0.8));
    p.path([[80, 70], [124, 70], [124, 58]]);
    p.disc(124, 52, 8, p.fill(0, 0.8));
    p.path([[80, 84], [30, 84], [30, 70]]);
    p.disc(30, 64, 6, p.fill(1, 0.8));
  },
  armillar: (p) => {
    p.disc(80, 52, 40);
    p.path([[40, 52], [60, 64], [80, 68], [100, 64], [120, 52]]);
    p.path([[40, 52], [60, 40], [80, 36], [100, 40], [120, 52]]);
    p.path([[58, 20], [102, 84]]);
    p.disc(80, 52, 7, p.fill(3, 0.8));
    p.path([[80, 92], [80, 104]]);
    p.box(58, 104, 44, 8, 3, p.fill(3, 0.6));
  },
  globus: (p) => {
    p.disc(80, 50, 38, p.fill(4, 0.3));
    for (const [x, y] of [[66, 36], [94, 44], [74, 66], [100, 66], [60, 58]] as const) p.disc(x, y, 2.5, p.fill(3, 0.9));
    p.path([[46, 24], [34, 50], [46, 80], [80, 96]]);
    p.path([[80, 96], [80, 104]]);
    p.box(56, 104, 48, 8, 3, p.fill(3, 0.6));
  },
  altfernrohr: (p) => {
    p.path([[24, 78], [130, 26], [138, 40], [32, 90]], p.fill(3, 0.5), true);
    p.path([[60, 68], [66, 80]]);
    p.path([[100, 48], [106, 60]]);
    p.path([[82, 66], [82, 108]]);
    p.path([[62, 108], [102, 108]]);
  },
  merkur: (p) => planet(p, p.grey, [[64, 44, 6], [98, 50, 4], [78, 76, 9], [102, 80, 5]]),
  venus: (p) => planet(p, p.fill(3, 0.45), [], [46, 62, 78]),
  mars: (p) => planet(p, p.fill(1, 0.65), [[68, 50, 10], [96, 76, 7]]),
  jupiter: (p) => {
    planet(p, p.fill(3, 0.35), [], [34, 46, 56, 72, 84]);
    p.disc(96, 66, 6, p.fill(1, 0.8));
  },
  saturn: (p) => {
    p.disc(80, 60, 28, p.fill(3, 0.6));
    p.path([[26, 76], [56, 80], [104, 66], [136, 44], [112, 40]]);
    p.path([[26, 76], [50, 56]]);
  },
  karussell: (p) => {
    p.path([[80, 8], [20, 40], [140, 40]], p.fill(1, 0.5), true);
    p.path([[80, 40], [80, 96]]);
    p.box(24, 96, 112, 12, 4, p.fill(0, 0.4));
    for (const x of [44, 116]) {
      p.path([[x, 40], [x, 96]]);
      p.box(x - 12, 66, 24, 14, 6, p.fill(3, 0.7));
    }
  },
};
