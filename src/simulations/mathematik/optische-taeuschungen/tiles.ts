/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, panel, text, wrap, type Txt, type View } from './common';

export const IMAGES = {
  lineal: 'lineal.webp',
  geodreieck: 'geodreieck.webp',
  bleistift: 'bleistift.webp',
  karopapier: 'karopapier.webp',
  zirkel: 'zirkel-teile.webp',
  schere: 'schere.webp',
  wuerfel: 'spielwuerfel.webp',
  holz: 'wuerfel-holz.webp',
  treppe: 'treppe.webp',
  fliesen: 'fliesen.webp',
  mauer: 'mauer.webp',
  bahnsteig: 'bahnsteig.webp',
  papier: 'papier.webp',
  tangram: 'tangram.webp',
  vase: 'porzellanvase.webp',
  schienen: 'eisenbahnschienen.webp',
  fassade: 'fliesen-versetzt.webp',
  tische: 'zwei-tische.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  lineal: L('Lineal', 'Ruler'),
  geodreieck: L('Geodreieck', 'Set square'),
  bleistift: L('Bleistift', 'Pencil'),
  karopapier: L('Karopapier', 'Squared paper'),
  zirkel: L('Zirkel', 'Compasses'),
  schere: L('Schere', 'Scissors'),
  wuerfel: L('Spielwürfel', 'Die'),
  holz: L('Holzwürfel', 'Wooden cube'),
  treppe: L('Treppe', 'Staircase'),
  fliesen: L('Fliesen', 'Tiles'),
  mauer: L('Ziegelmauer', 'Brick wall'),
  bahnsteig: L('Bahnsteig', 'Platform'),
  papier: L('Papier', 'Paper'),
  tangram: L('Tangram aus Holz', 'Wooden tangram'),
  vase: L('Vase', 'Vase'),
  schienen: L('Gleise in der Ferne', 'Tracks in the distance'),
  fassade: L('Versetzte Fliesenreihen', 'Staggered tile rows'),
  tische: L('Zwei Tische', 'Two tables'),
};

export function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img) {
    const iw = img.naturalWidth || img.width || 4;
    const ih = img.naturalHeight || img.height || 3;
    // Sehr schmale Streifen (Bleistift, Lineal) dürfen die Breite voll nutzen
    // Sehr schmale Streifen (Bleistift, Lineal) liegen in hohen Feldern schräg, sonst wirken sie winzig
    const turn = iw / ih > 4 && r.h > r.w * 0.6 ? -Math.atan2(r.h, r.w) : 0;
    const co = Math.abs(Math.cos(turn));
    const si = Math.abs(Math.sin(turn));
    const s = Math.min(r.w / (iw * co + ih * si), r.h / (iw * si + ih * co));
    v.g.save();
    v.g.translate(r.x + r.w / 2, r.y + r.h / 2);
    v.g.rotate(turn);
    v.g.drawImage(img, (-iw * s) / 2, (-ih * s) / 2, iw * s, ih * s);
    v.g.restore();
    return;
  }
  withPen(v, r, DRAWINGS[key]);
}

export function drawTile(v: View, r: Rect, key: ImageKey, caption?: string): void {
  if (r.h < 48 || r.w < 60) return;
  const cap = caption ?? CAPTIONS[key][v.lang];
  const lines = wrap(v, cap, r.w - 8, 12).slice(0, 2);
  const capH = lines.length * 15 + 4;
  const pic: Rect = { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: Math.max(20, r.h - capH - 8) };
  panel(v, r, 0.035);
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, 10);
  v.g.strokeStyle = withAlpha(v.th.text, 0.18);
  v.g.lineWidth = 1;
  v.g.stroke();
  v.g.restore();
  drawPicture(v, pic, key);
  lines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, r.y + r.h - capH + 12 + i * 15, { size: 12, color: v.th.muted, align: 'center' }));
}

/** Die beiden Kacheln einer Ansicht. */
export function drawTiles(v: View, slots: readonly [Rect, Rect], keys: readonly [ImageKey, ImageKey]): void {
  slots.forEach((s, i) => drawTile(v, s, keys[i]!));
}

