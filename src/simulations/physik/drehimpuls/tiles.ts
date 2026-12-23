/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, text, wrap, type Message, type View } from './common';

export const IMAGES = {
  rad: 'fahrradrad.webp',
  dose: 'dose-seitlich.webp',
  cd: 'cd.webp',
  fussball: 'fussball.webp',
  stahlkugel: 'stahlkugel.webp',
  fahrrad: 'fahrrad.webp',
  erde: 'erde.webp',
  sonne: 'sonne.webp',
  tuer: 'haustuer.webp',
  wagenrad: 'wagen-rad.webp',
  windrad: 'windrad.webp',
  turbine: 'turbinenrad.webp',
  waschmaschine: 'waschmaschine.webp',
  satellit: 'gps-satellit.webp',
  stoppuhr: 'stoppuhr.webp',
  pingpong: 'tischtennisball.webp',
  stosskugel: 'stosskugel.webp',
  stab: 'holzstab.webp',
  ring: 'ring.webp',
  rugby: 'rugbyball.webp',
  schubkarre: 'schubkarre.webp',
  orange: 'orange.webp',
  stuhl: 'drehstuhl.webp',
  hantel: 'hanteln.webp',
  laeuferin: 'eiskunstlaeuferin.webp',
  springer: 'turmspringer.webp',
  karussell: 'spielplatzkarussell.webp',
  kreisel: 'spielzeugkreisel.webp',
  gyroskop: 'gyroskop.webp',
  plattenspieler: 'plattenspieler.webp',
  schwungrad: 'schwungrad.webp',
  felge: 'felge-am-seil.webp',
  rolle: 'papprolle.webp',
  komet: 'komet.webp',
  schluessel: 'drehmomentschluessel.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Höhe, die eine Bildunterschrift bei der Breite `w` braucht. */
const captionHeight = (v: View, caption: string, w: number): number => (caption ? Math.min(3, wrap(v, caption, w - 4, 12).length) * 15 + 4 : 0);

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 15 + 4 : 0;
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
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.22);
      g.fillRect(pic.x, pic.y, pic.w, pic.h);
    }
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 14 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

export interface Photo {
  key: ImageKey;
  /** Fertiger Text der Bildunterschrift. */
  caption?: string;
}

