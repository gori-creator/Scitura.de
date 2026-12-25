/** Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die Zeichnung an seiner Stelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, wrap, type View } from './common';

export const IMAGES = {
  pellets: 'uran-pellets.webp',
  uranerz: 'uranerz.webp',
  reactor: 'reaktordruckbehaelter.webp',
  steamGen: 'dampferzeuger.webp',
  turbine: 'dampfturbine.webp',
  generator: 'generator.webp',
  cask: 'castor.webp',
  wagon: 'kohlewaggon.webp',
  kuehlturm: 'kuehlturm.webp',
  kohlekraftwerk: 'kohlekraftwerk.webp',
  pumpe: 'pumpe.webp',
  mast: 'hochspannungsmast.webp',
  sonne: 'sonne.webp',
  wasser: 'wasser.webp',
  graphit: 'graphit.webp',
  blei: 'bleiblock.webp',
  zaehlrohr: 'zaehlrohr.webp',
  salz: 'steinsalz.webp',
  haus: 'haus.webp',
  stoppuhr: 'stoppuhr.webp',
  stosskugel: 'stosskugel.webp',
  // Runde 169
  brennelement: 'brennelement.webp',
  brennstab: 'brennstab.webp',
  steuerstaebe: 'steuerstaebe.webp',
  huelle: 'reaktorgebaeude.webp',
  becken: 'abklingbecken.webp',
  stollen: 'endlagerstollen.webp',
  tokamak: 'tokamak.webp',
  stellarator: 'stellarator.webp',
  leitwarte: 'leitwarte.webp',
  kondensator: 'kondensator-rohre.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Bildunterschriften (Deutsch, Englisch). */
export const CAPTIONS: Record<ImageKey, readonly [string, string]> = {
  pellets: ['Brennstoff-Tabletten', 'fuel pellets'],
  uranerz: ['Uranerz', 'uranium ore'],
  reactor: ['Reaktordruckbehälter', 'reactor pressure vessel'],
  steamGen: ['Dampferzeuger', 'steam generator'],
  turbine: ['Dampfturbine', 'steam turbine'],
  generator: ['Generator', 'generator'],
  cask: ['Transportbehälter', 'transport cask'],
  wagon: ['Kohlewagen', 'coal wagon'],
  kuehlturm: ['Kühlturm', 'cooling tower'],
  kohlekraftwerk: ['Kohlekraftwerk', 'coal power station'],
  pumpe: ['Pumpe', 'pump'],
  mast: ['Stromleitung', 'power line'],
  sonne: ['Sonne', 'Sun'],
  wasser: ['Wasser', 'water'],
  graphit: ['Graphit', 'graphite'],
  blei: ['Blei', 'lead'],
  zaehlrohr: ['Zählrohr', 'Geiger counter'],
  salz: ['Steinsalz', 'rock salt'],
  haus: ['Haushalt', 'household'],
  stoppuhr: ['Zeit', 'time'],
  stosskugel: ['Stoß zweier Kugeln', 'colliding balls'],
  brennelement: ['Brennelement', 'fuel assembly'],
  brennstab: ['Brennstab', 'fuel rod'],
  steuerstaebe: ['Steuerstäbe', 'control rods'],
  huelle: ['Reaktorgebäude', 'containment building'],
  becken: ['Abklingbecken', 'spent fuel pool'],
  stollen: ['Endlager-Stollen', 'repository tunnel'],
  tokamak: ['Tokamak (Fusionsanlage)', 'tokamak (fusion device)'],
  stellarator: ['Stellarator-Spule', 'stellarator coil'],
  leitwarte: ['Leitwarte', 'control room'],
  kondensator: ['Kondensator-Rohre', 'condenser tubes'],
};

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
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

const captionHeight = (v: View, caption: string, w: number): number => Math.min(3, wrap(v, caption, w - 4, 12).length) * 15 + 5;

