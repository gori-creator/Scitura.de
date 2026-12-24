/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  kupfer: 'kupfer.webp',
  magnesium: 'magnesiumband.webp',
  germanium: 'germanium.webp',
  galliumarsenid: 'galliumarsenid.webp',
  siliciumcarbid: 'siliciumcarbid.webp',
  diamant: 'diamant.webp',
  quarz: 'quarzglas.webp',
  wafer: 'siliciumscheibe.webp',
  solarzelle: 'solarzelle.webp',
  solarpanel: 'solarpanel.webp',
  chip: 'chip.webp',
  led: 'led.webp',
  ledlampe: 'led-lampe.webp',
  ledfarben: 'leuchtdioden-farben.webp',
  monitor: 'monitor.webp',
  fernbedienung: 'fernbedienung.webp',
  prisma: 'prisma.webp',
  sonnencreme: 'sonnencreme.webp',
  cdspigment: 'cadmiumgelb.webp',
  spule: 'kupferspule.webp',
  mast: 'hochspannungsmast.webp',
  toaster: 'toaster.webp',
  gluehlampe: 'gluehlampe.webp',
  heizplatte: 'heizplatte.webp',
  thermometer: 'thermometer.webp',
  netzgeraet: 'netzgeraet.webp',
  messgeraet: 'messgeraet.webp',
  pt100: 'pt100-fuehler.webp',
  fieberthermometer: 'fieberthermometer.webp',
  stabmagnet: 'stabmagnet.webp',
  schwebeversuch: 'schwebeversuch.webp',
  stickstoff: 'stickstoffgefaess.webp',
  mrt: 'mrt-geraet.webp',
  maglev: 'magnetschwebebahn.webp',
  supraleiterkabel: 'supraleiterkabel.webp',
  beschleuniger: 'beschleunigermagnet.webp',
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

