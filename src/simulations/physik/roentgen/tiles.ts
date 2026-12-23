/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  // übernommen aus anderen Simulationen
  geraet: 'roentgengeraet.webp',
  bleiblock: 'bleiblock.webp',
  zaehlrohr: 'zaehlrohr.webp',
  zaehlgeraet: 'zaehlgeraet.webp',
  wasser: 'wasser.webp',
  kupferdraht: 'kupferdraht.webp',
  nagel: 'eisennagel.webp',
  goldfolie: 'goldfolie.webp',
  knochen: 'knochenfund.webp',
  alu: 'probe-aluminium.webp',
  kupfer: 'probe-kupfer.webp',
  eisen: 'probe-eisen.webp',
  silber: 'blech-silber.webp',
  blei: 'blech-blei.webp',
  salz: 'salzkristall.webp',
  steinsalz: 'steinsalz.webp',
  lupe: 'lupe.webp',
  diamant: 'diamant.webp',
  gluehlampe: 'gluehlampe.webp',
  silicium: 'siliciumscheibe.webp',
  graphit: 'graphit.webp',
  // eigene Fotos (Runde 144)
  roehre: 'roentgenroehre.webp',
  drehanode: 'drehanode.webp',
  schulgeraet: 'schulroentgengeraet.webp',
  handbild: 'roentgenbild-hand.webp',
  scanner: 'gepaeckscanner.webp',
  kofferbild: 'roentgenbild-koffer.webp',
  schuerze: 'bleischuerze.webp',
  lif: 'lif-kristall.webp',
  schirm: 'leuchtschirm.webp',
  kassette: 'detektorkassette.webp',
  wolfram: 'wolframstab.webp',
  molybdaen: 'molybdaenblech.webp',
  rfa: 'rfa-handgeraet.webp',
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