/** Fotos nebeneinander in `r`; bei zu wenig Platz entfällt die Reihe. Gibt die Zahl der Kacheln zurück. */
export function photos(v: View, r: Rect, list: readonly Photo[], maxH = 170): number {
  if (r.h < 52 || r.w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((r.w + 8) / 118)));
  const tw = Math.min(240, (r.w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const capH = Math.max(...items.map((p) => captionHeight(v, p.caption ?? '', tw)));
  const withCaption = r.h - capH >= 44;
  const h = Math.min(maxH + (withCaption ? capH : 0), r.h);
  const start = r.x + (r.w - n * tw - (n - 1) * 8) / 2;
  items.forEach((p, i) => drawTile(v, { x: start + i * (tw + 8), y: r.y, w: tw, h }, p.key, withCaption ? p.caption : ''));
  return n;
}

/** Meldung und darunter die Fotos zum Thema. */
export function foot(v: View, r: Rect, message: Message, keys: readonly ImageKey[]): void {
  const h = banner(v, r.x, r.y, r.w, message);
  photos(
    v,
    { x: r.x, y: r.y + h + 6, w: r.w, h: r.h - h - 6 },
    keys.map((key) => ({ key, caption: v.tr(`ph_${key}`) })),
  );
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

const spokes = (p: Pen, x: number, y: number, r: number, n: number): void => {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    p.path([[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]]);
  }
};

const ball = (p: Pen, c: number, r = 44): void => {
  p.disc(80, 60, r, p.fill(c, 0.45));
  p.disc(80 - r * 0.35, 60 - r * 0.35, r * 0.16, p.grey);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  rad: (p) => {
    p.disc(80, 60, 50, p.grey);
    p.disc(80, 60, 42);
    spokes(p, 80, 60, 42, 12);
    p.disc(80, 60, 6, p.fill(0, 0.6));
  },
  dose: (p) => {
    p.box(52, 18, 56, 88, 6, p.grey);
    for (let i = 1; i < 7; i++) p.path([[52, 18 + i * 12], [108, 18 + i * 12]]);
    p.box(56, 10, 48, 8, 3, p.fill(4, 0.4));
  },
  cd: (p) => {
    p.disc(80, 60, 50, p.fill(0, 0.2));
    p.disc(80, 60, 34, p.fill(4, 0.2));
    p.disc(80, 60, 9, p.grey);
  },
  fussball: (p) => {
    p.disc(80, 60, 48, p.grey);
    p.path([[80, 44], [96, 56], [90, 74], [70, 74], [64, 56]], p.fill(1, 0.45), true);
    spokes(p, 80, 60, 48, 5);
  },
  stahlkugel: (p) => ball(p, 0),
  fahrrad: (p) => {
    p.disc(42, 76, 28);
    p.disc(118, 76, 28);
    p.path([[42, 76], [66, 44], [104, 44], [118, 76], [80, 76], [42, 76]]);
    p.path([[80, 76], [62, 30], [74, 30]]);
    p.path([[104, 44], [98, 24], [112, 24]]);
  },
  erde: (p) => {
    p.disc(80, 60, 48, p.fill(0, 0.5));
    p.path([[50, 40], [70, 30], [86, 44], [74, 62], [56, 56]], p.fill(2, 0.6), true);
    p.path([[92, 68], [116, 60], [108, 88], [90, 92]], p.fill(2, 0.6), true);
  },
  sonne: (p) => {
    p.disc(80, 60, 30, p.fill(3, 0.8));
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.path([[80 + Math.cos(a) * 36, 60 + Math.sin(a) * 36], [80 + Math.cos(a) * 52, 60 + Math.sin(a) * 52]]);
    }
  },
  tuer: (p) => {
    p.box(46, 8, 68, 106, 3, p.fill(3, 0.4));
    p.box(56, 18, 48, 34, 2);
    p.box(56, 62, 48, 40, 2);
    p.disc(104, 64, 4, p.grey);
  },
  wagenrad: (p) => {
    p.disc(80, 60, 50, p.fill(1, 0.15));
    p.disc(80, 60, 30, p.grey);
    spokes(p, 80, 60, 30, 5);
    p.disc(80, 60, 8, p.fill(0, 0.5));
  },
  windrad: (p) => {
    p.path([[76, 112], [78, 46], [82, 46], [84, 112]], p.grey, true);
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      p.path([[80, 44], [80 + Math.cos(a) * 40, 44 + Math.sin(a) * 40], [80 + Math.cos(a + 0.2) * 16, 44 + Math.sin(a + 0.2) * 16]], p.grey, true);
    }
    p.disc(80, 44, 5, p.fill(0, 0.6));
  },
  turbine: (p) => {
    p.disc(80, 60, 30, p.grey);
    p.disc(80, 60, 10, p.fill(0, 0.5));
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.disc(80 + Math.cos(a) * 40, 60 + Math.sin(a) * 40, 9, p.fill(4, 0.3));
    }
  },
  waschmaschine: (p) => {
    p.box(36, 10, 88, 102, 6, p.grey);
    p.path([[36, 34], [124, 34]]);
    p.disc(80, 72, 30, p.fill(0, 0.2));
    p.disc(80, 72, 20);
    p.disc(108, 22, 6);
  },
  satellit: (p) => {
    p.box(62, 40, 36, 40, 4, p.fill(3, 0.5));
    for (const x of [14, 104]) {
      p.box(x, 46, 42, 28, 2, p.fill(0, 0.5));
      p.path([[x + 14, 46], [x + 14, 74]]);
      p.path([[x + 28, 46], [x + 28, 74]]);
    }
    p.path([[80, 40], [80, 24]]);
    p.disc(80, 22, 6, p.grey);
  },
  stoppuhr: (p) => {
    p.disc(80, 68, 40, p.grey);
    p.disc(80, 68, 30);
    p.box(72, 14, 16, 12, 3, p.fill(1, 0.6));
    p.path([[80, 68], [80, 44]]);
    p.path([[80, 68], [96, 76]]);
  },
  pingpong: (p) => ball(p, 3, 34),
  stosskugel: (p) => ball(p, 4),
  stab: (p) => {
    p.box(10, 52, 140, 16, 7, p.fill(3, 0.5));
    p.path([[24, 58], [138, 58]]);
  },
  ring: (p) => {
    p.disc(80, 60, 46, p.fill(3, 0.6));
    p.disc(80, 60, 34, p.grey);
  },
  rugby: (p) => {
    p.path([[20, 60], [42, 36], [80, 28], [118, 36], [140, 60], [118, 84], [80, 92], [42, 84]], p.fill(1, 0.4), true);
    p.path([[58, 60], [102, 60]]);
    for (let i = 0; i < 4; i++) p.path([[66 + i * 9, 52], [66 + i * 9, 68]]);
  },
  schubkarre: (p) => {
    p.path([[30, 34], [116, 34], [100, 74], [52, 74]], p.fill(2, 0.4), true);
    p.disc(40, 92, 17, p.grey);
    p.path([[44, 88], [146, 46]]);
    p.path([[98, 74], [108, 108]]);
  },
  orange: (p) => {
    p.disc(80, 66, 42, p.fill(3, 0.8));
    p.path([[80, 24], [98, 10], [112, 20], [94, 30]], p.fill(2, 0.7), true);
  },
  stuhl: (p) => {
    p.box(46, 58, 68, 14, 6, p.fill(0, 0.4));
    p.box(98, 14, 14, 46, 6, p.fill(0, 0.4));
    p.path([[80, 72], [80, 96]]);
    for (const x of [46, 62, 98, 114]) {
      p.path([[80, 96], [x, 108]]);
      p.disc(x, 110, 4, p.grey);
    }
  },
  hantel: (p) => {
    p.box(56, 54, 48, 12, 4, p.grey);
    for (const x of [30, 104]) p.box(x, 34, 26, 52, 8, p.fill(4, 0.5));
  },
  laeuferin: (p) => {
    p.disc(80, 20, 11, p.fill(3, 0.6));
    p.path([[72, 32], [88, 32], [86, 62], [74, 62]], p.fill(1, 0.5), true);
    p.path([[72, 38], [44, 26], [46, 18], [76, 32]], p.fill(1, 0.3), true);
    p.path([[88, 38], [116, 26], [114, 18], [84, 32]], p.fill(1, 0.3), true);
    p.path([[74, 62], [86, 62], [110, 84], [94, 86], [84, 74], [82, 106], [74, 106]], p.grey, true);
    p.path([[64, 110], [94, 110]]);
  },
  springer: (p) => {
    p.disc(70, 46, 26, p.fill(1, 0.4));
    p.disc(56, 32, 11, p.fill(3, 0.6));
    p.path([[70, 46], [96, 40], [90, 66], [70, 62]], p.grey, true);
    p.path([[10, 96], [150, 96]]);
    p.path([[20, 104], [50, 100], [80, 106], [120, 100], [144, 106]]);
  },
  karussell: (p) => {
    p.path([[14, 76], [80, 58], [146, 76], [80, 96]], p.fill(0, 0.4), true);
    p.path([[80, 76], [80, 32]]);
    p.disc(80, 28, 6, p.fill(1, 0.7));
    for (const x of [34, 80, 126]) p.path([[x, x === 80 ? 92 : 78], [x, x === 80 ? 62 : 56], [80, 36]]);
  },
  kreisel: (p) => {
    p.path([[34, 46], [126, 46], [80, 104]], p.fill(1, 0.5), true);
    p.box(46, 34, 68, 12, 5, p.fill(0, 0.5));
    p.box(74, 10, 12, 24, 4, p.grey);
  },
  gyroskop: (p) => {
    p.disc(80, 56, 42);
    p.disc(80, 56, 34, p.grey);
    p.box(46, 50, 68, 12, 5, p.fill(3, 0.5));
    p.path([[80, 14], [80, 98]]);
    p.box(56, 98, 48, 10, 4, p.fill(4, 0.5));
  },
  plattenspieler: (p) => {
    p.box(16, 24, 128, 80, 8, p.grey);
    p.disc(66, 64, 34, p.fill(1, 0.25));
    p.disc(66, 64, 9, p.fill(3, 0.8));
    p.path([[122, 38], [122, 74], [96, 88]]);
    p.disc(122, 38, 6, p.fill(0, 0.5));
  },
  schwungrad: (p) => {
    p.disc(80, 60, 48, p.fill(4, 0.35));
    p.disc(80, 60, 36, p.grey);
    spokes(p, 80, 60, 36, 6);
    p.disc(80, 60, 10, p.fill(0, 0.6));
  },
  felge: (p) => {
    p.path([[80, 4], [80, 38]]);
    p.path([[44, 62], [116, 62]]);
    p.disc(108, 62, 30, p.grey);
    p.disc(108, 62, 22);
    p.disc(80, 62, 5, p.fill(0, 0.6));
    p.disc(108, 62, 5, p.fill(0, 0.6));
  },
  rolle: (p) => {
    p.disc(80, 60, 46, p.fill(3, 0.4));
    p.disc(80, 60, 28, p.grey);
  },
  komet: (p) => {
    p.path([[108, 34], [20, 92], [34, 100], [116, 46]], p.fill(0, 0.25), true);
    p.disc(114, 36, 14, p.fill(3, 0.6));
  },
  schluessel: (p) => {
    p.box(36, 54, 104, 12, 5, p.grey);
    p.box(112, 50, 34, 20, 6, p.fill(1, 0.5));
    p.disc(30, 60, 18, p.fill(4, 0.4));
    p.disc(30, 60, 8, p.grey);
  },
};
