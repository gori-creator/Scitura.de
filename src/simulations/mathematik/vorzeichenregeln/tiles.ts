/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, text, withAlpha, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';

export const IMAGES = {
  sparschwein: 'sparschwein.webp',
  muenzen: 'muenzen.webp',
  meer: 'meer.webp',
  unterwasser: 'unterwasser.webp',
  tauchroboter: 'tauchroboter.webp',
  pinguin: 'pinguin.webp',
  eisberg: 'eisberg.webp',
  frosch: 'frosch.webp',
  berg: 'berg.webp',
  kuehlschrank: 'kuehlschrank.webp',
  aufzugtasten: 'aufzugtasten.webp',
  aufzuginnen: 'aufzug-innen.webp',
  schneefeld: 'schneefeld.webp',
  eiswuerfel: 'eiswuerfel.webp',
  sparbuch: 'sparbuch.webp',
  kassenbon: 'kassenbon.webp',
  preisschild: 'preisschild.webp',
  // neue Fotos (Bilder-Wunschliste, Runde 167)
  plaettchen: 'spielchips.webp',
  geldbeutel: 'geldbeutel.webp',
  schuldschein: 'schuldzettel.webp',
  fensterthermometer: 'fensterthermometer.webp',
  gefrierfach: 'gefrierschrank.webp',
  tauchmaske: 'tauchmaske.webp',
  hoehenmesser: 'hoehenmesser.webp',
  sanduhr: 'sanduhr.webp',
  glasaufzug: 'glasaufzug.webp',
  kontoauszug: 'kontoauszug.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, { de: string; en: string }> = {
  sparschwein: { de: 'Sparschwein', en: 'Piggy bank' },
  muenzen: { de: 'Münzen', en: 'Coins' },
  meer: { de: 'Meeresspiegel: 0 m', en: 'Sea level: 0 m' },
  unterwasser: { de: 'unter Wasser', en: 'under water' },
  tauchroboter: { de: 'Tauchroboter', en: 'Diving robot' },
  pinguin: { de: 'Pinguin', en: 'Penguin' },
  eisberg: { de: 'Eisberg', en: 'Iceberg' },
  frosch: { de: 'Sprünge', en: 'Jumps' },
  berg: { de: 'Höhe über dem Meer', en: 'Height above sea' },
  kuehlschrank: { de: 'Kühlschrank', en: 'Fridge' },
  aufzugtasten: { de: 'hoch und runter', en: 'up and down' },
  aufzuginnen: { de: 'Aufzug', en: 'Lift' },
  schneefeld: { de: 'Frost', en: 'Frost' },
  eiswuerfel: { de: 'Eiswürfel', en: 'Ice cube' },
  sparbuch: { de: 'Kontobuch', en: 'Account book' },
  kassenbon: { de: 'Kassenzettel', en: 'Receipt' },
  preisschild: { de: 'Preisschild', en: 'Price tag' },
  plaettchen: { de: 'Spielmarken', en: 'Counters' },
  geldbeutel: { de: 'Geldbeutel', en: 'Purse' },
  schuldschein: { de: 'Schuldschein', en: 'IOU note' },
  fensterthermometer: { de: 'Fensterthermometer', en: 'Window thermometer' },
  gefrierfach: { de: 'Gefrierschrank', en: 'Freezer' },
  tauchmaske: { de: 'Tauchmaske', en: 'Diving mask' },
  hoehenmesser: { de: 'Höhenmesser', en: 'Altimeter' },
  sanduhr: { de: 'Zeit', en: 'Time' },
  glasaufzug: { de: 'Glasaufzug', en: 'Glass lift' },
  kontoauszug: { de: 'Kontoauszug', en: 'Bank statement' },
};

const sizeOf = (img: HTMLImageElement) => ({ w: img.naturalWidth || img.width || 4, h: img.naturalHeight || img.height || 3 });

function shade(v: View, r: Rect): void {
  if (!v.th.dark) return;
  v.g.fillStyle = withAlpha(v.th.bg, 0.15);
  v.g.fillRect(r.x, r.y, r.w, r.h);
}

/** Foto vollständig in die Fläche legen, sonst die Ersatzzeichnung. */
export function drawFit(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img) {
    const s0 = sizeOf(img);
    const s = Math.min(r.w / s0.w, r.h / s0.h);
    const d: Rect = { x: r.x + (r.w - s0.w * s) / 2, y: r.y + (r.h - s0.h * s) / 2, w: s0.w * s, h: s0.h * s };
    v.g.drawImage(img, d.x, d.y, d.w, d.h);
    if (v.th.dark && (key === 'meer' || key === 'unterwasser' || key === 'berg' || key === 'schneefeld' || key === 'aufzuginnen')) shade(v, d);
    return;
  }
  withPen(v, r, DRAWINGS[key]);
}

