/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  // übernommen aus anderen Simulationen
  optiklaser: 'optiklaser.webp',
  gluehlampe: 'gluehlampe.webp',
  led: 'led-lampe.webp',
  halogen: 'halogenlampe.webp',
  sonne: 'sonne.webp',
  taschenlampe: 'taschenlampe.webp',
  mond: 'mond.webp',
  cd: 'cd.webp',
  auge: 'auge.webp',
  scanner: 'kassenscanner.webp',
  lineal: 'lineal.webp',
  natrium: 'natriumdampflampe.webp',
  neon: 'neonroehre.webp',
  prisma: 'prisma.webp',
  leuchte: 'experimentierleuchte.webp',
  oszilloskop: 'oszilloskop.webp',
  wand: 'ziegelwand.webp',
  lupe: 'lupe.webp',
  blech: 'stahlblech.webp',
  // eigene Fotos (Runde 149)
  hene: 'he-ne-roehre.webp',
  pointer: 'laserpointer.webp',
  rubin: 'rubinstab.webp',
  blitz: 'blitzlampe.webp',
  ndyag: 'nd-yag-stab.webp',
  diode: 'laserdiode.webp',
  spiegel: 'laserspiegel.webp',
  messer: 'laser-entfernungsmesser.webp',
  drucker: 'laserdrucker.webp',
  schneider: 'laserschneider.webp',
  brille: 'laserschutzbrille.webp',
  glasfaser: 'glasfaserkabel.webp',
  warnschild: 'laserwarnzeichen.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

export interface Photo {
  key: ImageKey;
  /** Fertige Bildunterschrift in der Sprache der Seite. */
  caption?: string;
}

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 4) : [];
  const capH = capLines.length ? capLines.length * 15 + 5 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 6) / img.naturalWidth, (pic.h - 6) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 15 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

/** Höhe, die eine Bildunterschrift bei der Breite `w` braucht. */
const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(4, wrap(v, caption, w - 4, 12).length) * 15 + 5 : 0);

/**
 * Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die
 * Reihe (lieber kein Bild als ein gequetschtes).
 */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 180): number {
  const avail = bottom - y;
  if (avail < 62 || w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 112)));
  const tw = Math.min(260, (w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((p) => captionHeight(v, p.caption ?? '', tw)));
  const withCaption = avail - capH >= 56;
  const h = Math.min(maxH + (withCaption ? capH : 0), avail);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  items.forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, p.key, withCaption ? (p.caption ?? '') : ''));
  return h;
}

/**
 * Mehrere Fotoreihen, solange Platz ist: Jede Reihe ist mindestens 115 px hoch,
 * sodass große Bühnen mit Bildern gefüllt werden und am Handy eine Reihe bleibt.
 */
export function photoGrid(v: View, x: number, y: number, w: number, bottom: number, list: readonly Photo[], maxH = 180): number {
  const per = Math.max(1, Math.min(4, Math.floor((w + 8) / 112)));
  const avail = bottom - y;
  const rows = Math.max(1, Math.min(Math.ceil(list.length / per), Math.floor((avail + 8) / 128)));
  const rowH = Math.min(maxH + 40, (avail - (rows - 1) * 8) / rows);
  let used = 0;
  for (let k = 0; k < rows; k++) {
    const part = list.slice(k * per, (k + 1) * per);
    if (!part.length) break;
    const top = y + used;
    const h = photos(v, x, top, w, Math.min(bottom, top + rowH), part, maxH);
    if (!h) break;
    used += h + 8;
  }
  return used;
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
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
    fill: (i, a = 0.4) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}