/** Fotos nebeneinander zwischen `y` und `bottom`; bei zu wenig Platz entfällt die Reihe. */
export function photos(v: View, x: number, y: number, w: number, bottom: number, list: readonly ImageKey[], maxH = 180): number {
  const avail = bottom - y;
  if (avail < 62 || w < 90 || !list.length) return 0;
  let n = Math.min(list.length, Math.max(1, Math.floor((w + 8) / 112)));
  // Kacheln so breit, dass auch lange Wörter der Unterschrift hineinpassen
  const longest = (k: ImageKey) => Math.max(...CAPTIONS[k][v.lang === 'de' ? 0 : 1].split(' ').map((word) => measure(v, word, 12)));
  while (n > 1 && (w - (n - 1) * 8) / n < Math.max(...list.slice(0, n).map(longest)) + 6) n--;
  const tw = Math.min(260, (w - (n - 1) * 8) / n);
  const items = list.slice(0, n);
  const caps = items.map((k) => CAPTIONS[k][v.lang === 'de' ? 0 : 1]);
  const capH = Math.max(...caps.map((c) => captionHeight(v, c, tw)));
  const withCaption = avail - capH >= 56;
  const h = Math.min(maxH + (withCaption ? capH : 0), avail);
  const start = x + (w - n * tw - (n - 1) * 8) / 2;
  items.forEach((k, i) => drawTile(v, { x: start + i * (tw + 8), y, w: tw, h }, k, withCaption ? caps[i]! : ''));
  return h;
}

/** Fotoreihen, so viele wie Platz ist, senkrecht mittig im freien Bereich. */
export function photoGrid(v: View, x: number, y: number, w: number, bottom: number, list: readonly ImageKey[], maxH = 180): number {
  const per = Math.max(1, Math.min(4, Math.floor((w + 8) / 112)));
  const avail = bottom - y;
  const rows = Math.max(1, Math.min(Math.ceil(list.length / per), Math.floor((avail + 8) / 128)));
  const rowH = Math.min(maxH + 35, (avail - (rows - 1) * 8) / rows);
  const top0 = y + Math.max(0, (avail - rows * rowH - (rows - 1) * 8) / 2);
  let used = 0;
  for (let k = 0; k < rows; k++) {
    const part = list.slice(k * per, (k + 1) * per);
    if (!part.length) break;
    const top = top0 + used;
    const h = photos(v, x, top, w, Math.min(bottom, top + rowH), part, maxH);
    if (!h) break;
    used += h + 8;
  }
  return used;
}

/* ---------------- Ersatzgrafiken auf 160 × 120 ---------------- */