/** Foto als Hintergrund: die Fläche wird ganz gefüllt. */
export function drawCover(v: View, r: Rect, img: HTMLImageElement): void {
  const s0 = sizeOf(img);
  const s = Math.max(r.w / s0.w, r.h / s0.h);
  v.g.save();
  v.g.beginPath();
  v.g.rect(r.x, r.y, r.w, r.h);
  v.g.clip();
  v.g.drawImage(img, r.x + (r.w - s0.w * s) / 2, r.y, s0.w * s, s0.h * s);
  v.g.restore();
  shade(v, r);
}

/** Kachel: Bild mit Unterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey): void {
  if (r.h < 56 || r.w < 56) return;
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.035);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.16);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  drawFit(v, { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 24 }, key);
  const cap = CAPTIONS[key][v.lang as Lang];
  g.font = `500 12px ${v.th.font}`;
  const w = g.measureText(cap).width;
  const size = w > r.w - 6 ? Math.max(11, (12 * (r.w - 6)) / w) : 12;
  text(g, cap, r.x + r.w / 2, r.y + r.h - 11, { font: `500 ${size}px ${v.th.font}`, color: v.th.muted });
}

/** Kachelzeile am unteren Rand: so viele, wie Platz ist, mindestens zwei, mittig. */
export function drawStrip(v: View, r: Rect, keys: readonly ImageKey[]): void {
  const gap = 8;
  const fit = Math.max(2, Math.floor((r.w + gap) / 160));
  const n = Math.min(keys.length, fit);
  const w = Math.min(230, (r.w - gap * (n - 1)) / n);
  const x0 = r.x + (r.w - (w * n + gap * (n - 1))) / 2;
  for (let i = 0; i < n; i++) drawTile(v, { x: x0 + i * (w + gap), y: r.y, w, h: r.h }, keys[i]!);
}

/** Kacheln in eine freie Fläche legen: nebeneinander oder untereinander. */
export function fillTiles(v: View, r: Rect, keys: readonly ImageKey[]): void {
  if (r.h < 60 || r.w < 64 || !keys.length) return;
  const gap = 8;
  if (r.w >= r.h * 0.9) return drawStrip(v, r, keys);
  const n = Math.min(keys.length, Math.max(1, Math.floor((r.h + gap) / 90)));
  const h = Math.min(190, (r.h - gap * (n - 1)) / n);
  const y0 = r.y + (r.h - (h * n + gap * (n - 1))) / 2;
  for (let i = 0; i < n; i++) drawTile(v, { x: r.x, y: y0 + i * (h + gap), w: r.w, h }, keys[i]!);
}

/* ---------------- Zeichenwerkzeug ---------------- */
type Pts = readonly (readonly [number, number])[];
interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
  path: (pts: Pts, f?: string, close?: boolean) => void;
  line: (...pts: [number, number][]) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

function withPen(v: View, r: Rect, f: (p: Pen) => void): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  if (s <= 0) return;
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
  g.lineWidth = 2.2;
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  f({
    box: (x, y, w, h, rad = 3, fc) => {
      roundRect(g, x, y, w, h, rad);
      paint(fc);
    },
    disc: (x, y, rad, fc) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(fc);
    },
    oval: (x, y, rx, ry, fc) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      paint(fc);
    },
    path: (pts, fc, close = false) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (close || fc) g.closePath();
      paint(fc);
    },
    line: (...pts) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    },
    fill: (i, a = 0.45) => withAlpha(th.series[i % th.series.length]!, a),
    grey: withAlpha(th.text, 0.2),
  });
  g.restore();
}

const times = (n: number, f: (i: number) => void) => {
  for (let i = 0; i < n; i++) f(i);
};

