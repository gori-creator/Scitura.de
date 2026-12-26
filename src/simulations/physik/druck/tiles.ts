/** Fotos: Zuordnung, Bildunterschriften, Kacheln und gezeichnete Ersatzgrafiken. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, wrap, type View } from './common';

export const IMAGES = {
  // Szenenfotos
  heel: 'stoeckelschuh.webp',
  trainer: 'turnschuh.webp',
  aneroid: 'barometer.webp',
  hemispheres: 'halbkugeln.webp',
  underwater: 'unterwasser.webp',
  mountain: 'berg.webp',
  coast: 'kueste.webp',
  snow: 'schneefeld.webp',
  car: 'auto.webp',
  cuff: 'blutdruckmessgeraet.webp',
  body: 'koerper-kreislauf.webp',
  bodyArm: 'koerper-kreislauf-arm.webp',
  rov: 'tauchroboter.webp',
  tower: 'wasserturm.webp',
  glass: 'glas-strohhalm.webp',
  head: 'kopf-trinkt.webp',
  // aus anderen Simulationen übernommen
  elephant: 'elefant.webp',
  pin: 'reisszwecke.webp',
  sub: 'u-boot.webp',
  cylinder: 'messzylinder.webp',
  plane: 'flugzeug.webp',
  balloon: 'heissluftballon.webp',
  gauge: 'manometer.webp',
  airpump: 'luftpumpe.webp',
  windmill: 'windrad.webp',
  kite: 'drachen.webp',
  pump: 'pumpe.webp',
  beaker: 'becherglas.webp',
  can: 'konservendose.webp',
  // Runde 173
  ski: 'ski.webp',
  snowshoe: 'schneeschuhe.webp',
  knife: 'kuechenmesser.webp',
  jack: 'wagenheber.webp',
  digger: 'bagger.webp',
  syringes: 'spritzen-schlauch.webp',
  suction: 'saugnapf.webp',
  dam: 'staudamm.webp',
  handpump: 'schwengelpumpe.webp',
  tyre: 'autoreifen.webp',
  depthGauge: 'tiefenmesser.webp',
  drip: 'infusionsbeutel.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Bildunterschriften (Deutsch, Englisch). */
export const CAPTIONS: Record<ImageKey, readonly [string, string]> = {
  heel: ['Stöckelschuh', 'high heel'],
  trainer: ['Turnschuh', 'trainer'],
  aneroid: ['Dosenbarometer', 'aneroid barometer'],
  hemispheres: ['Halbkugeln', 'hemispheres'],
  underwater: ['unter Wasser', 'under water'],
  mountain: ['Gebirge', 'mountains'],
  coast: ['Küste', 'coast'],
  snow: ['Schnee', 'snow'],
  car: ['Auto', 'car'],
  cuff: ['Blutdruckmessgerät', 'blood pressure monitor'],
  body: ['Blutkreislauf', 'blood circulation'],
  bodyArm: ['Blutkreislauf', 'blood circulation'],
  rov: ['Tauchroboter', 'underwater robot'],
  tower: ['Wasserturm', 'water tower'],
  glass: ['Glas mit Halm', 'glass with straw'],
  head: ['Trinken am Halm', 'drinking through a straw'],
  elephant: ['Elefant', 'elephant'],
  pin: ['Reißzwecke', 'drawing pin'],
  sub: ['U-Boot', 'submarine'],
  cylinder: ['Messzylinder', 'measuring cylinder'],
  plane: ['Flugzeug', 'aeroplane'],
  balloon: ['Heißluftballon', 'hot-air balloon'],
  gauge: ['Manometer', 'pressure gauge'],
  airpump: ['Luftpumpe', 'air pump'],
  windmill: ['Windrad', 'wind turbine'],
  kite: ['Drachen', 'kite'],
  pump: ['Pumpe', 'pump'],
  beaker: ['Becherglas', 'beaker'],
  can: ['Konservendose', 'tin can'],
  ski: ['Ski', 'skis'],
  snowshoe: ['Schneeschuhe', 'snowshoes'],
  knife: ['Küchenmesser', 'kitchen knife'],
  jack: ['Wagenheber', 'car jack'],
  digger: ['Bagger', 'excavator'],
  syringes: ['zwei Spritzen mit Schlauch', 'two syringes with a tube'],
  suction: ['Saugnapf', 'suction cup'],
  dam: ['Staumauer', 'dam'],
  handpump: ['Schwengelpumpe', 'hand pump'],
  tyre: ['Autoreifen', 'car tyre'],
  depthGauge: ['Tiefenmesser', 'depth gauge'],
  drip: ['Infusionsbeutel', 'infusion bag'],
};

