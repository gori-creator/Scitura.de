/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, text, wrap, type Message, type View } from './common';

export const IMAGES = {
  turm: 'wasserturm.webp',
  pumpe: 'pumpe.webp',
  honig: 'honig.webp',
  oel: 'oel.webp',
  glas: 'wasser.webp',
  auto: 'auto.webp',
  tank: 'wassertank.webp',
  fahrrad: 'fahrrad.webp',
  feder: 'vogelfeder.webp',
  fussball: 'fussball.webp',
  drachen: 'drachen.webp',
  delfin: 'delfin.webp',
  fisch: 'fisch.webp',
  rohr: 'rohrleitung.webp',
  flugzeug: 'flugzeug.webp',
  windrad: 'windrad.webp',
  bus: 'wasserstoff-bus.webp',
  eimer: 'luft-eimer.webp',
  becher: 'messbecher.webp',
  ventilator: 'ventilator.webp',
  uhr: 'stoppuhr.webp',
  ballon: 'heissluftballon.webp',
  schlauch: 'gartenschlauch.webp',
  hahn: 'wasserhahn.webp',
  strahlpumpe: 'wasserstrahlpumpe.webp',
  spruehflasche: 'spruehflasche.webp',
  lochflasche: 'flasche-loecher.webp',
  windkanal: 'windkanal.webp',
  fallschirm: 'fallschirm.webp',
  rennrad: 'rennradfahrerin.webp',
  lkw: 'lkw.webp',
  profil: 'fluegelprofil.webp',
  rauch: 'kerzenrauch.webp',
  segler: 'segelflugzeug.webp',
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
export function photos(v: View, r: Rect, list: readonly Photo[], maxH = 170, maxW = 240): number {
  if (r.h < 52 || r.w < 90 || !list.length) return 0;
  const n = Math.min(list.length, Math.max(1, Math.floor((r.w + 8) / 118)));
  const tw = Math.min(maxW, (r.w - (n - 1) * 8) / n);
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

type Draw = (p: Pen) => void;

/** Rumpf, Flügel und Leitwerk eines Flugzeugs (auch Segelflugzeug). */
const plane = (p: Pen, wing: number): void => {
  p.path([[16, 62], [28, 52], [128, 52], [148, 60], [128, 68], [30, 68]], p.fill(0), true);
  p.path([[72, 66], [96, 66], [72 - wing / 4, 90], [58 - wing / 4, 90]], p.grey, true);
  p.path([[24, 54], [16, 28], [32, 28], [46, 54]], p.fill(0), true);
};

const wheel = (p: Pen, x: number, y: number, r: number): void => {
  p.disc(x, y, r, p.grey);
  p.disc(x, y, r * 0.3);
};

const bikeFrame = (p: Pen): void => {
  wheel(p, 42, 82, 25);
  wheel(p, 118, 82, 25);
  p.path([[42, 82], [68, 52], [106, 52], [118, 82]]);
  p.path([[68, 52], [80, 82], [106, 52]]);
  p.path([[42, 82], [80, 82]]);
  p.path([[64, 44], [72, 44]]);
  p.path([[106, 52], [102, 40], [112, 40]]);
};

const jar = (p: Pen, f: string): void => {
  p.box(44, 40, 72, 68, 14, f);
  p.box(52, 26, 56, 14, 4, p.grey);
};

const DRAWINGS: Record<ImageKey, Draw> = {
  turm: (p) => {
    p.box(46, 8, 68, 36, 8, p.fill(0));
    p.path([[64, 44], [58, 114]]);
    p.path([[96, 44], [102, 114]]);
    p.path([[62, 70], [98, 70]]);
    p.path([[60, 92], [100, 92]]);
  },
  pumpe: (p) => {
    p.box(24, 36, 62, 54, 8, p.fill(0));
    p.disc(108, 66, 30, p.grey);
    p.box(98, 12, 20, 28, 2, p.fill(0));
    p.box(132, 56, 20, 20, 2, p.fill(0));
    p.box(20, 92, 118, 12, 3);
  },
  honig: (p) => {
    jar(p, p.fill(3, 0.7));
    p.path([[104, 24], [134, 4]]);
  },
  oel: (p) => {
    p.box(62, 46, 38, 66, 10, p.fill(3, 0.45));
    p.box(72, 22, 18, 24, 2);
    p.box(70, 10, 22, 12, 3, p.grey);
  },
  glas: (p) => {
    p.path([[46, 14], [114, 14], [104, 108], [56, 108]], undefined, true);
    p.path([[51, 50], [109, 50], [104, 108], [56, 108]], p.fill(0, 0.35), true);
  },
  auto: (p) => {
    p.path([[16, 80], [18, 62], [44, 58], [62, 38], [108, 38], [128, 58], [146, 64], [146, 82]], p.fill(0), true);
    p.path([[66, 44], [86, 44], [86, 58], [54, 58]], p.grey, true);
    p.path([[92, 44], [106, 44], [118, 58], [92, 58]], p.grey, true);
    wheel(p, 44, 84, 14);
    wheel(p, 118, 84, 14);
  },
  tank: (p) => {
    p.box(42, 14, 76, 96, 14, p.grey);
    p.box(72, 30, 14, 66, 4, p.fill(0));
    p.box(74, 108, 12, 8, 2);
  },
  fahrrad: bikeFrame,
  feder: (p) => {
    p.path([[20, 92], [50, 62], [90, 34], [138, 20], [126, 46], [94, 70], [54, 78], [20, 92]], p.grey, true);
    p.path([[10, 102], [138, 20]]);
  },
  fussball: (p) => {
    p.disc(80, 60, 46);
    p.path([[80, 42], [98, 55], [91, 76], [69, 76], [62, 55]], p.fill(0, 0.8), true);
    for (const [a, b, c, d] of [[80, 42, 80, 14], [98, 55, 124, 46], [91, 76, 106, 100], [69, 76, 54, 100], [62, 55, 36, 46]] as const) p.path([[a, b], [c, d]]);
  },
  drachen: (p) => {
    p.path([[80, 6], [112, 46], [80, 92], [48, 46]], p.fill(1), true);
    p.path([[80, 6], [80, 92]]);
    p.path([[48, 46], [112, 46]]);
    p.path([[80, 92], [92, 102], [72, 108], [86, 118]]);
  },
  delfin: (p) => {
    p.path([[20, 90], [34, 62], [66, 40], [104, 38], [138, 56], [150, 60], [132, 68], [100, 70], [62, 74], [36, 84], [46, 104], [24, 98]], p.fill(0), true);
    p.path([[74, 40], [82, 18], [98, 38]], p.fill(0), true);
    p.disc(122, 54, 3, p.fill(0, 1));
  },
  fisch: (p) => {
    p.path([[24, 60], [54, 36], [104, 36], [140, 60], [104, 84], [54, 84]], p.fill(1), true);
    p.path([[30, 60], [8, 38], [12, 60], [8, 82]], p.fill(1), true);
    p.disc(118, 54, 4, p.fill(0, 1));
  },
  rohr: (p) => {
    p.box(8, 46, 144, 30, 6, p.fill(2, 0.45));
    p.box(48, 40, 10, 42, 2, p.grey);
    p.box(102, 40, 10, 42, 2, p.grey);
  },
  flugzeug: (p) => plane(p, 30),
  windrad: (p) => {
    p.path([[76, 112], [78, 46], [84, 46], [86, 112]], p.grey, true);
    p.disc(81, 44, 6, p.fill(0));
    p.path([[81, 40], [76, 6], [86, 10]], p.fill(0), true);
    p.path([[85, 46], [122, 62], [116, 72]], p.fill(0), true);
    p.path([[77, 46], [44, 66], [42, 56]], p.fill(0), true);
  },
  bus: (p) => {
    p.box(12, 36, 138, 52, 8, p.fill(0));
    for (let x = 20; x < 130; x += 24) p.box(x, 44, 18, 18, 2, p.grey);
    wheel(p, 40, 90, 12);
    wheel(p, 118, 90, 12);
  },
  eimer: (p) => {
    p.path([[38, 34], [122, 34], [108, 108], [52, 108]], p.grey, true);
    p.path([[42, 56], [118, 56]]);
    p.path([[38, 34], [56, 8], [104, 8], [122, 34]]);
  },
  becher: (p) => {
    p.path([[40, 14], [112, 14], [108, 108], [46, 108]], p.grey, true);
    p.path([[112, 30], [136, 38], [132, 72], [110, 82]]);
    for (let y = 36; y < 100; y += 16) p.path([[48, y], [62, y]]);
  },
  ventilator: (p) => {
    p.disc(80, 48, 40);
    p.path([[80, 48], [74, 14], [98, 22]], p.fill(0), true);
    p.path([[80, 48], [112, 60], [96, 78]], p.fill(0), true);
    p.path([[80, 48], [52, 72], [46, 46]], p.fill(0), true);
    p.disc(80, 48, 8, p.grey);
    p.box(62, 98, 36, 14, 4, p.grey);
    p.path([[80, 88], [80, 98]]);
  },
  uhr: (p) => {
    p.disc(80, 68, 44, p.grey);
    p.box(72, 8, 16, 14, 3, p.fill(1));
    p.path([[80, 68], [80, 38]]);
    p.path([[80, 68], [100, 80]]);
  },
  ballon: (p) => {
    p.path([[80, 6], [112, 22], [118, 50], [94, 80], [66, 80], [42, 50], [48, 22]], p.fill(1), true);
    p.path([[68, 80], [72, 98]]);
    p.path([[92, 80], [88, 98]]);
    p.box(68, 98, 24, 16, 2, p.fill(3, 0.6));
  },
  schlauch: (p) => {
    p.disc(62, 70, 34);
    p.disc(62, 70, 22);
    p.path([[96, 70], [118, 62], [138, 40]]);
    p.box(130, 26, 18, 16, 3, p.fill(3, 0.7));
    p.path([[148, 28], [156, 18]]);
    p.path([[150, 34], [160, 30]]);
  },
  hahn: (p) => {
    p.path([[12, 32], [92, 32], [112, 46], [114, 66], [96, 66], [92, 52], [12, 52]], p.grey, true);
    p.box(58, 16, 24, 16, 3, p.fill(0));
    p.path([[46, 14], [94, 14]]);
    p.path([[104, 74], [105, 112]]);
  },
  strahlpumpe: (p) => {
    p.path([[62, 8], [98, 8], [86, 46], [86, 56], [98, 112], [62, 112], [74, 56], [74, 46]], p.grey, true);
    p.path([[86, 50], [132, 50]]);
    p.path([[86, 62], [132, 62]]);
    p.path([[80, 14], [80, 46]]);
  },
  spruehflasche: (p) => {
    p.box(56, 52, 50, 62, 12, p.fill(0, 0.35));
    p.box(68, 34, 26, 18, 2, p.grey);
    p.path([[68, 34], [66, 18], [112, 18], [112, 28], [94, 30]], p.fill(1), true);
    p.path([[82, 36], [70, 60]]);
    for (const y of [12, 22, 32]) p.disc(132, y, 2, p.fill(0, 1));
  },
  lochflasche: (p) => {
    p.box(34, 16, 44, 96, 10, p.fill(0, 0.3));
    p.box(46, 6, 20, 10, 2);
    for (const [y, x] of [[44, 110], [66, 134], [90, 112]] as const) {
      p.disc(78, y, 2.5, p.fill(0, 1));
      p.path([[78, y], [(78 + x) / 2, y + 6], [x, 108]]);
    }
  },
  windkanal: (p) => {
    p.path([[6, 20], [46, 40], [112, 40], [154, 20]]);
    p.path([[6, 100], [46, 80], [112, 80], [154, 100]]);
    p.path([[62, 64], [72, 52], [96, 56], [108, 64]], p.fill(1), true);
    for (const y of [48, 72]) p.path([[50, y], [60, y - 2]]);
  },
  fallschirm: (p) => {
    p.path([[16, 52], [26, 24], [52, 8], [108, 8], [134, 24], [144, 52], [112, 44], [80, 52], [48, 44]], p.fill(1), true);
    for (const x of [16, 48, 112, 144]) p.path([[x, x === 48 || x === 112 ? 44 : 52], [80, 98]]);
    p.box(68, 98, 24, 18, 3, p.fill(0));
  },
  // Rennrad ohne Person: flacher Rahmen, tiefer Lenker
  rennrad: (p) => {
    wheel(p, 40, 80, 27);
    wheel(p, 120, 80, 27);
    p.path([[40, 80], [66, 46], [106, 46], [120, 80]]);
    p.path([[63, 36], [80, 82], [106, 46]]);
    p.path([[40, 80], [80, 82]]);
    p.disc(80, 82, 7, p.fill(1));
    p.path([[52, 36], [74, 36]]);
    p.path([[106, 46], [104, 36], [120, 36], [126, 44], [120, 52], [112, 52]]);
  },
  lkw: (p) => {
    p.box(8, 24, 96, 60, 4, p.fill(0));
    p.path([[108, 40], [134, 40], [150, 62], [150, 84], [108, 84]], p.grey, true);
    wheel(p, 32, 90, 13);
    wheel(p, 76, 90, 13);
    wheel(p, 130, 90, 13);
  },
  profil: (p) => {
    p.path([[18, 68], [30, 50], [56, 44], [96, 48], [146, 70], [96, 66], [56, 70], [30, 76]], p.grey, true);
    p.path([[80, 72], [80, 108]]);
    p.box(50, 108, 60, 8, 2, p.fill(3, 0.6));
  },
  rauch: (p) => {
    p.box(66, 86, 26, 28, 3, p.grey);
    p.path([[79, 86], [74, 76], [79, 66], [84, 76]], p.fill(3, 0.9), true);
    p.path([[79, 62], [79, 44], [74, 34], [90, 24], [68, 14], [96, 6]]);
  },
  segler: (p) => {
    p.path([[30, 68], [40, 60], [120, 60], [142, 65], [120, 70], [40, 70]], p.fill(0), true);
    p.path([[62, 62], [96, 62], [86, 16], [78, 16]], p.grey, true);
    p.path([[34, 62], [26, 36], [36, 36], [48, 60]], p.fill(0), true);
  },
};