/** Wellenlinie über die ganze Breite. */
const wave = (p: Pen, y: number) => p.line(...Array.from({ length: 17 }, (_, i) => [i * 10, y + (i % 2 ? 4 : -4)] as [number, number]));
const mountain = (p: Pen) => {
  p.path([[6, 108], [62, 28], [92, 70], [112, 48], [154, 108]], p.grey);
  p.path([[48, 48], [62, 28], [76, 48], [62, 42]], p.fill(0, 0.15));
};
const thermometer = (p: Pen, x: number) => {
  p.box(x - 7, 14, 14, 78, 7);
  p.disc(x, 96, 14, p.fill(1, 0.7));
  p.box(x - 3, 58, 6, 32, 3, p.fill(1, 0.7));
  times(6, (i) => p.line([x + 10, 24 + i * 11], [x + 18, 24 + i * 11]));
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  sparschwein: (p) => {
    p.oval(78, 66, 48, 34, p.fill(1, 0.35));
    p.disc(124, 62, 20, p.fill(1, 0.35));
    p.oval(138, 66, 9, 7, p.fill(1, 0.6));
    p.disc(122, 54, 2.5, p.grey);
    p.path([[110, 46], [116, 32], [126, 46]], p.fill(1, 0.5));
    [48, 68, 92, 108].forEach((x) => p.box(x - 5, 96, 10, 14, 2, p.fill(1, 0.35)));
    p.line([64, 36], [94, 36]);
  },
  muenzen: (p) => {
    [[40, 3], [80, 6], [120, 4]].forEach(([x, n]) => times(n!, (i) => p.oval(x!, 100 - i * 11, 18, 7, p.fill(3, 0.75))));
  },
  meer: (p) => {
    p.box(2, 56, 156, 60, 4, p.fill(0, 0.4));
    wave(p, 56);
    wave(p, 80);
    p.disc(126, 24, 12, p.fill(3, 0.7));
  },
  unterwasser: (p) => {
    p.box(2, 10, 156, 106, 4, p.fill(0, 0.55));
    wave(p, 14);
    p.line([50, 20], [36, 90]);
    p.line([90, 20], [86, 90]);
  },
  tauchroboter: (p) => {
    p.box(34, 44, 90, 44, 14, p.fill(3, 0.8));
    p.disc(124, 66, 14, p.fill(0, 0.3));
    p.disc(58, 66, 12, p.grey);
    p.disc(92, 66, 12, p.grey);
    p.line([60, 44], [66, 30], [100, 30], [106, 44]);
    p.line([34, 66], [12, 54]);
  },
  pinguin: (p) => {
    p.oval(80, 66, 28, 44, p.grey);
    p.oval(80, 72, 18, 32, p.fill(0, 0.08));
    p.disc(72, 36, 3, p.fill(0, 0.8));
    p.path([[84, 38], [104, 44], [84, 48]], p.fill(3, 0.8), true);
    p.oval(68, 110, 12, 5, p.fill(3, 0.8));
    p.oval(92, 110, 12, 5, p.fill(3, 0.8));
  },
  eisberg: (p) => {
    wave(p, 46);
    p.path([[48, 46], [70, 14], [84, 32], [96, 20], [112, 46]], p.fill(0, 0.15), true);
    p.path([[40, 50], [118, 50], [132, 78], [100, 112], [58, 104], [30, 74]], p.fill(0, 0.45), true);
  },
  frosch: (p) => {
    p.oval(78, 72, 42, 28, p.fill(2, 0.6));
    p.disc(98, 42, 13, p.fill(2, 0.6));
    p.disc(100, 40, 5, p.grey);
    p.line([46, 82], [24, 102], [52, 102]);
    p.line([104, 92], [112, 108], [130, 108]);
    p.line([92, 56], [118, 58]);
  },
  berg: (p) => mountain(p),
  kuehlschrank: (p) => {
    p.box(46, 8, 68, 106, 6, p.fill(0, 0.08));
    p.line([46, 46], [114, 46]);
    p.line([104, 22], [104, 36]);
    p.line([104, 56], [104, 76]);
  },
  aufzugtasten: (p) => {
    p.box(56, 12, 48, 98, 8, p.grey);
    p.disc(80, 40, 16, p.fill(3, 0.3));
    p.disc(80, 82, 16, p.fill(3, 0.3));
    p.path([[72, 44], [80, 32], [88, 44]], p.fill(0, 0.6), true);
    p.path([[72, 78], [80, 90], [88, 78]], p.fill(0, 0.6), true);
  },
  aufzuginnen: (p) => {
    p.box(30, 8, 100, 106, 2, p.grey);
    p.box(44, 22, 72, 92, 2, p.fill(0, 0.1));
    p.line([80, 22], [80, 114]);
    p.line([44, 76], [116, 76]);
  },
  schneefeld: (p) => {
    p.path([[2, 76], [46, 66], [92, 78], [158, 68], [158, 116], [2, 116]], p.fill(0, 0.12), true);
    [[30, 24], [80, 36], [126, 18]].forEach(([x, y]) => times(3, (i) => {
      const a = (i * Math.PI) / 3;
      p.line([x! - 10 * Math.cos(a), y! - 10 * Math.sin(a)], [x! + 10 * Math.cos(a), y! + 10 * Math.sin(a)]);
    }));
  },
  eiswuerfel: (p) => {
    p.path([[40, 40], [90, 28], [122, 46], [72, 62]], p.fill(0, 0.2), true);
    p.path([[40, 40], [72, 62], [72, 108], [40, 86]], p.fill(0, 0.3), true);
    p.path([[72, 62], [122, 46], [122, 90], [72, 108]], p.fill(0, 0.4), true);
  },
  sparbuch: (p) => {
    p.box(34, 14, 92, 96, 5, p.fill(2, 0.35));
    p.line([46, 14], [46, 110]);
    times(5, (i) => p.line([56, 36 + i * 14], [114, 36 + i * 14]));
  },
  kassenbon: (p) => {
    p.path([[48, 8], [112, 8], [112, 108], [104, 102], [96, 108], [88, 102], [80, 108], [72, 102], [64, 108], [56, 102], [48, 108]], p.fill(0, 0.05), true);
    times(5, (i) => {
      p.line([56, 24 + i * 15], [86, 24 + i * 15]);
      p.line([96, 24 + i * 15], [104, 24 + i * 15]);
    });
  },
  preisschild: (p) => {
    p.path([[30, 60], [56, 32], [140, 32], [140, 90], [56, 90]], p.fill(3, 0.45), true);
    p.disc(58, 61, 7);
    p.line([52, 58], [22, 40], [12, 56]);
  },
  plaettchen: (p) => {
    [[36, 42, 0], [78, 34, 1], [118, 46, 0], [56, 82, 1], [102, 84, 1]].forEach(([x, y, c]) => {
      p.disc(x!, y!, 19, p.fill(c!, 0.55));
      p.line([x! - 8, y!], [x! + 8, y!]);
      if (c === 0) p.line([x!, y! - 8], [x!, y! + 8]);
    });
  },
  geldbeutel: (p) => {
    p.box(24, 34, 112, 70, 14, p.fill(3, 0.5));
    p.path([[24, 52], [80, 70], [136, 52]]);
    p.disc(80, 70, 7, p.fill(3, 0.9));
  },
  schuldschein: (p) => {
    p.path([[40, 12], [112, 16], [122, 108], [34, 104]], p.fill(3, 0.2), true);
    times(4, (i) => p.line([48, 32 + i * 14], [104, 33 + i * 14]));
    p.line([56, 94], [68, 86], [74, 96], [90, 90]);
  },
  fensterthermometer: (p) => {
    p.box(14, 8, 132, 108, 2);
    p.line([80, 8], [80, 116]);
    thermometer(p, 112);
  },
  gefrierfach: (p) => {
    p.box(40, 8, 80, 106, 6, p.fill(0, 0.1));
    times(3, (i) => p.box(48, 22 + i * 30, 64, 24, 3, p.fill(0, 0.25)));
  },
  tauchmaske: (p) => {
    p.box(24, 40, 112, 46, 18, p.grey);
    p.box(34, 48, 40, 30, 10, p.fill(0, 0.45));
    p.box(86, 48, 40, 30, 10, p.fill(0, 0.45));
    p.line([136, 58], [152, 46], [152, 16]);
    p.line([24, 62], [8, 58]);
  },
  hoehenmesser: (p) => {
    p.disc(80, 62, 50, p.grey);
    p.disc(80, 62, 38, p.fill(0, 0.08));
    times(12, (i) => {
      const a = (i * Math.PI) / 6;
      p.line([80 + 32 * Math.cos(a), 62 + 32 * Math.sin(a)], [80 + 38 * Math.cos(a), 62 + 38 * Math.sin(a)]);
    });
    p.line([80, 62], [102, 40]);
    p.disc(80, 62, 4, p.fill(1, 0.8));
  },
  sanduhr: (p) => {
    p.box(46, 8, 68, 8, 3, p.fill(3, 0.7));
    p.box(46, 104, 68, 8, 3, p.fill(3, 0.7));
    p.path([[54, 16], [106, 16], [84, 60], [106, 104], [54, 104], [76, 60]], undefined, true);
    p.path([[66, 32], [94, 32], [80, 58]], p.fill(3, 0.6), true);
    p.path([[60, 102], [80, 84], [100, 102]], p.fill(3, 0.6), true);
  },
  glasaufzug: (p) => {
    p.line([44, 4], [44, 116]);
    p.line([116, 4], [116, 116]);
    p.box(50, 34, 60, 66, 4, p.fill(0, 0.25));
    p.line([80, 34], [80, 100]);
    p.line([80, 4], [80, 34]);
  },
  kontoauszug: (p) => {
    p.box(36, 8, 88, 106, 3, p.fill(0, 0.06));
    p.line([46, 24], [96, 24]);
    times(5, (i) => {
      p.line([46, 42 + i * 13], [82, 42 + i * 13]);
      p.line([98, 42 + i * 13], [114, 42 + i * 13]);
    });
  },
};
