/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  radio: 'radio.webp',
  kofferradio: 'kofferradio.webp',
  spule: 'spule.webp',
  kupferspule: 'kupferspule.webp',
  kondensator: 'kondensator.webp',
  widerstand: 'widerstand.webp',
  oszi: 'oszilloskop.webp',
  netzgeraet: 'netzgeraet.webp',
  gluehlampe: 'gluehlampe.webp',
  schalter: 'schalter.webp',
  gewicht: 'gewicht.webp',
  stativ: 'stativ.webp',
  schaukel: 'schaukel.webp',
  stoppuhr: 'stoppuhr.webp',
  wanduhr: 'wanduhr.webp',
  drehpendel: 'drehpendel.webp',
  relais: 'relais.webp',
  chipkarte: 'chipkarte.webp',
  drehkondensator: 'drehkondensator.webp',
  ferritantenne: 'ferritantenne.webp',
  zuendspule: 'zuendspule.webp',
  weidezaun: 'weidezaungeraet.webp',
  stossdaempfer: 'stossdaempfer.webp',
  tuerschliesser: 'tuerschliesser.webp',
  zeiger: 'zeigermessgeraet.webp',
  eisenkern: 'eisenkernspule.webp',
  detektor: 'metalldetektor.webp',
  quarz: 'quarz.webp',
  transistor: 'transistor.webp',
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

