/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, text, wrap, type Message, type View } from './common';

export const IMAGES = {
  fahrrad: 'fahrrad.webp',
  generator: 'generator.webp',
  turbine: 'dampfturbine.webp',
  windrad: 'windrad.webp',
  wasserkocher: 'wasserkocher.webp',
  foehn: 'foehn.webp',
  toaster: 'toaster.webp',
  gluehlampe: 'gluehlampe.webp',
  heizluefter: 'heizluefter.webp',
  ladegeraet: 'ladegeraet.webp',
  steckdose: 'steckdosenleiste.webp',
  waschmaschine: 'waschmaschine.webp',
  mast: 'hochspannungsmast.webp',
  kraftwerk: 'kohlekraftwerk.webp',
  spule: 'spule.webp',
  kondensator: 'kondensator.webp',
  widerstand: 'widerstand.webp',
  oszi: 'oszilloskop.webp',
  radio: 'radio.webp',
  motor: 'elektromotor.webp',
  lautsprecher: 'lautsprecher.webp',
  kuehlschrank: 'kuehlschrank.webp',
  laptop: 'laptop.webp',
  dynamo: 'fahrraddynamo.webp',
  kurbel: 'kurbelgenerator.webp',
  umspannwerk: 'umspannwerk.webp',
  trafo: 'netztrafo.webp',
  ortsnetz: 'trafostation.webp',
  induktionsherd: 'induktionsherd.webp',
  zaehler: 'stromzaehler.webp',
  messstecker: 'energiemessgeraet.webp',
  anlaufkondensator: 'motorkondensator.webp',
  weiche: 'frequenzweiche.webp',
  wasserturbine: 'wasserturbine.webp',
  zange: 'stromzange.webp',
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

/** Liegende Wicklung: Kern mit Windungen. */
const winding = (p: Pen, x: number, y: number, w: number, h: number, n: number): void => {
  p.box(x, y, w, h, 4, p.fill(3, 0.3));
  for (let i = 1; i < n; i++) p.path([[x + (i * w) / n, y], [x + (i * w) / n, y + h]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  fahrrad: (p) => {
    p.disc(42, 76, 28);
    p.disc(118, 76, 28);
    p.path([[42, 76], [66, 44], [104, 44], [118, 76], [80, 76], [42, 76]]);
    p.path([[80, 76], [62, 30], [74, 30]]);
    p.path([[104, 44], [98, 24], [112, 24]]);
  },
  generator: (p) => {
    p.box(30, 30, 90, 64, 10, p.grey);
    for (let i = 0; i < 6; i++) p.path([[44 + i * 12, 36], [44 + i * 12, 88]]);
    p.box(120, 56, 22, 12, 2, p.fill(0, 0.4));
    p.box(62, 16, 30, 14, 2, p.fill(3, 0.4));
    p.path([[24, 104], [132, 104]]);
  },
  turbine: (p) => {
    p.path([[14, 60], [146, 60]]);
    for (let i = 0; i < 8; i++) {
      const h = 14 + i * 4;
      p.box(30 + i * 13, 60 - h, 8, h * 2, 2, p.fill(0, 0.25));
    }
  },
  windrad: (p) => {
    p.path([[76, 110], [78, 46], [82, 46], [84, 110]], p.grey, true);
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      p.path([[80, 44], [80 + Math.cos(a) * 40, 44 + Math.sin(a) * 40], [80 + Math.cos(a + 0.2) * 16, 44 + Math.sin(a + 0.2) * 16]], p.grey, true);
    }
    p.disc(80, 44, 5, p.fill(0, 0.6));
  },
  wasserkocher: (p) => {
    p.path([[52, 100], [58, 36], [100, 36], [108, 100]], p.grey, true);
    p.path([[58, 40], [40, 30], [54, 58]]);
    p.path([[104, 46], [128, 54], [126, 82], [106, 86]]);
    p.box(56, 26, 46, 10, 4, p.fill(4, 0.5));
    p.box(46, 100, 68, 10, 3, p.fill(4, 0.5));
  },
  foehn: (p) => {
    p.box(40, 26, 72, 40, 18, p.grey);
    p.box(108, 32, 20, 28, 3, p.fill(4, 0.4));
    p.path([[62, 66], [54, 106], [74, 108], [84, 66]], p.grey, true);
    p.disc(54, 46, 11, p.fill(0, 0.3));
  },
  toaster: (p) => {
    p.box(32, 38, 96, 64, 14, p.grey);
    p.box(48, 30, 26, 10, 3, p.fill(3, 0.7));
    p.box(86, 30, 26, 10, 3, p.fill(3, 0.7));
    p.disc(112, 80, 8, p.fill(0, 0.3));
  },
  gluehlampe: (p) => {
    p.disc(80, 46, 34, p.fill(3, 0.35));
    p.box(66, 78, 28, 28, 3, p.grey);
    p.path([[66, 88], [94, 88]]);
    p.path([[70, 78], [72, 50], [80, 60], [88, 50], [90, 78]]);
  },
  heizluefter: (p) => {
    p.box(38, 16, 84, 90, 30, p.grey);
    for (let i = 0; i < 6; i++) p.path([[52, 32 + i * 9], [108, 32 + i * 9]]);
    p.disc(62, 94, 6, p.fill(0, 0.4));
    p.disc(98, 94, 6, p.fill(1, 0.4));
  },
  ladegeraet: (p) => {
    p.box(24, 34, 40, 40, 6, p.grey);
    p.path([[30, 34], [30, 22]]);
    p.path([[48, 34], [48, 22]]);
    p.path([[44, 74], [44, 96], [90, 96], [100, 80]]);
    p.box(96, 20, 36, 66, 6, p.fill(4, 0.5));
  },
  steckdose: (p) => {
    p.box(10, 44, 140, 34, 8, p.grey);
    for (let i = 0; i < 4; i++) {
      p.disc(36 + i * 30, 61, 12, p.fill(0, 0.15));
      p.disc(31 + i * 30, 61, 2);
      p.disc(41 + i * 30, 61, 2);
    }
  },
  waschmaschine: (p) => {
    p.box(36, 10, 88, 102, 6, p.grey);
    p.path([[36, 34], [124, 34]]);
    p.disc(80, 72, 30, p.fill(0, 0.2));
    p.disc(80, 72, 20);
    p.disc(108, 22, 6);
  },
  mast: (p) => {
    p.path([[58, 112], [74, 12], [86, 12], [102, 112]]);
    p.path([[62, 88], [96, 66], [66, 62], [92, 40], [70, 36], [86, 16]]);
    for (const y of [24, 44]) p.path([[40, y], [120, y]]);
    for (const x of [40, 120]) for (const y of [24, 44]) p.disc(x, y + 4, 2);
  },
  kraftwerk: (p) => {
    p.box(20, 58, 70, 50, 2, p.grey);
    p.box(96, 18, 14, 90, 2, p.fill(1, 0.35));
    p.path([[118, 108], [124, 50], [144, 50], [150, 108]], p.grey, true);
    p.disc(132, 38, 9, p.grey);
    p.disc(142, 28, 7, p.grey);
    for (let i = 0; i < 4; i++) p.box(28 + i * 15, 68, 9, 12, 1, p.fill(3, 0.6));
  },
  spule: (p) => {
    winding(p, 40, 40, 80, 40, 9);
    p.path([[44, 80], [44, 104]]);
    p.path([[116, 80], [116, 104]]);
    p.path([[24, 60], [40, 60]]);
    p.path([[120, 60], [136, 60]]);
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
  radio: (p) => {
    p.box(22, 38, 116, 68, 10, p.fill(3, 0.3));
    p.box(32, 50, 56, 44, 4, p.grey);
    for (let i = 0; i < 4; i++) p.path([[36, 60 + i * 9], [84, 60 + i * 9]]);
    p.disc(112, 78, 13, p.grey);
    p.path([[112, 38], [134, 10]]);
  },
  motor: (p) => {
    p.box(40, 40, 72, 48, 14, p.grey);
    p.box(112, 58, 30, 12, 2, p.fill(0, 0.4));
    for (let i = 0; i < 3; i++) p.path([[54 + i * 20, 46], [54 + i * 20, 82]]);
    p.path([[30, 52], [40, 52]]);
    p.path([[30, 76], [40, 76]]);
  },
  lautsprecher: (p) => {
    p.box(46, 8, 68, 106, 6, p.grey);
    p.disc(80, 34, 12, p.fill(4, 0.4));
    p.disc(80, 78, 26, p.fill(4, 0.25));
    p.disc(80, 78, 10, p.fill(4, 0.6));
  },
  kuehlschrank: (p) => {
    p.box(52, 8, 56, 106, 6, p.grey);
    p.path([[52, 46], [108, 46]]);
    p.path([[60, 22], [60, 36]]);
    p.path([[60, 56], [60, 78]]);
  },
  laptop: (p) => {
    p.box(36, 22, 88, 60, 4, p.grey);
    p.box(43, 29, 74, 46, 2, p.fill(0, 0.25));
    p.path([[24, 96], [36, 82], [124, 82], [136, 96]], p.grey, true);
  },
  dynamo: (p) => {
    p.disc(46, 70, 40);
    p.disc(46, 70, 30);
    p.box(84, 40, 26, 50, 9, p.grey);
    p.box(86, 30, 22, 12, 4, p.fill(4, 0.6));
    p.path([[110, 70], [134, 70], [134, 40]]);
    p.disc(134, 32, 9, p.fill(3, 0.6));
  },
  kurbel: (p) => {
    p.box(34, 46, 62, 48, 10, p.grey);
    p.path([[96, 70], [118, 70], [132, 40]]);
    p.disc(132, 36, 8, p.fill(1, 0.5));
    p.path([[40, 94], [30, 112], [70, 112]]);
    p.disc(60, 60, 7, p.fill(3, 0.8));
  },
  umspannwerk: (p) => {
    p.path([[10, 108], [150, 108]]);
    for (const x of [28, 86]) {
      p.box(x, 56, 44, 46, 3, p.grey);
      for (let i = 0; i < 3; i++) {
        p.path([[x + 8 + i * 14, 56], [x + 8 + i * 14, 28]]);
        for (let k = 0; k < 3; k++) p.path([[x + 3 + i * 14, 32 + k * 7], [x + 13 + i * 14, 32 + k * 7]]);
      }
    }
  },
  trafo: (p) => {
    p.box(30, 20, 100, 82, 3, p.grey);
    p.box(54, 40, 52, 42, 2);
    winding(p, 22, 46, 40, 30, 7);
    winding(p, 98, 46, 40, 30, 4);
  },
  ortsnetz: (p) => {
    p.box(34, 34, 92, 74, 3, p.grey);
    p.path([[28, 36], [80, 14], [132, 36]], p.fill(1, 0.3), true);
    p.box(50, 52, 28, 56, 2, p.fill(0, 0.2));
    p.box(84, 52, 28, 56, 2, p.fill(0, 0.2));
  },
  induktionsherd: (p) => {
    p.path([[14, 92], [34, 36], [126, 36], [146, 92]], p.grey, true);
    for (const x of [56, 104]) {
      p.disc(x, 64, 17, p.fill(4, 0.25));
      p.disc(x, 64, 9);
    }
  },
  zaehler: (p) => {
    p.box(40, 8, 80, 106, 6, p.grey);
    p.box(50, 22, 60, 28, 2, p.fill(2, 0.25));
    for (let i = 0; i < 5; i++) p.path([[56 + i * 11, 30], [56 + i * 11, 42]]);
    p.disc(80, 70, 8, p.fill(1, 0.5));
    p.box(52, 90, 56, 16, 2);
  },
  messstecker: (p) => {
    p.box(46, 14, 68, 96, 14, p.grey);
    p.box(56, 24, 48, 28, 3, p.fill(0, 0.3));
    p.disc(80, 80, 20, p.fill(0, 0.12));
    p.disc(72, 80, 3);
    p.disc(88, 80, 3);
  },
  anlaufkondensator: (p) => {
    p.box(58, 24, 44, 82, 14, p.grey);
    p.box(68, 10, 8, 16, 2, p.fill(3, 0.8));
    p.box(84, 10, 8, 16, 2, p.fill(3, 0.8));
    p.path([[58, 92], [102, 92]]);
  },
  weiche: (p) => {
    p.box(16, 22, 128, 80, 4, p.fill(2, 0.25));
    winding(p, 30, 40, 36, 30, 7);
    p.box(82, 36, 20, 34, 6, p.fill(0, 0.5));
    p.box(110, 50, 24, 10, 4, p.fill(3, 0.5));
    p.path([[30, 86], [134, 86]]);
  },
  wasserturbine: (p) => {
    p.disc(80, 62, 46, p.grey);
    p.disc(80, 62, 14, p.fill(0, 0.4));
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      p.path([
        [80 + Math.cos(a) * 14, 62 + Math.sin(a) * 14],
        [80 + Math.cos(a + 0.35) * 32, 62 + Math.sin(a + 0.35) * 32],
        [80 + Math.cos(a + 0.55) * 46, 62 + Math.sin(a + 0.55) * 46],
      ]);
    }
  },
  zange: (p) => {
    p.box(58, 54, 44, 60, 8, p.grey);
    p.box(66, 64, 28, 18, 2, p.fill(2, 0.3));
    p.path([[62, 54], [54, 30], [66, 12], [80, 8], [94, 12], [106, 30], [98, 54]]);
    p.path([[20, 30], [140, 30]]);
  },
};
