/** Fotos: Zuordnung, Bildunterschriften, Kacheln und gezeichnete Ersatzgrafiken. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, measure, text, wrap, type Message, type View } from './common';

export const IMAGES = {
  // bisherige Szenenfotos
  iron: 'buegeleisen.webp',
  balloon: 'heissluftballon.webp',
  sky: 'himmel-huegel.webp',
  polarSea: 'polarmeer.webp',
  // Brückenfuge: die beiden Stahlplatten aus einem Foto, getrennt entlang des Spalts
  jointL: 'dehnungsfuge-links.webp',
  jointR: 'dehnungsfuge-rechts.webp',
  bottleFull: 'flasche-voll.webp',
  bottleBurst: 'flasche-geplatzt.webp',
  tealights: 'teelichter.webp',
  iceberg: 'eisberg.webp',
  bridge: 'bruecke.webp',
  pylon: 'strommast.webp',
  thermo: 'thermometer.webp',
  piston: 'gaskolben.webp',
  // aus anderen Simulationen übernommen
  rods: 'metallstaebe.webp',
  pipe: 'rohrleitung.webp',
  kettle: 'wasserkocher.webp',
  heating: 'hausheizung.webp',
  pot: 'kochtopf.webp',
  rubber: 'luftballon.webp',
  winter: 'see-winter.webp',
  summer: 'see-sommer.webp',
  fish: 'fisch.webp',
  cube: 'eiswuerfel.webp',
  scale: 'digitalwaage.webp',
  train: 'zug.webp',
  // Runde 177
  rail: 'schienenstoss.webp',
  ballRing: 'kugel-ring.webp',
  bimetal: 'bimetallstreifen.webp',
  dial: 'bimetallthermometer.webp',
  jar: 'marmeladenglas.webp',
  tank: 'ausdehnungsgefaess.webp',
  frost: 'frostsprengung.webp',
  burstPipe: 'wasserrohr-geplatzt.webp',
  loop: 'dehnungsbogen.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Bildunterschriften (Deutsch, Englisch). */
export const CAPTIONS: Record<ImageKey, readonly [string, string]> = {
  iron: ['Bügeleisen', 'iron'],
  balloon: ['Heißluftballon', 'hot-air balloon'],
  sky: ['Himmel', 'sky'],
  polarSea: ['Polarmeer', 'polar sea'],
  jointL: ['Dehnungsfuge', 'expansion joint'],
  jointR: ['Dehnungsfuge', 'expansion joint'],
  bottleFull: ['volle Flasche', 'full bottle'],
  bottleBurst: ['geplatzte Flasche', 'burst bottle'],
  tealights: ['Teelichter', 'tealights'],
  iceberg: ['Eisberg', 'iceberg'],
  bridge: ['Brücke', 'bridge'],
  pylon: ['Strommast', 'pylon'],
  thermo: ['Thermometer', 'thermometer'],
  piston: ['Gaskolben', 'gas piston'],
  rods: ['Metallstäbe', 'metal rods'],
  pipe: ['Rohrleitung', 'pipeline'],
  kettle: ['Wasserkocher', 'kettle'],
  heating: ['Heizung', 'heating system'],
  pot: ['Kochtopf', 'cooking pot'],
  rubber: ['Luftballon', 'toy balloon'],
  winter: ['See im Winter', 'lake in winter'],
  summer: ['See im Sommer', 'lake in summer'],
  fish: ['Forelle', 'trout'],
  cube: ['Eiswürfel', 'ice cube'],
  scale: ['Waage', 'scales'],
  train: ['Zug', 'train'],
  rail: ['Schienenstoß', 'rail joint'],
  ballRing: ['Kugel und Ring', 'ball and ring'],
  bimetal: ['Bimetallstreifen', 'bimetal strip'],
  dial: ['Bimetall-Thermometer', 'dial thermometer'],
  jar: ['Schraubglas', 'screw-top jar'],
  tank: ['Ausdehnungsgefäß', 'expansion vessel'],
  frost: ['Frostsprengung', 'frost weathering'],
  burstPipe: ['geplatztes Rohr', 'burst pipe'],
  loop: ['Dehnungsbogen', 'expansion loop'],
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
  picture(v, { x: pic.x + 3, y: pic.y + 3, w: pic.w - 6, h: pic.h - 6 }, key);
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, pic.y + pic.h + 14 + k * 15, { size: 12, color: th.muted, align: 'center' }));
}