/** Liegende Wicklung: Kern mit Windungen. */
const winding = (p: Pen, x: number, y: number, w: number, h: number, n: number): void => {
  p.box(x, y, w, h, 4, p.fill(3, 0.3));
  for (let i = 1; i < n; i++) p.path([[x + (i * w) / n, y], [x + (i * w) / n, y + h]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  radio: (p) => {
    p.box(22, 38, 116, 68, 10, p.fill(3, 0.3));
    p.box(32, 50, 56, 44, 4, p.grey);
    for (let i = 0; i < 4; i++) p.path([[36, 60 + i * 9], [84, 60 + i * 9]]);
    p.disc(112, 78, 13, p.grey);
    p.path([[112, 38], [134, 10]]);
  },
  kofferradio: (p) => {
    p.box(22, 38, 116, 68, 10, p.fill(3, 0.3));
    p.box(32, 50, 56, 44, 4, p.grey);
    for (let i = 0; i < 4; i++) p.path([[36, 60 + i * 9], [84, 60 + i * 9]]);
    p.disc(112, 78, 13, p.grey);
    p.path([[112, 38], [134, 10]]);
  },
  spule: (p) => {
    winding(p, 40, 40, 80, 40, 9);
    p.path([[44, 80], [44, 104]]);
    p.path([[116, 80], [116, 104]]);
    p.path([[24, 60], [40, 60]]);
    p.path([[120, 60], [136, 60]]);
  },
  kupferspule: (p) => {
    winding(p, 30, 46, 100, 30, 16);
    p.path([[30, 52], [12, 44]]);
    p.path([[130, 70], [148, 80]]);
  },
  kondensator: (p) => {
    p.box(58, 14, 44, 68, 8, p.fill(0, 0.55));
    p.path([[90, 18], [90, 78]]);
    p.path([[70, 82], [70, 112]]);
    p.path([[90, 82], [90, 106]]);
  },
  widerstand: (p) => {
    p.path([[8, 60], [46, 60]]);
    p.path([[114, 60], [152, 60]]);
    p.box(46, 44, 68, 32, 14, p.fill(3, 0.35));
    for (const [x, c] of [[60, 1], [74, 4], [88, 1], [102, 3]] as const) p.box(x, 45, 5, 30, 1, p.fill(c, 0.9));
  },
  oszi: (p) => {
    p.box(16, 26, 128, 76, 8, p.grey);
    p.box(24, 34, 82, 60, 3, p.fill(2, 0.2));
    p.path([[28, 64], [40, 46], [52, 64], [64, 82], [76, 64], [88, 46], [102, 64]]);
    for (let i = 0; i < 3; i++) p.disc(124, 44 + i * 20, 7);
  },
  gluehlampe: (p) => {
    p.disc(80, 46, 34, p.fill(3, 0.35));
    p.box(66, 78, 28, 28, 3, p.grey);
    p.path([[66, 88], [94, 88]]);
    p.path([[70, 78], [72, 50], [80, 60], [88, 50], [90, 78]]);
  },
  netzgeraet: (p) => {
    p.box(22, 28, 116, 74, 6, p.grey);
    p.box(72, 40, 54, 22, 3, p.fill(2, 0.25));
    p.disc(46, 54, 14, p.fill(4, 0.3));
    p.disc(84, 82, 7, p.fill(1, 0.6));
    p.disc(108, 82, 7);
  },
  schalter: (p) => {
    p.box(22, 74, 116, 20, 4, p.fill(3, 0.4));
    p.disc(48, 70, 7, p.fill(3, 0.8));
    p.disc(112, 70, 7, p.fill(3, 0.8));
    p.path([[48, 70], [104, 36]]);
    p.disc(108, 33, 9, p.fill(4, 0.6));
  },
  gewicht: (p) => {
    p.path([[80, 34], [80, 22], [90, 18], [92, 28]]);
    p.box(56, 34, 48, 74, 8, p.fill(3, 0.45));
  },
  stativ: (p) => {
    p.box(30, 100, 70, 12, 3, p.grey);
    p.path([[52, 100], [52, 12]]);
    p.path([[52, 26], [112, 26]]);
  },
  schaukel: (p) => {
    p.path([[24, 108], [42, 16], [118, 16], [136, 108]]);
    for (const x of [66, 94]) p.path([[x, 16], [x, 78]]);
    p.box(58, 78, 44, 8, 2, p.fill(1, 0.5));
  },
  stoppuhr: (p) => {
    p.box(72, 8, 16, 12, 2, p.fill(1, 0.6));
    p.disc(80, 68, 46, p.grey);
    p.box(58, 50, 44, 24, 3, p.fill(2, 0.25));
  },
  wanduhr: (p) => {
    p.disc(80, 60, 50, p.grey);
    p.path([[80, 60], [80, 24]]);
    p.path([[80, 60], [106, 70]]);
  },
  drehpendel: (p) => {
    p.disc(80, 58, 44, p.fill(3, 0.4));
    p.disc(80, 58, 10, p.grey);
    p.path([[46, 110], [62, 96], [98, 96], [114, 110]], p.grey, true);
  },
  relais: (p) => {
    p.box(30, 84, 100, 18, 3, p.grey);
    winding(p, 46, 48, 36, 36, 7);
    p.path([[40, 40], [112, 30], [120, 60]]);
  },
  chipkarte: (p) => {
    p.box(20, 28, 120, 76, 8, p.fill(0, 0.3));
    p.box(36, 52, 24, 20, 3, p.fill(3, 0.8));
  },
  drehkondensator: (p) => {
    p.box(30, 76, 100, 14, 3, p.grey);
    for (let i = 0; i < 5; i++) p.path([[42 + i * 8, 76], [42 + i * 8, 34], [66 + i * 8, 34]]);
    p.disc(112, 52, 18, p.fill(4, 0.3));
    p.path([[112, 52], [124, 40]]);
  },
  ferritantenne: (p) => {
    p.box(14, 52, 132, 18, 6, p.fill(1, 0.15));
    winding(p, 48, 44, 56, 34, 12);
    p.path([[52, 78], [48, 100]]);
    p.path([[100, 78], [106, 100]]);
  },
  zuendspule: (p) => {
    p.box(56, 40, 48, 70, 10, p.grey);
    p.box(68, 16, 24, 24, 4, p.fill(1, 0.35));
    p.path([[80, 16], [80, 6], [130, 6], [138, 30]]);
  },
  weidezaun: (p) => {
    p.box(24, 36, 60, 68, 8, p.fill(2, 0.35));
    p.disc(54, 58, 8, p.fill(3, 0.8));
    for (const x of [104, 140]) p.path([[x, 110], [x, 30]]);
    for (const y of [40, 62]) p.path([[84, y], [150, y]]);
  },
  stossdaempfer: (p) => {
    p.disc(80, 14, 8);
    p.box(68, 22, 24, 40, 4, p.grey);
    p.box(74, 62, 12, 36, 2, p.fill(0, 0.4));
    for (let i = 0; i < 6; i++) p.path([[58, 34 + i * 11], [102, 40 + i * 11]]);
    p.disc(80, 106, 8);
  },
  tuerschliesser: (p) => {
    p.box(36, 26, 84, 26, 6, p.grey);
    p.path([[62, 52], [96, 84], [142, 66]]);
    p.disc(62, 52, 6, p.fill(0, 0.6));
    p.box(132, 56, 20, 18, 3, p.grey);
  },
  zeiger: (p) => {
    p.box(28, 24, 104, 82, 8, p.grey);
    p.box(38, 34, 84, 46, 4, p.fill(3, 0.2));
    for (let i = 0; i < 7; i++) p.path([[50 + i * 10, 46], [50 + i * 10, 52]]);
    p.path([[80, 76], [100, 48]]);
    p.disc(80, 92, 6, p.fill(0, 0.4));
  },
  eisenkern: (p) => {
    p.box(34, 16, 92, 90, 4, p.grey);
    p.box(56, 38, 48, 46, 2);
    winding(p, 22, 44, 48, 34, 9);
  },
  detektor: (p) => {
    p.path([[40, 14], [58, 16], [104, 88]]);
    p.box(56, 26, 20, 16, 3, p.fill(3, 0.6));
    p.disc(112, 96, 22, p.grey);
    p.disc(112, 96, 12);
  },
  quarz: (p) => {
    p.box(58, 20, 44, 60, 14, p.grey);
    p.path([[70, 80], [70, 110]]);
    p.path([[90, 80], [90, 110]]);
  },
  transistor: (p) => {
    p.path([[58, 66], [58, 26], [68, 18], [92, 18], [102, 26], [102, 66]], p.fill(4, 0.6), true);
    for (const x of [66, 80, 94]) p.path([[x, 66], [x, 108]]);
  },
};