const bar = (p: Pen, color: string): void => {
  p.path([[24, 56], [112, 56], [112, 84], [24, 84]], color, true);
  p.path([[24, 56], [44, 42], [132, 42], [112, 56]], color, true);
  p.path([[112, 56], [132, 42], [132, 70], [112, 84]], p.grey, true);
};
const sheet = (p: Pen, color: string): void => p.path([[62, 10], [90, 14], [90, 108], [62, 104]], color, true);
const cube = (p: Pen, color: string): void => {
  p.path([[42, 42], [92, 42], [92, 100], [42, 100]], color, true);
  p.path([[42, 42], [64, 24], [116, 24], [92, 42]], color, true);
  p.path([[92, 42], [116, 24], [116, 80], [92, 100]], p.grey, true);
};
const tubeShape = (p: Pen): void => {
  p.box(16, 38, 128, 46, 22, p.fill(0, 0.1));
  p.box(30, 50, 14, 22, 2, p.grey);
  p.path([[44, 56], [50, 62], [44, 68]]);
  p.path([[100, 46], [118, 52], [118, 72], [112, 74]], p.fill(3, 0.6), true);
  p.path([[6, 61], [16, 61]]);
  p.path([[144, 61], [154, 61]]);
};
const bones = (p: Pen): void => {
  for (const [x, y1] of [[52, 46], [68, 26], [84, 22], [100, 30]] as const) p.path([[x, y1], [80 + (x - 80) * 0.5, 80]]);
  p.path([[38, 66], [66, 86]]);
  p.disc(80, 88, 8, p.grey);
  p.path([[76, 96], [72, 112]]);
  p.path([[86, 96], [90, 112]]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  geraet: (p) => {
    p.path([[20, 14], [140, 14]]);
    p.path([[60, 14], [60, 40], [96, 40]]);
    p.box(92, 30, 22, 24, 3, p.grey);
    p.box(24, 76, 112, 10, 3, p.fill(0, 0.3));
    p.box(56, 86, 48, 26, 3, p.grey);
  },
  bleiblock: (p) => cube(p, p.fill(0, 0.45)),
  zaehlrohr: (p) => {
    p.box(16, 46, 118, 28, 12, p.grey);
    p.box(22, 50, 20, 20, 3, p.fill(3, 0.3));
    p.path([[134, 60], [150, 60]]);
  },
  zaehlgeraet: (p) => {
    p.box(30, 20, 100, 82, 8, p.grey);
    p.box(40, 30, 80, 38, 3, p.fill(2, 0.3));
    p.disc(56, 86, 7, p.fill(1, 0.8));
    p.box(88, 80, 14, 16, 3);
  },
  wasser: (p) => {
    p.path([[52, 20], [60, 108], [100, 108], [108, 20]], p.grey, true);
    p.path([[55, 50], [61, 104], [99, 104], [105, 50]], p.fill(0, 0.35), true);
  },
  kupferdraht: (p) => {
    for (const r of [46, 38, 30]) p.disc(78, 60, r);
    p.path([[108, 90], [150, 104]]);
  },
  nagel: (p) => {
    p.box(62, 12, 36, 7, 2, p.grey);
    p.path([[74, 19], [86, 19], [83, 94], [80, 112], [77, 94]], p.grey, true);
  },
  goldfolie: (p) => p.path([[24, 40], [66, 22], [106, 30], [138, 52], [124, 92], [72, 102], [34, 82]], p.fill(3, 0.65), true),
  knochen: (p) => {
    p.box(40, 52, 80, 18, 8, p.fill(3, 0.3));
    for (const [x, y] of [[36, 52], [36, 72], [124, 50], [124, 70]] as const) p.disc(x, y, 12, p.fill(3, 0.3));
  },
  alu: (p) => bar(p, p.fill(0, 0.2)),
  kupfer: (p) => bar(p, p.fill(1, 0.55)),
  eisen: (p) => bar(p, p.fill(4, 0.3)),
  silber: (p) => sheet(p, p.fill(5, 0.2)),
  blei: (p) => sheet(p, p.fill(0, 0.55)),
  salz: (p) => cube(p, p.fill(5, 0.12)),
  steinsalz: (p) => {
    p.box(22, 52, 52, 52, 3, p.fill(5, 0.15));
    p.box(72, 34, 36, 36, 3, p.fill(5, 0.15));
    p.box(100, 70, 40, 34, 3, p.fill(5, 0.15));
  },
  lupe: (p) => {
    p.disc(68, 50, 32, p.fill(0, 0.18));
    p.path([[91, 73], [124, 106]]);
  },
  diamant: (p) => {
    p.path([[40, 40], [58, 22], [102, 22], [120, 40], [80, 102]], p.fill(5, 0.2), true);
    p.path([[40, 40], [120, 40]]);
    p.path([[66, 40], [80, 102], [94, 40]]);
  },
  gluehlampe: (p) => {
    p.disc(80, 46, 34, p.fill(3, 0.3));
    p.box(66, 80, 28, 26, 3, p.grey);
    p.path([[70, 76], [72, 46], [76, 54], [80, 44], [84, 54], [88, 46], [90, 76]]);
  },
  silicium: (p) => {
    p.disc(80, 60, 48, p.fill(4, 0.25));
    p.path([[58, 102], [102, 102]]);
  },
  graphit: (p) => p.path([[30, 66], [58, 34], [108, 26], [132, 60], [112, 96], [56, 100]], p.fill(4, 0.75), true),
  roehre: tubeShape,
  drehanode: (p) => {
    p.disc(70, 56, 40, p.fill(3, 0.35));
    p.disc(70, 56, 24, p.grey);
    p.box(68, 50, 62, 12, 3, p.grey);
    p.box(130, 42, 16, 28, 3, p.grey);
  },
  schulgeraet: (p) => {
    p.box(10, 24, 140, 82, 6, p.grey);
    p.box(20, 34, 92, 52, 3, p.fill(0, 0.15));
    p.box(30, 52, 26, 14, 2, p.fill(3, 0.5));
    p.box(72, 54, 6, 26, 1, p.fill(5, 0.3));
    p.disc(132, 48, 6, p.fill(1, 0.7));
    p.disc(132, 72, 6, p.fill(2, 0.7));
  },
  handbild: (p) => {
    p.box(30, 8, 100, 108, 4, p.fill(4, 0.35));
    bones(p);
  },
  scanner: (p) => {
    p.box(36, 18, 88, 70, 6, p.grey);
    p.box(54, 40, 52, 48, 2, p.fill(0, 0.4));
    p.box(10, 88, 140, 12, 4, p.fill(0, 0.3));
    p.box(62, 66, 34, 22, 3, p.fill(3, 0.4));
  },
  kofferbild: (p) => {
    p.box(24, 30, 112, 78, 8, p.fill(4, 0.3));
    p.box(62, 16, 36, 14, 3);
    p.disc(52, 62, 14, p.fill(3, 0.5));
    p.box(78, 52, 44, 8, 2, p.fill(0, 0.6));
    p.box(44, 84, 70, 12, 3, p.fill(2, 0.5));
  },
  schuerze: (p) => p.path([[58, 12], [70, 24], [90, 24], [102, 12], [112, 40], [120, 110], [40, 110], [48, 40]], p.fill(0, 0.45), true),
  lif: (p) => {
    p.path([[30, 72], [70, 56], [130, 68], [90, 86]], p.fill(5, 0.25), true);
    p.path([[30, 72], [90, 86], [90, 98], [30, 84]], p.fill(5, 0.15), true);
    p.path([[90, 86], [130, 68], [130, 80], [90, 98]], p.grey, true);
  },
  schirm: (p) => {
    p.box(28, 18, 104, 80, 4, p.grey);
    p.box(36, 26, 88, 64, 2, p.fill(2, 0.45));
    p.path([[66, 98], [58, 112]]);
    p.path([[94, 98], [102, 112]]);
  },
  kassette: (p) => {
    p.path([[24, 48], [108, 24], [142, 70], [58, 100]], p.grey, true);
    p.path([[36, 52], [104, 34], [128, 66], [62, 90]], p.fill(0, 0.3), true);
  },
  wolfram: (p) => {
    p.box(18, 52, 124, 18, 8, p.fill(4, 0.3));
    p.path([[34, 52], [34, 70]]);
  },
  molybdaen: (p) => p.path([[34, 40], [112, 30], [128, 82], [48, 94]], p.fill(0, 0.3), true),
  rfa: (p) => {
    p.path([[30, 36], [112, 36], [132, 52], [112, 68], [78, 68], [66, 108], [40, 108], [50, 68], [30, 68]], p.grey, true);
    p.box(36, 42, 30, 18, 2, p.fill(2, 0.4));
    p.path([[132, 52], [152, 52]]);
  },
};