export const caption = (v: Pick<View, 'lang'>, k: ImageKey): string => CAPTIONS[k][v.lang === 'de' ? 0 : 1];

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, label = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = label ? wrap(v, label, r.w - 4, 12).slice(0, 2) : [];
  const capH = capLines.length ? capLines.length * 15 + 4 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.07 : 0.035);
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
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 14 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

/** Fotos nebeneinander, mittig in `r`; bei zu wenig Platz entfällt die Reihe. Gibt die Höhe zurück. */
export function photos(v: View, r: Rect, list: readonly ImageKey[], maxH = 190): number {
  if (r.h < 56 || r.w < 90 || !list.length) return 0;
  let n = Math.min(list.length, Math.max(1, Math.floor((r.w + 8) / 104)));
  // Kacheln so breit, dass auch lange Wörter der Unterschrift hineinpassen
  const longest = (k: ImageKey) => Math.max(...caption(v, k).split(' ').map((w) => measure(v, w, 12)));
  while (n > 1 && (r.w - (n - 1) * 8) / n < Math.max(...list.slice(0, n).map(longest)) + 6) n--;
  const items = list.slice(0, n);
  const tw = Math.min(280, (r.w - (n - 1) * 8) / n);
  const capH = Math.max(...items.map((k) => Math.min(2, wrap(v, caption(v, k), tw - 4, 12).length))) * 15 + 4;
  const withCaption = r.h - capH >= 50;
  const h = Math.min(maxH + (withCaption ? capH : 0), r.h);
  const x0 = r.x + (r.w - n * tw - (n - 1) * 8) / 2;
  const y0 = r.y + Math.max(0, (r.h - h) / 2);
  items.forEach((k, i) => drawTile(v, { x: x0 + i * (tw + 8), y: y0, w: tw, h }, k, withCaption ? caption(v, k) : ''));
  return h;
}

/** Foto freistehend (ohne Kachel) oder Ersatzgrafik, z. B. als Gegenstand in einer Szene. */
export function picture(v: View, r: Rect, key: ImageKey): void {
  if (r.w < 6 || r.h < 6) return;
  const img = v.image(key);
  if (img && img.naturalWidth > 0) drawImageFit(v.g, img, r);
  else withPen(v, r, DRAWINGS[key]);
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  g: CanvasRenderingContext2D;
  fill: (i: number, a: number) => string;
  grey: string;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
}

function withPen(v: View, r: Rect, draw: (p: Pen) => void): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120) * 0.94;
  const grey = withAlpha(th.muted, 0.28);
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2;
  g.strokeStyle = th.muted;
  g.lineJoin = 'round';
  const paint = (f?: string) => {
    g.fillStyle = f ?? grey;
    g.fill();
    g.stroke();
  };
  draw({
    g,
    grey,
    fill: (i, a) => withAlpha(th.series[i]!, a),
    box: (x, y, w, h, rad = 3, f) => {
      roundRect(g, x, y, w, h, rad);
      paint(f);
    },
    disc: (x, y, rad, f) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(f);
    },
    path: (pts, f, close = false) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (close) g.closePath();
      if (close || f) paint(f);
      else g.stroke();
    },
  });
  g.restore();
}