/* ---------------- Zeichenwerkzeug ---------------- */
type Pts = readonly (readonly [number, number])[];
interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string, rot?: number) => void;
  path: (pts: Pts, f?: string, close?: boolean) => void;
  line: (...pts: [number, number][]) => void;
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
  g.lineWidth = 2.2;
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const path = (pts: Pts, c?: string, close = false) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
    paint(c);
  };
  f({
    box: (x, y, w, h, rad = 3, c) => {
      roundRect(g, x, y, w, h, rad);
      paint(c);
    },
    disc: (x, y, rad, c) => {
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      paint(c);
    },
    oval: (x, y, rx, ry, c, rot = 0) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      paint(c);
    },
    path,
    line: (...pts) => path(pts),
    fill: (i, a = 0.45) => withAlpha(th.series[i]!, a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const n = (k: number, f: (i: number) => void): void => {
  for (let i = 0; i < k; i++) f(i);
};

const polar = (x: number, y: number, r: number, a: number): [number, number] => [x + r * Math.cos(a), y + r * Math.sin(a)];

/** Kopf aus Kernen im Winkelschritt des goldenen Winkels (Sonnenblume, Gänseblümchen). */
const seeds = (p: Pen, x: number, y: number, count: number, spread: number, col: string): void => {
  n(count, (i) => {
    const [px, py] = polar(x, y, spread * Math.sqrt(i + 1), ((i + 1) * 137.5 * Math.PI) / 180);
    p.disc(px, py, 2.2, col);
  });
};

/** Logarithmische Spirale (Muschel, Schnecke, Nautilus). */
const spiral = (p: Pen, x: number, y: number, r0: number, grow: number, turns: number): [number, number][] => {
  const pts: [number, number][] = [];
  const steps = Math.round(turns * 24);
  for (let i = 0; i <= steps; i++) {
    const t = i / 24;
    pts.push(polar(x, y, r0 * grow ** t, t * Math.PI * 2));
  }
  p.path(pts);
  return pts;
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  lineal: (p) => {
    p.box(6, 48, 148, 26, 3, p.fill(3, 0.55));
    n(29, (i) => p.line([14 + i * 4.6, 48], [14 + i * 4.6, i % 5 ? 54 : 60]));
  },
  geodreieck: (p) => {
    p.path([[10, 98], [80, 28], [150, 98]], p.fill(0, 0.28), true);
    n(9, (i) => p.line([30 + i * 12.5, 98], [30 + i * 12.5, 92]));
    p.disc(80, 48, 5);
  },
  bleistift: (p) => {
    p.box(12, 52, 108, 16, 0, p.fill(3, 0.8));
    p.path([[120, 52], [146, 60], [120, 68]], p.fill(3, 0.3), true);
    p.path([[138, 57], [146, 60], [138, 63]], p.grey, true);
  },
  karopapier: (p) => {
    p.box(30, 10, 100, 100, 2, p.fill(0, 0.06));
    n(9, (i) => {
      p.line([40 + i * 10, 10], [40 + i * 10, 110]);
      p.line([30, 20 + i * 10], [130, 20 + i * 10]);
    });
  },
  zirkel: (p) => {
    p.path([[76, 18], [46, 108], [52, 108], [82, 24]], p.grey, true);
    p.path([[84, 18], [114, 108], [108, 108], [78, 24]], p.grey, true);
    p.disc(80, 20, 8, p.fill(4, 0.6));
  },
  schere: (p) => {
    p.path([[40, 30], [118, 88], [112, 94], [36, 40]], p.grey, true);
    p.path([[120, 30], [42, 88], [48, 94], [124, 40]], p.grey, true);
    p.disc(34, 100, 13);
    p.disc(126, 100, 13);
    p.disc(80, 62, 3.5, p.fill(0, 0.8));
  },
  wuerfel: (p) => {
    p.box(44, 24, 72, 72, 12, p.fill(0, 0.08));
    [[62, 42], [80, 60], [98, 78]].forEach(([x, y]) => p.disc(x!, y!, 6, p.fill(4, 0.9)));
  },
  holz: (p) => {
    p.path([[80, 14], [130, 40], [80, 66], [30, 40]], p.fill(3, 0.3), true);
    p.path([[30, 40], [80, 66], [80, 112], [30, 86]], p.fill(3, 0.55), true);
    p.path([[80, 66], [130, 40], [130, 86], [80, 112]], p.fill(3, 0.75), true);
  },
  treppe: (p) => {
    p.path([[16, 108], [16, 90], [42, 90], [42, 72], [68, 72], [68, 54], [94, 54], [94, 36], [120, 36], [120, 18], [146, 18], [146, 108]], p.grey, true);
  },
  fliesen: (p) => {
    n(4, (row) => n(6, (i) => p.box(14 + i * 22, 16 + row * 22, 20, 20, 2, (i + row) % 2 ? p.fill(0, 0.45) : p.fill(0, 0.08))));
  },
  mauer: (p) => {
    n(6, (row) => n(row % 2 ? 6 : 5, (i) => p.box(8 + i * 28 - (row % 2 ? 14 : 0), 18 + row * 14, 26, 12, 1, p.fill(1, 0.45))));
  },
  bahnsteig: (p) => {
    p.path([[20, 40], [140, 40], [150, 22], [10, 22]], p.fill(0, 0.2), true);
    n(4, (i) => p.line([28 + i * 34, 40], [28 + i * 34, 84]));
    p.box(10, 84, 140, 14, 0, p.grey);
    p.line([10, 108], [150, 108]);
    p.line([10, 114], [150, 114]);
  },
  papier: (p) => {
    n(3, (i) => p.path([[30 + i * 3, 56 - i * 6], [100 + i * 3, 30 - i * 6], [132 + i * 3, 68 - i * 6], [62 + i * 3, 96 - i * 6]], p.fill(0, 0.05 + i * 0.04), true));
  },
  tangram: (p) => {
    const q = (x: number, y: number): [number, number] => [40 + x * 20, 100 - y * 20];
    const piece = (pts: [number, number][], i: number) => p.path(pts.map(([x, y]) => q(x, y)), p.fill(i, 0.65), true);
    p.box(34, 14, 92, 92, 3, p.fill(3, 0.2));
    piece([[0, 0], [2, 2], [0, 4]], 0);
    piece([[0, 4], [4, 4], [2, 2]], 1);
    piece([[2, 0], [4, 0], [4, 2]], 2);
    piece([[4, 2], [4, 4], [3, 3]], 3);
    piece([[3, 3], [2, 2], [3, 1], [4, 2]], 4);
    piece([[1, 1], [3, 1], [2, 2]], 5);
    piece([[0, 0], [2, 0], [3, 1], [1, 1]], 3);
  },
  vase: (p) => {
    p.path([[62, 16], [98, 16], [90, 30], [90, 40], [108, 66], [98, 98], [100, 108], [60, 108], [62, 98], [52, 66], [70, 40], [70, 30]], p.fill(0, 0.35), true);
  },
  schienen: (p) => {
    p.path([[0, 40], [160, 40]]);
    p.line([70, 40], [20, 116]);
    p.line([90, 40], [140, 116]);
    n(7, (i) => {
      const t = (i + 1) / 7;
      const y = 40 + 76 * t * t;
      const half = 10 + 62 * t * t;
      p.line([80 - half, y], [80 + half, y]);
    });
  },
  fassade: (p) => {
    n(5, (row) => n(8, (i) => p.box(10 + i * 20 + (row % 2) * 10 - 6, 18 + row * 18, 18, 14, 1, i % 2 ? p.fill(4, 0.45) : p.fill(4, 0.08))));
  },
  tische: (p) => {
    p.path([[14, 46], [56, 30], [80, 86], [38, 102]], p.fill(3, 0.5), true);
    p.path([[84, 40], [148, 40], [138, 66], [74, 66]], p.fill(3, 0.5), true);
    n(2, (i) => p.line([90 + i * 40, 66], [90 + i * 40, 98]));
    n(2, (i) => p.line([42 + i * 32, 96 - i * 16], [42 + i * 32, 112 - i * 16]));
  },
};
