/** Fotokacheln mit gezeichneter Ersatzgrafik (nach dem Vorbild der Röntgen-Simulation): Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  // übernommen aus anderen Simulationen
  sonne: 'sonne.webp',
  erde: 'erde.webp',
  berg: 'berg.webp',
  flugzeug: 'flugzeug.webp',
  banane: 'banane.webp',
  wasser: 'wasser.webp',
  bleiblock: 'bleiblock.webp',
  zaehlrohr: 'zaehlrohr.webp',
  zaehlgeraet: 'zaehlgeraet.webp',
  apfel: 'apfel.webp',
  gluehlampe: 'gluehlampe.webp',
  oszilloskop: 'oszilloskop.webp',
  laser: 'laser.webp',
  pellets: 'uran-pellets.webp',
  reaktor: 'reaktordruckbehaelter.webp',
  goldfolie: 'goldfolie.webp',
  stadion: 'stadion.webp',
  uranerz: 'uranerz.webp',
  fadenstrahl: 'fadenstrahlrohr.webp',
  spule: 'kupferspule.webp',
  atmosphaere: 'atmosphaere.webp',
  waage: 'balkenwaage.webp',
  magnet: 'stabmagnet.webp',
  lupe: 'lupe.webp',
  sterne: 'sternenhimmel.webp',
  // eigene Fotos (Runde 148)
  tunnel: 'beschleunigertunnel.webp',
  detektor: 'teilchendetektor.webp',
  blasenkammer: 'blasenkammer.webp',
  nebelkammer: 'nebelkammer.webp',
  photomultiplier: 'photomultiplier.webp',
  neutrinotank: 'neutrinotank.webp',
  silizium: 'siliziumdetektor.webp',
  kristall: 'kalorimeterkristall.webp',
  pet: 'pet-scanner.webp',
  dipol: 'dipolmagnet.webp',
  draht: 'driftkammer.webp',
  therapie: 'protonentherapie.webp',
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


const cube = (p: Pen, color: string): void => {
  p.path([[42, 42], [92, 42], [92, 100], [42, 100]], color, true);
  p.path([[42, 42], [64, 24], [116, 24], [92, 42]], color, true);
  p.path([[92, 42], [116, 24], [116, 80], [92, 100]], p.grey, true);
};
const rings = (p: Pen, radii: readonly number[], color: string): void => {
  for (const r of radii) p.disc(80, 60, r, r === radii[0] ? color : undefined);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  sonne: (p) => {
    p.disc(80, 60, 36, p.fill(3, 0.6));
    for (let k = 0; k < 8; k++) p.path([[80 + 42 * Math.cos((k * Math.PI) / 4), 60 + 42 * Math.sin((k * Math.PI) / 4)], [80 + 54 * Math.cos((k * Math.PI) / 4), 60 + 54 * Math.sin((k * Math.PI) / 4)]]);
  },
  erde: (p) => {
    p.disc(80, 60, 46, p.fill(0, 0.35));
    p.path([[52, 40], [74, 34], [82, 52], [66, 66], [54, 56]], p.fill(2, 0.5), true);
    p.path([[92, 62], [110, 58], [114, 76], [96, 92]], p.fill(2, 0.5), true);
  },
  berg: (p) => {
    p.path([[14, 100], [66, 30], [86, 56], [104, 40], [148, 100]], p.grey, true);
    p.path([[54, 46], [66, 30], [78, 46], [66, 54]], p.fill(5, 0.2), true);
  },
  flugzeug: (p) => {
    p.path([[14, 64], [30, 54], [128, 54], [148, 62], [128, 70], [30, 70]], p.fill(5, 0.2), true);
    p.path([[30, 54], [22, 30], [46, 54]], p.fill(0, 0.4), true);
    p.path([[72, 70], [56, 96], [96, 70]], p.grey, true);
  },
  banane: (p) => p.path([[30, 40], [40, 72], [76, 96], [120, 88], [138, 68], [110, 76], [74, 72], [52, 52], [44, 34]], p.fill(3, 0.7), true),
  wasser: (p) => {
    p.path([[52, 20], [60, 108], [100, 108], [108, 20]], p.grey, true);
    p.path([[55, 50], [61, 104], [99, 104], [105, 50]], p.fill(0, 0.35), true);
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
  apfel: (p) => {
    p.disc(68, 68, 32, p.fill(1, 0.55));
    p.disc(92, 68, 32, p.fill(1, 0.55));
    p.path([[80, 40], [84, 18]]);
    p.path([[84, 24], [110, 16], [100, 34]], p.fill(2, 0.5), true);
  },
  gluehlampe: (p) => {
    p.disc(80, 46, 34, p.fill(3, 0.3));
    p.box(66, 80, 28, 26, 3, p.grey);
    p.path([[70, 76], [72, 46], [76, 54], [80, 44], [84, 54], [88, 46], [90, 76]]);
  },
  oszilloskop: (p) => {
    p.box(12, 26, 136, 76, 7, p.grey);
    p.box(22, 36, 80, 56, 3, p.fill(2, 0.25));
    p.path([[26, 64], [40, 44], [56, 84], [72, 44], [88, 84], [98, 64]]);
    for (const [x, y] of [[118, 46], [134, 46], [118, 66], [134, 66], [126, 86]] as const) p.disc(x, y, 6, p.fill(4, 0.3));
  },
  laser: (p) => {
    p.box(14, 46, 90, 26, 6, p.grey);
    p.path([[104, 59], [152, 59]]);
    p.box(44, 72, 12, 24, 2, p.grey);
    p.box(28, 94, 46, 8, 2, p.grey);
  },
  pellets: (p) => {
    for (const [x, y] of [[36, 46], [76, 38], [106, 56], [56, 68]] as const) p.box(x, y, 30, 34, 8, p.fill(4, 0.6));
  },
  reaktor: (p) => {
    p.box(50, 24, 60, 82, 24, p.grey);
    p.box(42, 40, 76, 8, 2, p.fill(0, 0.4));
    p.path([[80, 24], [80, 10]]);
    p.path([[50, 64], [34, 64]]);
    p.path([[110, 64], [126, 64]]);
  },
  goldfolie: (p) => p.path([[24, 40], [66, 22], [106, 30], [138, 52], [124, 92], [72, 102], [34, 82]], p.fill(3, 0.65), true),
  stadion: (p) => {
    p.box(14, 18, 132, 88, 36, p.grey);
    p.box(40, 40, 80, 44, 4, p.fill(2, 0.45));
    p.path([[80, 40], [80, 84]]);
    p.disc(80, 62, 9);
  },
  uranerz: (p) => p.path([[30, 72], [52, 34], [100, 26], [132, 56], [122, 96], [66, 104]], p.fill(4, 0.7), true),
  fadenstrahl: (p) => {
    p.disc(80, 52, 40, p.fill(0, 0.12));
    p.disc(80, 52, 26);
    p.box(68, 92, 24, 20, 3, p.grey);
  },
  spule: (p) => {
    p.box(28, 40, 104, 40, 8, p.fill(1, 0.4));
    for (let x = 36; x < 130; x += 10) p.path([[x, 40], [x, 80]]);
    p.path([[28, 60], [8, 60]]);
    p.path([[132, 60], [152, 60]]);
  },
  atmosphaere: (p) => {
    p.box(30, 8, 100, 108, 4, p.fill(0, 0.3));
    p.path([[30, 96], [130, 96]]);
    p.path([[48, 26], [74, 24], [90, 30]]);
  },
  waage: (p) => {
    p.path([[80, 18], [80, 100]]);
    p.path([[28, 34], [132, 34]]);
    p.path([[28, 34], [14, 70], [42, 70]], p.fill(3, 0.35), true);
    p.path([[132, 34], [118, 70], [146, 70]], p.fill(3, 0.35), true);
    p.box(58, 100, 44, 8, 3, p.grey);
  },
  magnet: (p) => {
    p.box(16, 48, 64, 26, 3, p.fill(2, 0.7));
    p.box(80, 48, 64, 26, 3, p.fill(1, 0.7));
  },
  lupe: (p) => {
    p.disc(68, 50, 32, p.fill(0, 0.18));
    p.path([[91, 73], [124, 106]]);
  },
  sterne: (p) => {
    p.box(10, 18, 140, 86, 6, p.fill(0, 0.5));
    for (const [x, y, r] of [[30, 36, 2], [58, 66, 1.5], [80, 46, 3], [102, 80, 2], [128, 34, 1.5], [44, 90, 1.5], [116, 60, 2]] as const) p.disc(x, y, r, p.fill(3, 0.9));
  },
  tunnel: (p) => {
    p.disc(80, 60, 52, p.grey);
    p.disc(80, 60, 38);
    p.box(36, 68, 88, 20, 8, p.fill(0, 0.45));
  },
  detektor: (p) => {
    rings(p, [52, 40, 28, 14], p.grey);
    for (let k = 0; k < 8; k++) p.path([[80 + 14 * Math.cos((k * Math.PI) / 4), 60 + 14 * Math.sin((k * Math.PI) / 4)], [80 + 52 * Math.cos((k * Math.PI) / 4), 60 + 52 * Math.sin((k * Math.PI) / 4)]]);
  },
  blasenkammer: (p) => {
    p.box(24, 14, 112, 92, 46, p.fill(0, 0.14));
    p.path([[34, 60], [70, 60]]);
    p.path([[70, 60], [86, 46], [100, 44], [106, 54], [98, 62], [90, 56]]);
    p.path([[70, 60], [88, 76], [104, 78], [110, 68], [100, 62], [94, 68]]);
  },
  nebelkammer: (p) => {
    p.box(16, 40, 128, 62, 6, p.fill(4, 0.2));
    p.box(16, 30, 128, 12, 3, p.grey);
    p.path([[34, 94], [66, 52]]);
    p.path([[84, 90], [128, 70]]);
    p.path([[60, 82], [70, 66]]);
  },
  photomultiplier: (p) => {
    p.disc(80, 40, 28, p.fill(3, 0.45));
    p.box(62, 56, 36, 48, 8, p.grey);
    for (const x of [68, 78, 88]) p.path([[x, 104], [x, 114]]);
  },
  neutrinotank: (p) => {
    p.box(28, 18, 104, 90, 12, p.fill(0, 0.22));
    for (let x = 42; x < 130; x += 22) for (let y = 34; y < 100; y += 22) p.disc(x, y, 7, p.fill(3, 0.6));
  },
  silizium: (p) => {
    p.box(30, 30, 100, 64, 4, p.fill(4, 0.3));
    for (let x = 40; x < 126; x += 9) p.path([[x, 36], [x, 88]]);
    p.box(30, 94, 100, 10, 2, p.fill(3, 0.5));
  },
  kristall: (p) => {
    p.path([[44, 34], [76, 22], [118, 92], [86, 104]], p.fill(5, 0.2), true);
    p.path([[44, 34], [86, 104], [78, 108], [36, 38]], p.grey, true);
  },
  pet: (p) => {
    p.disc(58, 50, 40, p.grey);
    p.disc(58, 50, 20, p.fill(0, 0.2));
    p.box(58, 66, 88, 10, 5, p.fill(5, 0.3));
    p.box(96, 76, 40, 34, 4, p.grey);
  },
  dipol: (p) => {
    p.box(10, 36, 140, 50, 20, p.fill(0, 0.45));
    p.disc(132, 61, 12, p.grey);
    p.box(30, 86, 14, 20, 2, p.grey);
    p.box(106, 86, 14, 20, 2, p.grey);
  },
  draht: (p) => {
    p.disc(80, 60, 50);
    p.disc(80, 60, 12, p.grey);
    for (let k = 0; k < 16; k++) p.path([[80 + 12 * Math.cos((k * Math.PI) / 8), 60 + 12 * Math.sin((k * Math.PI) / 8)], [80 + 50 * Math.cos((k * Math.PI) / 8 + 0.25), 60 + 50 * Math.sin((k * Math.PI) / 8 + 0.25)]]);
  },
  therapie: (p) => {
    p.disc(70, 56, 46, p.grey);
    p.disc(70, 56, 24, p.fill(0, 0.18));
    p.box(62, 12, 26, 22, 4, p.fill(3, 0.5));
    p.box(62, 70, 86, 10, 5, p.fill(5, 0.3));
  },
};