const lamp = (p: Pen, color: string): void => {
  p.disc(80, 46, 34, color);
  p.box(66, 80, 28, 26, 3, p.grey);
};
const rod = (p: Pen, color: string): void => {
  p.path([[24, 50], [128, 36], [136, 62], [32, 76]], color, true);
  p.disc(132, 49, 13, color);
};
const device = (p: Pen): void => {
  p.box(14, 44, 132, 34, 8, p.grey);
  p.disc(146, 61, 8, p.fill(1, 0.5));
  p.box(44, 78, 12, 24, 2, p.grey);
  p.box(30, 102, 40, 8, 3, p.grey);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  optiklaser: device,
  gluehlampe: (p) => {
    lamp(p, p.fill(3, 0.3));
    p.path([[70, 76], [72, 46], [76, 54], [80, 44], [84, 54], [88, 46], [90, 76]]);
  },
  led: (p) => {
    lamp(p, p.fill(3, 0.45));
    p.path([[46, 46], [114, 46]]);
  },
  halogen: (p) => {
    lamp(p, p.fill(3, 0.2));
    p.box(72, 34, 16, 34, 4, p.fill(3, 0.6));
  },
  sonne: (p) => {
    p.disc(80, 60, 44, p.fill(3, 0.75));
    for (let a = 0; a < 8; a++) {
      const w = (a * Math.PI) / 4;
      p.path([[80 + 49 * Math.cos(w), 60 + 49 * Math.sin(w)], [80 + 58 * Math.cos(w), 60 + 58 * Math.sin(w)]]);
    }
  },
  taschenlampe: (p) => {
    p.box(16, 46, 92, 30, 5, p.grey);
    p.path([[108, 46], [134, 34], [134, 88], [108, 76]], p.grey, true);
    p.path([[140, 38], [152, 28]]);
    p.path([[140, 61], [154, 61]]);
  },
  mond: (p) => {
    p.disc(80, 60, 46, p.grey);
    p.disc(64, 46, 9, p.fill(4, 0.3));
    p.disc(96, 74, 12, p.fill(4, 0.3));
    p.disc(92, 38, 6, p.fill(4, 0.3));
  },
  cd: (p) => {
    p.disc(80, 60, 48, p.fill(0, 0.2));
    p.disc(80, 60, 12, p.grey);
    p.path([[94, 46], [116, 26]]);
  },
  auge: (p) => {
    p.path([[24, 60], [52, 36], [108, 36], [136, 60], [108, 84], [52, 84]], p.fill(5, 0.15), true);
    p.disc(80, 60, 22, p.fill(0, 0.4));
    p.disc(80, 60, 9, p.fill(4, 0.9));
  },
  scanner: (p) => {
    p.path([[50, 24], [112, 24], [124, 48], [88, 56], [82, 100], [62, 100], [68, 52], [46, 46]], p.grey, true);
    p.path([[46, 36], [14, 36]]);
    p.path([[46, 44], [14, 60]]);
  },
  lineal: (p) => {
    p.box(12, 48, 136, 26, 2, p.fill(3, 0.45));
    for (let x = 20; x <= 140; x += 10) p.path([[x, 48], [x, x % 20 ? 58 : 62]]);
  },
  natrium: (p) => {
    p.path([[74, 112], [74, 30], [104, 22]]);
    p.box(96, 14, 36, 16, 6, p.fill(3, 0.8));
  },
  neon: (p) => {
    p.path([[20, 70], [44, 44], [70, 72], [98, 46], [122, 68], [142, 54]]);
    p.disc(20, 70, 5, p.fill(1, 0.7));
    p.disc(142, 54, 5, p.fill(1, 0.7));
  },
  prisma: (p) => p.path([[80, 16], [138, 100], [22, 100]], p.fill(0, 0.18), true),
  leuchte: (p) => {
    p.box(30, 38, 88, 40, 3, p.grey);
    p.box(118, 46, 14, 24, 2, p.fill(3, 0.6));
    p.path([[72, 78], [72, 102]]);
    p.box(52, 102, 40, 8, 2, p.grey);
  },
  oszilloskop: (p) => {
    p.box(18, 28, 124, 70, 6, p.grey);
    p.box(28, 38, 68, 48, 2, p.fill(2, 0.2));
    p.path([[30, 62], [42, 46], [54, 78], [66, 46], [78, 78], [94, 62]]);
    p.disc(114, 52, 7);
    p.disc(114, 76, 7);
  },
  wand: (p) => {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) p.box(20 + c * 32 + (r % 2) * 10, 24 + r * 20, 30, 18, 1, p.fill(1, 0.45));
  },
  lupe: (p) => {
    p.disc(68, 50, 32, p.fill(0, 0.18));
    p.path([[91, 73], [124, 106]]);
  },
  blech: (p) => p.path([[20, 70], [96, 34], [144, 54], [70, 94]], p.fill(4, 0.35), true),
  hene: (p) => {
    p.box(14, 48, 132, 24, 12, p.fill(0, 0.1));
    p.box(34, 54, 92, 12, 2, p.fill(1, 0.35));
    p.box(10, 46, 10, 28, 2, p.grey);
    p.box(140, 46, 10, 28, 2, p.grey);
  },
  pointer: (p) => {
    p.box(30, 50, 100, 18, 9, p.grey);
    p.box(124, 52, 14, 14, 3, p.fill(4, 0.4));
    p.box(60, 44, 18, 8, 3, p.fill(1, 0.6));
  },
  rubin: (p) => rod(p, p.fill(1, 0.55)),
  ndyag: (p) => rod(p, p.fill(4, 0.35)),
  blitz: (p) => {
    for (let k = 0; k < 6; k++) p.path([[52 + k * 10, 36], [62 + k * 10, 84]]);
    p.path([[52, 36], [52, 36], [30, 36]]);
    p.path([[112, 84], [134, 84]]);
  },
  diode: (p) => {
    p.disc(80, 46, 28, p.grey);
    p.box(68, 34, 24, 24, 2, p.fill(1, 0.45));
    p.path([[66, 72], [66, 108]]);
    p.path([[80, 74], [80, 108]]);
    p.path([[94, 72], [94, 108]]);
  },
  spiegel: (p) => {
    p.disc(80, 52, 38, p.grey);
    p.disc(80, 52, 26, p.fill(0, 0.3));
    p.box(70, 90, 20, 18, 2, p.grey);
  },
  messer: (p) => {
    p.box(52, 10, 52, 100, 8, p.grey);
    p.box(60, 24, 36, 26, 3, p.fill(2, 0.3));
    p.disc(78, 74, 10, p.fill(1, 0.7));
    p.box(62, 90, 32, 10, 3);
  },
  drucker: (p) => {
    p.box(20, 40, 120, 56, 6, p.grey);
    p.path([[46, 40], [52, 14], [112, 14], [118, 40]], p.fill(5, 0.15), true);
    p.path([[46, 78], [114, 78], [122, 104], [38, 104]], p.fill(5, 0.15), true);
  },
  schneider: (p) => {
    p.box(12, 34, 136, 66, 6, p.grey);
    p.box(24, 44, 92, 46, 3, p.fill(0, 0.15));
    p.box(40, 70, 44, 14, 2, p.fill(4, 0.35));
    p.path([[70, 44], [70, 70]]);
    p.disc(132, 56, 7, p.fill(1, 0.7));
  },
  brille: (p) => {
    p.box(18, 44, 56, 36, 12, p.fill(2, 0.55));
    p.box(86, 44, 56, 36, 12, p.fill(2, 0.55));
    p.path([[74, 54], [80, 48], [86, 54]]);
    p.path([[18, 52], [4, 44]]);
    p.path([[142, 52], [156, 44]]);
  },
  glasfaser: (p) => {
    for (let k = 0; k < 5; k++) p.path([[12, 100 - k * 4], [60, 80 - k * 6], [100, 50 - k * 6], [146, 20 + k * 14]]);
    for (let k = 0; k < 5; k++) p.disc(146, 20 + k * 14, 3, p.fill(0, 0.8));
  },
  warnschild: (p) => {
    p.path([[80, 12], [146, 106], [14, 106]], p.fill(3, 0.8), true);
    p.disc(80, 72, 8, p.fill(4, 0.9));
    for (let a = 0; a < 8; a++) {
      const w = (a * Math.PI) / 4;
      p.path([[80 + 13 * Math.cos(w), 72 + 13 * Math.sin(w)], [80 + 22 * Math.cos(w), 72 + 22 * Math.sin(w)]]);
    }
  },
};