const heap = (p: Pen, col: number): void => {
  p.path([[28, 92], [50, 62], [70, 52], [96, 50], [118, 68], [132, 92]], p.fill(col, 0.7), true);
  p.path([[18, 92], [142, 92], [128, 102], [32, 102]], p.grey, true);
};
const rock = (p: Pen, col: number, a = 0.5): void => {
  p.path([[34, 84], [44, 46], [72, 30], [100, 38], [128, 62], [118, 92], [70, 100]], p.fill(col, a), true);
  p.path([[72, 30], [78, 62], [100, 38]]);
  p.path([[44, 46], [78, 62], [70, 100]]);
  p.path([[78, 62], [118, 92]]);
};
const coil = (p: Pen, col: number): void => {
  for (let i = 0; i < 5; i++) p.disc(80, 60, 44 - i * 5);
  p.path([[80, 16], [136, 24]]);
  p.disc(80, 60, 18, p.fill(col, 0.25));
};
const gem = (p: Pen, col: number): void => {
  p.path([[40, 44], [62, 24], [98, 24], [120, 44], [80, 102]], p.fill(col, 0.2), true);
  p.path([[40, 44], [120, 44]]);
  p.path([[62, 24], [58, 44], [80, 102], [102, 44], [98, 24]]);
};
const cell = (p: Pen, x: number, y: number, w: number, h: number): void => {
  p.box(x, y, w, h, 3, p.fill(0, 0.6));
  for (let i = 1; i < 3; i++) p.path([[x + (i * w) / 3, y], [x + (i * w) / 3, y + h]]);
  p.path([[x, y + h / 2], [x + w, y + h / 2]]);
};
const bulb = (p: Pen, col: number): void => {
  p.disc(80, 46, 30, p.fill(col, 0.3));
  p.box(66, 72, 28, 30, 4, p.grey);
  for (let i = 0; i < 3; i++) p.path([[66, 82 + i * 7], [94, 82 + i * 7]]);
};
const meter = (p: Pen, col: number): void => {
  p.box(46, 14, 68, 92, 9, p.grey);
  p.box(56, 24, 48, 28, 3, p.fill(col, 0.3));
  for (let i = 0; i < 6; i++) p.disc(62 + (i % 3) * 18, 68 + Math.floor(i / 3) * 18, 6);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  kupfer: (p) => coil(p, 3),
  magnesium: (p) => {
    for (let i = 0; i < 4; i++) p.disc(80, 62, 42 - i * 5);
    p.path([[118, 62], [146, 42]]);
  },
  germanium: (p) => rock(p, 0, 0.2),
  galliumarsenid: (p) => {
    p.disc(80, 60, 46, p.grey);
    p.path([[80, 60], [80, 14]]);
    p.path([[80, 60], [120, 84]]);
    p.path([[80, 60], [40, 84]]);
  },
  siliciumcarbid: (p) => rock(p, 4, 0.55),
  diamant: (p) => gem(p, 0),
  quarz: (p) => {
    p.path([[40, 92], [112, 26], [132, 46], [60, 108]], p.fill(0, 0.12), true);
    p.disc(122, 36, 14, p.grey);
    p.disc(50, 100, 14);
  },
  wafer: (p) => {
    p.disc(80, 60, 48, p.grey);
    for (let i = -2; i <= 2; i++) {
      p.path([[80 + i * 16, 22], [80 + i * 16, 98]]);
      p.path([[42, 60 + i * 16], [118, 60 + i * 16]]);
    }
  },
  solarzelle: (p) => cell(p, 34, 14, 92, 92),
  solarpanel: (p) => {
    cell(p, 16, 24, 128, 56);
    p.path([[44, 80], [36, 106]]);
    p.path([[116, 80], [124, 106]]);
  },
  chip: (p) => {
    p.box(36, 36, 88, 48, 4, p.grey);
    p.disc(46, 46, 3);
    for (let i = 0; i < 7; i++) {
      p.path([[44 + i * 12, 36], [44 + i * 12, 24]]);
      p.path([[44 + i * 12, 84], [44 + i * 12, 96]]);
    }
  },
  led: (p) => {
    p.box(62, 20, 36, 48, 16, p.fill(1, 0.45));
    p.path([[72, 68], [72, 108]]);
    p.path([[88, 68], [88, 98]]);
  },
  ledlampe: (p) => bulb(p, 3),
  ledfarben: (p) => {
    [1, 2, 0].forEach((c, i) => {
      p.box(26 + i * 40, 24, 30, 44, 14, p.fill(c, 0.7));
      p.path([[34 + i * 40, 68], [34 + i * 40, 106]]);
      p.path([[48 + i * 40, 68], [48 + i * 40, 96]]);
    });
  },
  monitor: (p) => {
    p.box(24, 16, 112, 72, 4, p.grey);
    p.box(30, 22, 100, 60, 2, p.fill(0, 0.3));
    p.path([[80, 88], [80, 102]]);
    p.path([[58, 104], [102, 104]]);
  },
  fernbedienung: (p) => {
    p.box(58, 8, 44, 104, 12, p.grey);
    p.disc(80, 24, 7, p.fill(1, 0.6));
    for (let i = 0; i < 9; i++) p.disc(68 + (i % 3) * 12, 48 + Math.floor(i / 3) * 14, 4.5);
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
  sonnencreme: (p) => {
    p.path([[56, 20], [104, 20], [96, 92], [64, 92]], p.grey, true);
    p.box(66, 92, 28, 18, 3, p.fill(0, 0.4));
    p.disc(80, 50, 11, p.fill(3, 0.6));
  },
  cdspigment: (p) => heap(p, 3),
  spule: (p) => {
    p.box(22, 40, 116, 40, 6, p.fill(3, 0.35));
    for (let i = 0; i < 13; i++) p.path([[28 + i * 8.6, 40], [24 + i * 8.6, 80]]);
    p.path([[30, 80], [30, 108]]);
    p.path([[130, 80], [130, 108]]);
  },
  mast: (p) => {
    p.path([[58, 108], [74, 14], [86, 14], [102, 108]]);
    for (const y of [30, 52, 76]) p.path([[34, y], [126, y]]);
    p.path([[66, 68], [96, 92], [62, 108]]);
  },
  toaster: (p) => {
    p.box(24, 40, 112, 66, 14, p.grey);
    p.box(44, 30, 24, 14, 3, p.fill(1, 0.4));
    p.box(92, 30, 24, 14, 3, p.fill(1, 0.4));
    p.disc(118, 82, 8);
  },
  gluehlampe: (p) => bulb(p, 1),
  heizplatte: (p) => {
    p.box(20, 58, 120, 30, 6, p.grey);
    p.box(34, 48, 92, 10, 3, p.fill(1, 0.45));
    p.disc(116, 74, 7);
  },
  thermometer: (p) => {
    p.box(74, 10, 12, 82, 6, p.grey);
    p.disc(80, 96, 14, p.fill(1, 0.8));
    p.box(77, 50, 6, 40, 2, p.fill(1, 0.8));
  },
  netzgeraet: (p) => {
    p.box(18, 30, 124, 70, 6, p.grey);
    p.box(74, 40, 56, 24, 3, p.fill(0, 0.3));
    p.disc(44, 54, 14);
    p.disc(92, 84, 6, p.fill(1, 0.8));
    p.disc(114, 84, 6, p.grey);
  },
  messgeraet: (p) => meter(p, 2),
  pt100: (p) => {
    p.box(20, 54, 100, 12, 5, p.grey);
    p.box(120, 48, 28, 24, 4, p.fill(0, 0.4));
    p.path([[148, 60], [156, 44]]);
  },
  fieberthermometer: (p) => {
    p.path([[20, 68], [38, 52], [128, 40], [144, 58], [128, 70], [36, 78]], p.grey, true);
    p.box(70, 50, 40, 18, 3, p.fill(2, 0.35));
  },
  stabmagnet: (p) => {
    p.box(24, 46, 56, 30, 3, p.fill(1, 0.75));
    p.box(80, 46, 56, 30, 3, p.fill(2, 0.75));
  },
  schwebeversuch: (p) => {
    p.box(28, 82, 104, 22, 6, p.fill(0, 0.25));
    p.box(52, 72, 56, 12, 4, p.grey);
    p.box(60, 36, 40, 16, 3, p.fill(1, 0.7));
    for (const x of [68, 80, 92]) p.path([[x, 56], [x, 66]]);
  },
  stickstoff: (p) => {
    p.box(44, 30, 72, 80, 18, p.grey);
    p.box(66, 14, 28, 18, 4, p.fill(0, 0.3));
    p.curve(36, 124, (x) => 14 + 6 * Math.sin(x / 8));
  },
  mrt: (p) => {
    p.box(20, 18, 96, 84, 40, p.grey);
    p.disc(68, 60, 24, p.fill(0, 0.25));
    p.box(70, 74, 80, 10, 4, p.grey);
  },
  maglev: (p) => {
    p.path([[14, 64], [54, 42], [146, 42], [146, 72], [14, 72]], p.grey, true);
    for (let i = 0; i < 5; i++) p.box(62 + i * 16, 48, 10, 10, 2, p.fill(0, 0.35));
    p.box(10, 84, 140, 8, 2, p.fill(4, 0.5));
    for (const x of [30, 76, 124]) p.path([[x, 92], [x, 108]]);
  },
  supraleiterkabel: (p) => {
    p.disc(80, 60, 44, p.grey);
    p.disc(80, 60, 30, p.fill(0, 0.2));
    for (let i = 0; i < 6; i++) p.box(74 + 20 * Math.cos(i), 56 + 20 * Math.sin(i), 12, 8, 2, p.fill(3, 0.8));
  },
  beschleuniger: (p) => {
    p.box(14, 40, 132, 44, 20, p.fill(0, 0.35));
    for (const x of [40, 70, 100]) p.path([[x, 40], [x, 84]]);
    p.path([[30, 84], [24, 108]]);
    p.path([[128, 84], [134, 108]]);
  },
};