/** Fotos nebeneinander, mittig in `r`; bei zu wenig Platz entfällt die Reihe. Gibt die Höhe zurück. */
export function photos(v: View, r: Rect, list: readonly ImageKey[], maxH = 190): number {
  if (r.h < 56 || r.w < 90 || !list.length) return 0;
  let n = Math.min(list.length, Math.max(1, Math.floor((r.w + 8) / 104)));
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

/** Foto freistehend (ohne Kachel) oder Ersatzgrafik. */
export function picture(v: View, r: Rect, key: ImageKey): void {
  if (r.w < 6 || r.h < 6) return;
  const img = v.image(key);
  if (img && img.naturalWidth > 0) drawImageFit(v.g, img, r);
  else withPen(v, r, DRAWINGS[key]);
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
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

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  iron: (p) => {
    p.path([[20, 88], [132, 88], [112, 54], [62, 54]], p.fill(0, 0.4), true);
    p.path([[58, 54], [66, 30], [108, 30], [116, 54]]);
    p.box(18, 88, 118, 10, 3);
  },
  balloon: (p) => {
    p.disc(80, 46, 36, p.fill(1, 0.45));
    p.path([[52, 68], [72, 90], [88, 90], [108, 68]]);
    p.box(68, 90, 24, 18, 3, p.fill(3, 0.5));
  },
  sky: (p) => {
    p.box(6, 6, 148, 108, 6, p.fill(0, 0.2));
    p.path([[6, 90], [50, 70], [100, 92], [154, 74], [154, 114], [6, 114]], p.fill(2, 0.4), true);
  },
  polarSea: (p) => {
    p.box(6, 62, 148, 52, 4, p.fill(0, 0.4));
    p.path([[40, 62], [70, 24], [92, 48], [108, 40], [128, 62]], p.fill(0, 0.1), true);
  },
  jointL: (p) => p.box(14, 40, 64, 40, 2),
  jointR: (p) => p.box(82, 40, 64, 40, 2),
  bottleFull: (p) => {
    p.box(56, 30, 48, 82, 12, p.fill(0, 0.3));
    p.box(68, 10, 24, 22, 3);
  },
  bottleBurst: (p) => {
    p.box(56, 30, 48, 82, 12, p.fill(0, 0.15));
    p.box(68, 10, 24, 22, 3);
    p.path([[64, 44], [86, 62], [70, 76], [94, 100]]);
  },
  tealights: (p) => {
    for (const x of [30, 80, 130]) {
      p.box(x - 18, 84, 36, 22, 4);
      p.path([[x - 6, 80], [x, 58], [x + 6, 80]], p.fill(1, 0.7), true);
    }
  },
  iceberg: (p) => {
    p.path([[60, 14], [106, 34], [130, 80], [100, 112], [48, 108], [30, 66]], p.fill(0, 0.2), true);
  },
  bridge: (p) => {
    p.box(8, 40, 144, 12, 2);
    for (const x of [28, 76, 124]) p.box(x, 52, 10, 56, 2);
  },
  pylon: (p) => {
    p.path([[60, 114], [76, 8], [84, 8], [100, 114]]);
    for (const y of [28, 52]) p.path([[46, y], [114, y]]);
    p.path([[66, 74], [94, 94]]);
    p.path([[94, 74], [66, 94]]);
  },
  thermo: (p) => {
    p.box(73, 8, 14, 90, 7);
    p.disc(80, 100, 14, p.fill(1, 0.7));
    p.box(77, 56, 6, 40, 2, p.fill(1, 0.7));
  },
  piston: (p) => {
    p.path([[44, 24], [44, 112], [116, 112], [116, 24]]);
    p.box(46, 56, 68, 12, 2);
    p.box(75, 8, 10, 48, 2);
  },
  rods: (p) => {
    p.path([[14, 92], [126, 24], [136, 38], [24, 106]], p.fill(1, 0.5), true);
    p.path([[40, 108], [146, 46], [154, 58], [48, 118]], p.grey, true);
  },
  pipe: (p) => {
    p.box(10, 48, 140, 26, 6, p.fill(2, 0.4));
    for (const x of [34, 80, 126]) p.box(x, 44, 8, 34, 2);
  },
  kettle: (p) => {
    p.path([[52, 104], [58, 34], [102, 34], [110, 104]], p.grey, true);
    p.path([[104, 44], [132, 52], [108, 84]]);
    p.box(48, 104, 66, 10, 3);
  },
  heating: (p) => {
    p.box(48, 26, 60, 88, 6);
    p.path([[64, 26], [64, 6]]);
    p.path([[92, 26], [92, 6]]);
    p.box(64, 44, 28, 16, 2, p.fill(0, 0.4));
  },
  pot: (p) => {
    p.box(36, 46, 88, 62, 8);
    p.path([[36, 58], [16, 58], [16, 70], [36, 70]]);
    p.path([[124, 58], [144, 58], [144, 70], [124, 70]]);
    p.path([[62, 36], [68, 24], [62, 12]]);
    p.path([[94, 36], [100, 24], [94, 12]]);
  },
  rubber: (p) => {
    p.disc(80, 46, 36, p.fill(1, 0.55));
    p.path([[80, 82], [74, 92], [86, 92]], p.fill(1, 0.55), true);
    p.path([[80, 92], [74, 106], [84, 116]]);
  },
  winter: (p) => {
    p.box(8, 64, 144, 48, 4, p.fill(0, 0.15));
    for (const x of [30, 58, 112, 134]) {
      p.path([[x, 64], [x, 34]]);
      p.path([[x - 10, 34], [x, 46], [x + 10, 30]]);
    }
  },
  summer: (p) => {
    p.box(8, 64, 144, 48, 4, p.fill(0, 0.45));
    for (const x of [30, 58, 112, 134]) {
      p.path([[x, 64], [x, 48]]);
      p.disc(x, 38, 14, p.fill(2, 0.6));
    }
  },
  fish: (p) => {
    p.path([[20, 62], [56, 36], [108, 44], [140, 36], [130, 62], [140, 88], [108, 80], [56, 88]], p.fill(0, 0.3), true);
    p.disc(46, 56, 4);
  },
  cube: (p) => {
    p.path([[40, 42], [84, 24], [126, 42], [80, 62]], p.fill(0, 0.12), true);
    p.path([[40, 42], [80, 62], [80, 108], [40, 88]], p.fill(0, 0.25), true);
    p.path([[80, 62], [126, 42], [126, 88], [80, 108]], p.fill(0, 0.4), true);
  },
  scale: (p) => {
    p.box(28, 58, 104, 46, 8);
    p.box(36, 42, 88, 12, 4);
    p.box(52, 70, 56, 20, 3, p.fill(4, 0.6));
  },
  train: (p) => {
    p.path([[10, 80], [10, 50], [112, 50], [148, 70], [150, 80]], p.grey, true);
    for (const x of [22, 46, 70, 94]) p.box(x, 56, 16, 12, 2, p.fill(0, 0.4));
    for (const x of [30, 56, 110, 134]) p.disc(x, 86, 6);
  },
  rail: (p) => {
    p.box(10, 48, 66, 16, 2);
    p.box(84, 48, 66, 16, 2);
    p.box(10, 64, 66, 6, 1);
    p.box(84, 64, 66, 6, 1);
    for (const x of [18, 48, 92, 124]) p.box(x, 76, 18, 30, 2, p.fill(3, 0.4));
  },
  ballRing: (p) => {
    p.disc(46, 46, 24, p.fill(3, 0.5));
    p.path([[46, 22], [46, 6], [20, 6]]);
    p.disc(112, 76, 30);
    p.disc(112, 76, 21, p.fill(0, 0.05));
    p.path([[112, 106], [112, 118], [148, 118]]);
  },
  bimetal: (p) => {
    p.box(12, 40, 14, 44, 2);
    p.path([[26, 50], [86, 52], [140, 74]]);
    p.path([[26, 58], [84, 60], [137, 81]]);
    p.path([[60, 112], [66, 94], [72, 112]], p.fill(1, 0.7), true);
  },
  dial: (p) => {
    p.disc(80, 56, 44);
    p.disc(80, 56, 35, p.fill(0, 0.1));
    p.path([[80, 56], [104, 34]]);
    p.box(76, 100, 8, 18, 2);
  },
  jar: (p) => {
    p.box(46, 34, 68, 78, 12, p.fill(1, 0.3));
    p.box(50, 16, 60, 18, 3);
  },
  tank: (p) => {
    p.box(48, 18, 64, 90, 28, p.fill(1, 0.45));
    p.box(72, 4, 16, 14, 2);
    p.path([[48, 62], [112, 62]]);
  },
  frost: (p) => {
    p.path([[20, 108], [28, 46], [62, 22], [76, 58], [66, 74], [78, 108]], p.grey, true);
    p.path([[88, 108], [86, 76], [96, 62], [84, 22], [130, 40], [142, 108]], p.grey, true);
    p.path([[78, 30], [86, 58], [74, 72], [82, 104]], p.fill(0, 0.3), true);
  },
  burstPipe: (p) => {
    p.path([[10, 50], [66, 50], [78, 34], [86, 56], [96, 44], [96, 50], [150, 50], [150, 74], [94, 74], [82, 88], [76, 70], [66, 74], [10, 74]], p.fill(1, 0.3), true);
  },
  loop: (p) => {
    p.path([[10, 92], [52, 92], [52, 30], [108, 30], [108, 92], [150, 92]]);
    p.path([[10, 106], [66, 106], [66, 44], [94, 44], [94, 106], [150, 106]]);
  },
};

/** Fußbereich einer Ansicht: Meldung und darunter die passenden Fotos. */
export function footer(v: View, r: Rect, message: Message, list: readonly ImageKey[], maxH = 170): void {
  const h = banner(v, r.x, r.y, r.w, message);
  photos(v, { x: r.x, y: r.y + h + 8, w: r.w, h: r.h - h - 8 }, list, maxH);
}