interface Pen {
  g: CanvasRenderingContext2D;
  /** Füllfarbe aus der Reihe `i` mit Deckkraft `a`. */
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

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  pellets: (p) => {
    for (const [x, y] of [[34, 62], [68, 48], [102, 66]] as const) {
      p.box(x, y, 26, 36, 9, p.fill(4, 0.55));
      p.box(x, y - 5, 26, 10, 5, p.grey);
    }
  },
  uranerz: (p) => {
    p.path([[26, 92], [44, 40], [86, 26], [134, 52], [126, 98], [70, 106]], p.grey, true);
    for (const [x, y] of [[58, 54], [90, 44], [104, 76], [66, 82]] as const) p.disc(x, y, 7, p.fill(3, 0.6));
  },
  reactor: (p) => {
    p.box(50, 14, 60, 96, 28, p.grey);
    p.box(42, 34, 76, 10, 3, p.fill(0, 0.4));
    p.box(30, 56, 20, 12, 2);
    p.box(110, 56, 20, 12, 2);
  },
  steamGen: (p) => {
    p.box(58, 8, 44, 48, 20, p.grey);
    p.box(64, 52, 32, 62, 8, p.fill(0, 0.3));
    for (const x of [72, 80, 88]) p.path([[x, 104], [x, 64]]);
  },
  turbine: (p) => {
    p.box(16, 56, 128, 10, 4, p.grey);
    for (let i = 0; i < 8; i++) p.box(30 + i * 13, 44 - i * 4, 7, 34 + i * 8, 3, p.fill(0, 0.4));
  },
  generator: (p) => {
    p.box(34, 34, 92, 56, 12, p.fill(2, 0.4));
    p.box(14, 56, 20, 12, 3);
    p.box(126, 56, 18, 12, 3);
    for (let i = 0; i < 5; i++) p.path([[48 + i * 16, 36], [48 + i * 16, 88]]);
    p.box(28, 90, 104, 10, 2);
  },
  cask: (p) => {
    p.box(22, 38, 116, 46, 18, p.fill(4, 0.35));
    for (let i = 0; i < 8; i++) p.path([[40 + i * 11, 38], [40 + i * 11, 84]]);
    p.box(14, 84, 132, 8, 2);
    for (const x of [34, 56, 104, 126]) p.disc(x, 100, 8, p.fill(0, 0.5));
  },
  wagon: (p) => {
    p.path([[20, 44], [140, 44], [128, 84], [32, 84]], p.fill(1, 0.35), true);
    p.path([[30, 44], [52, 28], [74, 38], [100, 26], [130, 44]], p.fill(4, 0.7), true);
    for (const x of [48, 112]) p.disc(x, 96, 11, p.grey);
  },
  kuehlturm: (p) => {
    p.path([[38, 112], [58, 62], [52, 24], [108, 24], [102, 62], [122, 112]], p.grey, true);
    p.path([[58, 20], [66, 6], [82, 14], [96, 4], [106, 18]], p.fill(0, 0.15), true);
  },
  kohlekraftwerk: (p) => {
    p.box(20, 60, 84, 50, 2, p.grey);
    p.box(114, 20, 16, 90, 2, p.fill(1, 0.4));
    for (let i = 0; i < 3; i++) p.box(28 + i * 24, 74, 14, 18, 2, p.fill(3, 0.45));
    p.disc(124, 10, 8, p.grey);
  },
  pumpe: (p) => {
    p.disc(70, 64, 34, p.fill(0, 0.4));
    p.box(96, 46, 46, 34, 6, p.grey);
    p.box(58, 8, 24, 24, 3);
    p.box(36, 100, 100, 10, 2);
  },
  mast: (p) => {
    p.path([[56, 112], [74, 12], [86, 12], [104, 112]]);
    p.path([[62, 80], [98, 80]]);
    p.path([[68, 46], [92, 46]]);
    p.path([[36, 30], [124, 30]]);
    p.path([[62, 80], [92, 46]]);
    p.path([[98, 80], [68, 46]]);
  },
  sonne: (p) => {
    p.disc(80, 60, 36, p.fill(3, 0.7));
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      p.path([[80 + Math.cos(a) * 42, 60 + Math.sin(a) * 42], [80 + Math.cos(a) * 55, 60 + Math.sin(a) * 55]]);
    }
  },
  wasser: (p) => {
    p.path([[46, 16], [114, 16], [104, 108], [56, 108]], p.grey, true);
    p.path([[50, 44], [110, 44], [104, 108], [56, 108]], p.fill(0, 0.35), true);
  },
  graphit: (p) => {
    p.path([[34, 50], [66, 30], [128, 40], [130, 84], [96, 104], [36, 92]], p.fill(4, 0.6), true);
    p.path([[34, 50], [96, 62], [128, 40]]);
    p.path([[96, 62], [96, 104]]);
  },
  blei: (p) => {
    p.box(30, 48, 100, 50, 3, p.fill(4, 0.45));
    p.path([[30, 48], [50, 30], [150, 30], [130, 48]], p.grey, true);
  },
  zaehlrohr: (p) => {
    p.box(20, 44, 96, 30, 14, p.grey);
    p.box(116, 52, 14, 14, 2, p.fill(0, 0.5));
    p.path([[130, 59], [146, 59], [146, 104]]);
    p.box(24, 48, 8, 22, 2, p.fill(3, 0.5));
  },
  salz: (p) => {
    p.path([[40, 88], [48, 36], [92, 22], [126, 44], [118, 94], [74, 104]], p.fill(1, 0.18), true);
    p.path([[48, 36], [78, 54], [126, 44]]);
    p.path([[78, 54], [74, 104]]);
  },
  haus: (p) => {
    p.box(40, 54, 80, 56, 2, p.grey);
    p.path([[30, 56], [80, 16], [130, 56]], p.fill(1, 0.5), true);
    p.box(70, 78, 20, 32, 2, p.fill(0, 0.4));
  },
  stoppuhr: (p) => {
    p.disc(80, 66, 42, p.grey);
    p.box(72, 8, 16, 14, 2, p.fill(1, 0.6));
    p.path([[80, 66], [102, 46]]);
  },
  stosskugel: (p) => {
    p.disc(52, 66, 28, p.fill(4, 0.45));
    p.disc(108, 66, 28, p.fill(0, 0.45));
    p.path([[8, 66], [22, 66]]);
    p.path([[138, 66], [152, 66]]);
  },
  brennelement: (p) => {
    for (let i = 0; i < 7; i++) p.box(44 + i * 11, 16, 6, 88, 2, p.fill(4, 0.45));
    for (const y of [12, 54, 100]) p.box(40, y, 80, 8, 2, p.grey);
  },
  brennstab: (p) => {
    p.box(12, 52, 136, 18, 8, p.grey);
    for (let i = 0; i < 6; i++) p.box(38 + i * 16, 55, 13, 12, 2, p.fill(4, 0.7));
  },
  steuerstaebe: (p) => {
    p.box(30, 14, 100, 14, 4, p.grey);
    for (let i = 0; i < 5; i++) p.box(38 + i * 20, 28, 8, 82, 3, p.fill(1, 0.45));
  },
  huelle: (p) => {
    p.box(38, 58, 84, 52, 2, p.grey);
    p.path([[38, 58], [46, 34], [64, 20], [80, 16], [96, 20], [114, 34], [122, 58]], p.grey, true);
    p.box(70, 86, 20, 24, 2, p.fill(0, 0.4));
  },
  becken: (p) => {
    p.box(18, 30, 124, 80, 4, p.fill(0, 0.3));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) p.box(32 + i * 26, 56 + j * 24, 18, 18, 2, p.fill(4, 0.45));
    p.path([[24, 40], [48, 46], [72, 40], [96, 46], [120, 40], [136, 44]]);
  },
  stollen: (p) => {
    p.path([[16, 110], [16, 58], [40, 26], [80, 14], [120, 26], [144, 58], [144, 110]], p.grey, true);
    p.path([[46, 110], [46, 66], [80, 48], [114, 66], [114, 110]], p.fill(4, 0.4), true);
    p.box(62, 86, 36, 18, 8, p.fill(0, 0.5));
  },
  tokamak: (p) => {
    p.g.beginPath();
    p.g.ellipse(80, 62, 58, 32, 0, 0, Math.PI * 2);
    p.g.fillStyle = p.fill(1, 0.3);
    p.g.fill();
    p.g.stroke();
    p.g.beginPath();
    p.g.ellipse(80, 58, 24, 11, 0, 0, Math.PI * 2);
    p.g.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      p.disc(80 + Math.cos(a) * 48, 62 + Math.sin(a) * 26, 7, p.fill(0, 0.5));
    }
  },
  stellarator: (p) => {
    p.path([[22, 62], [42, 30], [76, 44], [112, 22], [140, 52], [118, 90], [82, 76], [48, 100]], p.fill(1, 0.25), true);
    for (const x of [40, 66, 94, 120]) p.box(x, 24, 8, 76, 4, p.fill(0, 0.3));
  },
  leitwarte: (p) => {
    p.box(14, 18, 132, 52, 4, p.grey);
    for (let i = 0; i < 4; i++) p.box(24 + i * 30, 28, 22, 30, 2, p.fill(i % 3, 0.35));
    p.path([[10, 108], [24, 80], [136, 80], [150, 108]], p.fill(4, 0.35), true);
  },
  kondensator: (p) => {
    p.box(20, 30, 120, 66, 12, p.grey);
    for (const y of [44, 58, 72, 86]) p.path([[28, y], [132, y]]);
    p.box(64, 10, 32, 20, 3, p.fill(0, 0.4));
  },
};
