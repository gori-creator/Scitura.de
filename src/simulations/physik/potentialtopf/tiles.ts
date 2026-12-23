/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  monochord: 'monochord.webp',
  erreger: 'erreger.webp',
  rolle: 'umlenkrolle.webp',
  gabel: 'stimmgabel.webp',
  oszi: 'oszilloskop.webp',
  roehre: 'beugungsroehre.webp',
  laser: 'laser.webp',
  prisma: 'prisma.webp',
  led: 'led.webp',
  brenner: 'brenner.webp',
  neon: 'neonroehre.webp',
  karotten: 'karotten.webp',
  bete: 'rote-bete.webp',
  jeans: 'jeansstoff.webp',
  bonbons: 'gelbe-bonbons.webp',
  methylen: 'methylenblau.webp',
  permanganat: 'kaliumpermanganat.webp',
  creme: 'sonnencreme.webp',
  chip: 'chip.webp',
  wafer: 'siliciumscheibe.webp',
  lupe: 'lupe.webp',
  monitor: 'monitor.webp',
  gitarre: 'gitarre.webp',
  seil: 'springseil.webp',
  schachtel: 'kugel-in-schachtel.webp',
  schale: 'murmel-in-schale.webp',
  spektro: 'spektrometer.webp',
  knicklicht: 'knicklicht.webp',
  marker: 'textmarker.webp',
  kuevetten: 'kuevetten.webp',
  punkte: 'quantenpunkte.webp',
  uvlampe: 'uv-lampe.webp',
  tunnel: 'rastertunnelmikroskop.webp',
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

/** Höhe, die eine Bildunterschrift bei der Breite `w` braucht. */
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