const shoe = (p: Pen, heel: boolean): void => {
  p.path(heel ? [[26, 56], [62, 62], [134, 92], [128, 98], [92, 98], [60, 76], [40, 76], [36, 104], [30, 104], [26, 70]] : [[24, 52], [58, 50], [90, 70], [136, 80], [138, 98], [24, 98]], p.fill(1, 0.45), true);
  if (!heel) p.box(24, 92, 114, 10, 5);
};

const vessel = (p: Pen, x: number, y: number, w: number, h: number, level: number): void => {
  p.box(x, y + h * (1 - level), w, h * level, 2, p.fill(0, 0.4));
  p.path([[x, y], [x, y + h], [x + w, y + h], [x + w, y]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  heel: (p) => shoe(p, true),
  trainer: (p) => shoe(p, false),
  aneroid: (p) => {
    p.disc(80, 62, 44);
    p.disc(80, 62, 34, p.fill(4, 0.2));
    p.path([[80, 62], [102, 40]]);
    p.disc(80, 12, 6);
  },
  hemispheres: (p) => {
    p.disc(80, 60, 36, p.fill(3, 0.5));
    p.box(76, 20, 8, 80, 2);
    p.disc(34, 60, 10);
    p.disc(126, 60, 10);
  },
  underwater: (p) => {
    p.box(12, 20, 136, 84, 6, p.fill(0, 0.45));
    for (const y of [40, 60, 80]) p.path([[24, y], [44, y - 6], [64, y], [84, y - 6], [104, y], [124, y - 6], [136, y]]);
  },
  mountain: (p) => {
    p.path([[10, 102], [62, 26], [90, 70], [112, 46], [150, 102]], p.grey, true);
    p.path([[48, 47], [62, 26], [75, 47], [66, 42], [58, 50]], p.fill(0, 0.1), true);
  },
  coast: (p) => {
    p.box(10, 62, 140, 42, 2, p.fill(0, 0.45));
    p.path([[10, 104], [10, 66], [66, 70], [96, 104]], p.fill(3, 0.5), true);
    p.disc(122, 30, 14, p.fill(3, 0.6));
  },
  snow: (p) => {
    p.path([[10, 80], [40, 68], [80, 76], [118, 62], [150, 72], [150, 104], [10, 104]], p.fill(0, 0.12), true);
  },
  car: (p) => {
    p.path([[18, 80], [24, 58], [50, 54], [68, 34], [112, 34], [130, 56], [144, 62], [144, 80]], p.fill(0, 0.5), true);
    p.disc(46, 84, 13);
    p.disc(114, 84, 13);
  },
  cuff: (p) => {
    p.box(30, 44, 56, 38, 14, p.fill(0, 0.4));
    p.disc(112, 52, 20);
    p.path([[112, 52], [122, 42]]);
    p.path([[86, 64], [100, 66], [118, 72], [122, 92]]);
    p.disc(122, 98, 9);
  },
  body: (p) => {
    p.disc(80, 20, 11);
    p.box(66, 34, 28, 42, 10);
    p.box(68, 76, 10, 36, 4);
    p.box(82, 76, 10, 36, 4);
    p.disc(84, 48, 5, p.fill(1, 0.8));
  },
  bodyArm: (p) => {
    p.disc(80, 30, 10);
    p.box(66, 42, 28, 36, 10);
    p.box(92, 8, 9, 40, 4);
    p.box(68, 78, 10, 34, 4);
    p.box(82, 78, 10, 34, 4);
  },
  rov: (p) => {
    p.box(30, 42, 92, 42, 8, p.fill(3, 0.5));
    p.disc(128, 63, 16, p.fill(0, 0.3));
    p.disc(56, 63, 11);
    p.disc(90, 63, 11);
    p.box(52, 30, 48, 8, 3);
  },
  tower: (p) => {
    p.box(72, 46, 16, 66, 2);
    p.box(48, 14, 64, 34, 8, p.fill(0, 0.4));
  },
  glass: (p) => {
    vessel(p, 56, 40, 48, 70, 0.7);
    p.box(84, 10, 6, 92, 2, p.fill(1, 0.4));
  },
  head: (p) => {
    vessel(p, 92, 62, 34, 48, 0.7);
    p.disc(56, 40, 24);
    p.path([[72, 52], [108, 40], [112, 96]]);
  },
  elephant: (p) => {
    p.disc(78, 54, 34);
    p.disc(114, 46, 22);
    p.box(52, 74, 15, 34, 4);
    p.box(86, 74, 15, 34, 4);
    p.path([[130, 56], [142, 78], [136, 96], [128, 94], [132, 78], [122, 62]], p.grey, true);
    p.disc(104, 46, 12, p.fill(4, 0.3));
  },
  pin: (p) => {
    p.box(50, 34, 60, 14, 6, p.fill(3, 0.6));
    p.box(64, 48, 32, 26, 3, p.fill(3, 0.6));
    p.box(48, 74, 64, 10, 5, p.fill(3, 0.6));
    p.path([[76, 84], [80, 112], [84, 84]], p.grey, true);
  },
  sub: (p) => {
    p.box(20, 52, 116, 36, 18, p.fill(4, 0.5));
    p.box(66, 30, 30, 24, 4, p.fill(4, 0.5));
    p.path([[136, 70], [150, 56], [150, 84]], p.grey, true);
    for (const x of [46, 70, 94]) p.disc(x, 70, 5);
  },
  cylinder: (p) => {
    vessel(p, 64, 12, 30, 92, 0.6);
    p.box(52, 104, 54, 8, 3);
    for (let y = 26; y < 100; y += 12) p.path([[64, y], [74, y]]);
  },
  plane: (p) => {
    p.box(16, 52, 124, 18, 9);
    p.path([[62, 62], [40, 100], [56, 100], [96, 64]], p.grey, true);
    p.path([[120, 54], [140, 28], [148, 28], [138, 56]], p.grey, true);
  },
  balloon: (p) => {
    p.disc(80, 46, 36, p.fill(1, 0.45));
    p.path([[52, 68], [72, 90], [88, 90], [108, 68]]);
    p.box(68, 90, 24, 18, 3, p.fill(3, 0.5));
  },
  gauge: (p) => {
    p.disc(80, 56, 42);
    p.disc(80, 56, 33, p.fill(0, 0.12));
    p.path([[80, 56], [60, 36]]);
    p.box(72, 96, 16, 18, 3);
  },
  airpump: (p) => {
    p.box(68, 30, 24, 72, 4, p.fill(4, 0.3));
    p.box(76, 8, 8, 24, 2);
    p.box(58, 6, 44, 8, 3);
    p.box(54, 102, 52, 8, 3);
    p.path([[92, 92], [120, 90], [126, 60]]);
  },
  windmill: (p) => {
    p.path([[76, 112], [79, 46], [83, 46], [86, 112]], p.grey, true);
    p.path([[81, 46], [84, 6], [90, 40]], p.grey, true);
    p.path([[81, 46], [118, 66], [86, 56]], p.grey, true);
    p.path([[81, 46], [44, 66], [68, 44]], p.grey, true);
    p.disc(81, 46, 6);
  },
  kite: (p) => {
    p.path([[94, 10], [126, 44], [86, 72], [64, 34]], p.fill(1, 0.5), true);
    p.path([[94, 10], [86, 72]]);
    p.path([[64, 34], [126, 44]]);
    p.path([[86, 72], [70, 88], [74, 98], [52, 108], [30, 106]]);
  },
  pump: (p) => {
    p.disc(70, 64, 30, p.fill(0, 0.35));
    p.box(88, 52, 48, 24, 4);
    p.box(58, 14, 22, 26, 3);
    p.box(44, 94, 70, 12, 3);
  },
  beaker: (p) => {
    vessel(p, 48, 24, 64, 84, 0.55);
    for (let y = 40; y < 100; y += 16) p.path([[48, y], [62, y]]);
  },
  can: (p) => {
    p.box(50, 24, 60, 84, 8, p.fill(4, 0.35));
    for (const y of [40, 66, 92]) p.path([[50, y], [110, y]]);
  },
  ski: (p) => {
    for (const y of [46, 70]) p.path([[12, y], [132, y], [146, y - 12], [150, y - 8], [136, y + 8], [12, y + 8]], p.fill(0, 0.5), true);
    p.box(66, 42, 22, 12, 3);
    p.box(66, 66, 22, 12, 3);
  },
  snowshoe: (p) => {
    for (const x of [30, 90]) {
      p.box(x, 14, 40, 92, 20, p.fill(3, 0.15));
      for (let y = 30; y < 96; y += 14) p.path([[x + 2, y], [x + 38, y]]);
      p.box(x + 10, 50, 20, 26, 6, p.fill(1, 0.4));
    }
  },
  knife: (p) => {
    p.path([[14, 62], [100, 46], [100, 68], [40, 70]], p.grey, true);
    p.box(100, 46, 48, 20, 6, p.fill(3, 0.6));
  },
  jack: (p) => {
    p.box(22, 100, 116, 10, 3);
    p.path([[80, 100], [42, 68], [80, 36], [118, 68], [80, 100]]);
    p.path([[42, 68], [142, 68]]);
    p.box(60, 24, 40, 12, 3, p.fill(1, 0.5));
  },
  digger: (p) => {
    p.box(24, 88, 80, 20, 10);
    p.box(42, 52, 44, 36, 4, p.fill(3, 0.6));
    p.path([[80, 66], [112, 24], [130, 62], [122, 64], [110, 40], [88, 74]], p.fill(3, 0.6), true);
    p.path([[118, 62], [144, 62], [138, 82], [122, 78]], p.grey, true);
  },
  syringes: (p) => {
    p.box(24, 36, 26, 54, 3, p.fill(0, 0.3));
    p.box(100, 26, 38, 64, 3, p.fill(0, 0.3));
    p.box(34, 14, 6, 28, 1);
    p.box(116, 8, 6, 24, 1);
    p.box(22, 12, 30, 5, 2);
    p.box(104, 6, 30, 5, 2);
    p.path([[37, 90], [37, 108], [119, 108], [119, 90]]);
  },
  suction: (p) => {
    p.path([[34, 92], [52, 62], [72, 52], [88, 52], [108, 62], [126, 92]], p.fill(1, 0.4), true);
    p.box(70, 24, 20, 30, 4, p.fill(1, 0.4));
    p.box(20, 92, 120, 8, 2);
  },
  dam: (p) => {
    p.box(12, 36, 62, 68, 0, p.fill(0, 0.45));
    p.path([[74, 26], [90, 26], [132, 104], [74, 104]], p.grey, true);
    p.path([[12, 104], [150, 104]]);
  },
  handpump: (p) => {
    p.box(66, 36, 22, 70, 3, p.fill(4, 0.4));
    p.path([[88, 56], [116, 58], [118, 70], [108, 68], [88, 68]], p.grey, true);
    p.path([[74, 36], [40, 16], [34, 56]]);
    p.box(48, 106, 60, 8, 3);
  },
  tyre: (p) => {
    p.disc(80, 62, 48, p.fill(4, 0.75));
    p.disc(80, 62, 28);
    p.disc(80, 62, 7);
  },
  depthGauge: (p) => {
    p.box(16, 52, 128, 20, 8, p.fill(4, 0.6));
    p.disc(80, 62, 36);
    p.disc(80, 62, 27, p.fill(0, 0.25));
  },
  drip: (p) => {
    p.path([[54, 116], [54, 8], [86, 8]]);
    p.box(70, 16, 34, 46, 8, p.fill(0, 0.3));
    p.path([[87, 62], [87, 76], [102, 92], [120, 96]]);
    p.box(36, 110, 38, 6, 2);
  },
};