const bottle = (p: Pen, x: number, col: number): void => {
  p.box(x - 6, 24, 12, 14, 2, p.grey);
  p.box(x - 15, 36, 30, 66, 7, p.grey);
  p.box(x - 12, 56, 24, 42, 5, p.fill(col, 0.6));
};
const heap = (p: Pen, col: number): void => {
  p.path([[28, 92], [50, 62], [70, 52], [96, 50], [118, 68], [132, 92]], p.fill(col, 0.7), true);
  p.path([[18, 92], [142, 92], [128, 102], [32, 102]], p.grey, true);
};
const screen = (p: Pen, x: number, y: number, w: number, h: number): void => {
  p.box(x, y, w, h, 4, p.grey);
  p.box(x + 6, y + 6, w - 12, h - 12, 2, p.fill(0, 0.25));
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  monochord: (p) => {
    p.box(12, 50, 136, 40, 3, p.fill(3, 0.3));
    p.disc(80, 70, 9, p.grey);
    p.path([[18, 40], [142, 40]]);
    p.path([[26, 40], [26, 50]]);
    p.path([[134, 40], [134, 50]]);
  },
  erreger: (p) => {
    p.box(40, 50, 80, 58, 5, p.grey);
    p.box(74, 14, 12, 36, 2, p.fill(0, 0.3));
    for (let i = 0; i < 4; i++) p.path([[52, 64 + i * 9], [108, 64 + i * 9]]);
  },
  rolle: (p) => {
    p.disc(80, 34, 24, p.grey);
    p.disc(80, 34, 5, p.fill(0, 0.8));
    p.path([[80, 40], [80, 90]]);
    p.box(62, 90, 36, 22, 3, p.grey);
    p.path([[104, 34], [104, 108]]);
  },
  gabel: (p) => {
    p.path([[62, 14], [62, 62], [72, 74], [88, 74], [98, 62], [98, 14]]);
    p.path([[80, 74], [80, 110]]);
    p.path([[48, 30], [44, 46], [48, 62]]);
    p.path([[112, 30], [116, 46], [112, 62]]);
  },
  oszi: (p) => {
    screen(p, 14, 26, 132, 72);
    p.curve(24, 100, (x) => 62 - 18 * Math.sin(x / 10));
    for (const y of [44, 62, 80]) p.disc(130, y, 6, p.grey);
  },
  roehre: (p) => {
    p.box(12, 50, 76, 20, 8, p.grey);
    p.disc(114, 60, 38, p.fill(2, 0.15));
    p.disc(114, 60, 22);
    p.disc(114, 60, 10);
    p.path([[34, 60], [76, 60]]);
  },
  laser: (p) => {
    p.box(14, 46, 92, 28, 6, p.grey);
    p.path([[106, 60], [150, 60]]);
    p.box(48, 74, 20, 30, 2, p.grey);
  },
  prisma: (p) => {
    p.path([[80, 18], [130, 100], [30, 100]], p.fill(0, 0.15), true);
    p.path([[8, 74], [56, 62]]);
    [1, 3, 2, 0, 4].forEach((c, i) => {
      p.g.save();
      p.g.strokeStyle = p.fill(c, 0.9);
      p.path([[104, 62], [152, 70 + i * 8]]);
      p.g.restore();
    });
  },
  led: (p) => {
    p.disc(80, 48, 32, p.fill(3, 0.35));
    p.box(68, 76, 24, 26, 3, p.grey);
    for (let i = 0; i < 3; i++) p.path([[68, 84 + i * 7], [92, 84 + i * 7]]);
  },
  brenner: (p) => {
    p.box(72, 40, 16, 62, 2, p.grey);
    p.box(52, 102, 56, 10, 3, p.grey);
    p.path([[80, 6], [68, 30], [80, 40], [92, 30]], p.fill(0, 0.5), true);
  },
  neon: (p) => {
    p.box(12, 14, 136, 92, 4, p.grey);
    p.g.save();
    p.g.lineWidth = 7;
    p.g.strokeStyle = p.fill(1, 0.85);
    p.curve(28, 132, (x) => 60 + 18 * Math.sin(x / 17));
    p.g.restore();
  },
  karotten: (p) => {
    for (const x of [50, 80, 110]) {
      p.path([[x - 11, 34], [x + 11, 34], [x, 108]], p.fill(3, 0.7), true);
      p.path([[x, 34], [x - 9, 12]]);
      p.path([[x, 34], [x + 9, 12]]);
    }
  },
  bete: (p) => {
    p.disc(62, 66, 34, p.fill(4, 0.65));
    p.disc(112, 76, 26, p.fill(4, 0.4));
    p.disc(112, 76, 14);
    p.path([[62, 32], [52, 8]]);
    p.path([[62, 32], [76, 10]]);
  },
  jeans: (p) => {
    p.path([[24, 46], [106, 22], [140, 56], [58, 86]], p.fill(0, 0.65), true);
    p.path([[24, 46], [24, 64], [58, 104], [140, 74], [140, 56]]);
    p.path([[58, 86], [58, 104]]);
  },
  bonbons: (p) => {
    for (const [x, y] of [[62, 46], [98, 50], [46, 76], [82, 80], [112, 80]] as const) p.disc(x, y, 18, p.fill(3, 0.55));
  },
  methylen: (p) => heap(p, 0),
  permanganat: (p) => heap(p, 4),
  creme: (p) => {
    p.path([[56, 20], [104, 20], [96, 92], [64, 92]], p.grey, true);
    p.box(66, 92, 28, 18, 3, p.fill(0, 0.4));
    p.disc(80, 50, 11, p.fill(3, 0.6));
  },
  chip: (p) => {
    p.box(36, 36, 88, 48, 4, p.grey);
    p.disc(46, 46, 3);
    for (let i = 0; i < 7; i++) {
      p.path([[44 + i * 12, 36], [44 + i * 12, 24]]);
      p.path([[44 + i * 12, 84], [44 + i * 12, 96]]);
    }
  },
  wafer: (p) => {
    p.disc(80, 60, 48, p.grey);
    for (let i = -2; i <= 2; i++) {
      p.path([[80 + i * 16, 22], [80 + i * 16, 98]]);
      p.path([[42, 60 + i * 16], [118, 60 + i * 16]]);
    }
  },
  lupe: (p) => {
    p.disc(68, 52, 32, p.fill(0, 0.18));
    p.path([[92, 76], [128, 108]]);
  },
  monitor: (p) => {
    screen(p, 24, 16, 112, 72);
    p.path([[80, 88], [80, 102]]);
    p.path([[58, 104], [102, 104]]);
  },
  gitarre: (p) => {
    p.disc(50, 70, 30, p.fill(3, 0.4));
    p.disc(82, 60, 22, p.fill(3, 0.4));
    p.disc(58, 68, 9, p.grey);
    p.path([[88, 56], [144, 24], [150, 32], [94, 66]], p.grey, true);
    p.path([[40, 80], [146, 28]]);
  },
  seil: (p) => {
    p.box(12, 44, 14, 34, 5, p.fill(1, 0.5));
    p.box(134, 44, 14, 34, 5, p.fill(1, 0.5));
    p.curve(26, 134, (x) => 62 + 30 * Math.sin(((x - 26) / 108) * Math.PI));
    p.curve(26, 134, (x) => 62 - 30 * Math.sin(((x - 26) / 108) * Math.PI));
  },
  schachtel: (p) => {
    p.path([[24, 48], [136, 48], [124, 100], [36, 100]], p.fill(3, 0.3), true);
    p.path([[24, 48], [44, 24], [116, 24], [136, 48]]);
    p.disc(94, 78, 14, p.fill(0, 0.8));
  },
  schale: (p) => {
    p.curve(20, 140, (x) => 100 - ((x - 80) * (x - 80)) / 75);
    p.disc(80, 88, 11, p.fill(0, 0.8));
    p.path([[44, 76], [58, 86], [52, 90]]);
  },
  spektro: (p) => {
    p.box(22, 44, 116, 56, 8, p.grey);
    p.box(34, 30, 34, 14, 3, p.fill(0, 0.3));
    [4, 0, 2, 3, 1].forEach((c, i) => p.box(78 + i * 10, 60, 8, 24, 1, p.fill(c, 0.8)));
  },
  knicklicht: (p) => {
    [0, 2, 3].forEach((c, i) => {
      p.g.save();
      p.g.lineWidth = 11;
      p.g.strokeStyle = p.fill(c, 0.8);
      p.path([[30 + i * 22, 100], [86 + i * 22, 22]]);
      p.g.restore();
    });
  },
  marker: (p) => {
    [3, 2, 4].forEach((c, i) => {
      p.box(42 + i * 28, 34, 20, 70, 6, p.fill(c, 0.6));
      p.box(46 + i * 28, 18, 12, 16, 3, p.grey);
    });
  },
  kuevetten: (p) => {
    [1, 3, 2, 0].forEach((c, i) => {
      p.box(26 + i * 30, 22, 20, 80, 3, p.grey);
      p.box(28 + i * 30, 46, 16, 54, 2, p.fill(c, 0.6));
    });
  },
  punkte: (p) => {
    [0, 2, 3, 1].forEach((c, i) => bottle(p, 32 + i * 32, c));
  },
  uvlampe: (p) => {
    p.box(30, 16, 100, 26, 8, p.grey);
    p.box(40, 42, 80, 10, 4, p.fill(4, 0.8));
    for (let i = 0; i < 5; i++) p.path([[48 + i * 16, 60], [36 + i * 22, 104]]);
  },
  tunnel: (p) => {
    p.path([[70, 12], [90, 12], [80, 66]], p.grey, true);
    for (let i = 0; i < 8; i++) p.disc(24 + i * 16, 84, 8, p.fill(0, 0.5));
    for (let i = 0; i < 7; i++) p.disc(32 + i * 16, 98, 8, p.fill(0, 0.3));
  },
};
