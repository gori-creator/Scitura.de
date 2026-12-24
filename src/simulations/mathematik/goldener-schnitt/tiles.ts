/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, panel, text, wrap, type Txt, type View } from './common';

export const IMAGES = {
  sonnenblume: 'sonnenblume.webp',
  haus: 'haus.webp',
  zirkel: 'zirkel-teile.webp',
  bleistift: 'bleistift.webp',
  lineal: 'lineal.webp',
  karopapier: 'karopapier.webp',
  chipkarte: 'chipkarte.webp',
  monitor: 'monitor.webp',
  fernseher: 'fernseher.webp',
  handy: 'handy.webp',
  kamera: 'kamera.webp',
  blatt: 'blatt.webp',
  kirchturm: 'kirchturm.webp',
  tanne: 'tanne.webp',
  muschel: 'muschelschale.webp',
  apfel: 'apfel.webp',
  buch: 'buch.webp',
  nautilus: 'nautilus.webp',
  schnecke: 'schneckenhaus.webp',
  tempel: 'tempel-parthenon.webp',
  pyramide: 'cheops-pyramide.webp',
  zapfen: 'kiefernzapfen.webp',
  ananas: 'ananas.webp',
  gaense: 'gaensebluemchen.webp',
  sukkulente: 'sukkulente.webp',
  a4: 'din-a4-blatt.webp',
  rahmen: 'bilderrahmen.webp',
  seestern: 'seestern.webp',
  apfelquer: 'apfel-querschnitt.webp',
  romanesco: 'romanesco.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  sonnenblume: L('Sonnenblume', 'Sunflower'),
  haus: L('Haus', 'House'),
  zirkel: L('Zirkel', 'Compasses'),
  bleistift: L('Bleistift', 'Pencil'),
  lineal: L('Lineal', 'Ruler'),
  karopapier: L('Karopapier', 'Squared paper'),
  chipkarte: L('Chipkarte', 'Chip card'),
  monitor: L('Bildschirm', 'Screen'),
  fernseher: L('Fernseher', 'Television'),
  handy: L('Handy', 'Phone'),
  kamera: L('Kamera', 'Camera'),
  blatt: L('Laubblatt', 'Leaf'),
  kirchturm: L('Kirchturm', 'Church tower'),
  tanne: L('Tanne', 'Fir tree'),
  muschel: L('Muschelschale', 'Sea shell'),
  apfel: L('Apfel', 'Apple'),
  buch: L('Buch', 'Book'),
  nautilus: L('Nautilus, aufgeschnitten', 'Nautilus, cut open'),
  schnecke: L('Schneckenhaus', 'Snail shell'),
  tempel: L('Parthenon in Athen', 'Parthenon in Athens'),
  pyramide: L('Cheops-Pyramide', 'Great Pyramid'),
  zapfen: L('Kiefernzapfen', 'Pine cone'),
  ananas: L('Ananas', 'Pineapple'),
  gaense: L('Gänseblümchen', 'Daisy'),
  sukkulente: L('Rosetten-Pflanze', 'Rosette plant'),
  a4: L('DIN-A4-Blatt', 'A4 sheet'),
  rahmen: L('Bilderrahmen', 'Picture frame'),
  seestern: L('Seestern', 'Starfish'),
  apfelquer: L('Apfel quer geschnitten', 'Apple cut across'),
  romanesco: L('Romanesco', 'Romanesco'),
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
  sonnenblume: (p) => {
    n(16, (i) => {
      const a = (i * Math.PI) / 8;
      const [x, y] = polar(80, 50, 36, a);
      p.oval(x, y, 14, 6, p.fill(3, 0.8), a);
    });
    p.disc(80, 50, 24, p.fill(3, 0.45));
    seeds(p, 80, 50, 60, 2.9, p.fill(4, 0.9));
    p.line([80, 90], [80, 118]);
    p.oval(92, 104, 12, 6, p.fill(2, 0.8), -0.5);
  },
  haus: (p) => {
    p.box(36, 52, 88, 60, 2, p.grey);
    p.path([[24, 56], [80, 10], [136, 56]], p.fill(1, 0.5), true);
    p.box(68, 76, 24, 36, 2, p.fill(3, 0.6));
    p.box(44, 66, 18, 18, 2, p.fill(0, 0.4));
    p.box(98, 66, 18, 18, 2, p.fill(0, 0.4));
  },
  zirkel: (p) => {
    p.disc(80, 20, 9, p.grey);
    p.path([[76, 28], [46, 106], [52, 108], [82, 30]], p.grey, true);
    p.path([[84, 28], [114, 106], [108, 108], [78, 30]], p.grey, true);
    p.line([108, 108], [112, 116]);
    p.path([[46, 106], [44, 116], [52, 108]], p.fill(3, 0.8), true);
    p.line([64, 66], [96, 66]);
  },
  bleistift: (p) => {
    p.box(20, 52, 100, 20, 2, p.fill(3, 0.7));
    p.path([[120, 52], [146, 62], [120, 72]], p.fill(3, 0.25), true);
    p.path([[137, 58.5], [146, 62], [137, 65.5]], p.fill(4, 0.9), true);
    p.box(8, 52, 14, 20, 3, p.fill(1, 0.7));
  },
  lineal: (p) => {
    p.box(8, 44, 144, 34, 3, p.fill(3, 0.35));
    n(27, (i) => p.line([14 + i * 5, 44], [14 + i * 5, i % 5 ? 52 : 58]));
  },
  karopapier: (p) => {
    p.box(30, 8, 100, 104, 3, p.grey);
    n(8, (i) => p.line([30 + (i + 1) * 11, 8], [30 + (i + 1) * 11, 112]));
    n(9, (i) => p.line([30, 8 + (i + 1) * 10.4], [130, 8 + (i + 1) * 10.4]));
  },
  chipkarte: (p) => {
    p.box(17, 24, 126, 79.5, 8, p.fill(0, 0.3));
    p.box(34, 50, 26, 20, 4, p.fill(3, 0.8));
    p.line([34, 60], [60, 60]);
    p.line([47, 50], [47, 70]);
    p.line([72, 80], [126, 80]);
    p.line([72, 90], [106, 90]);
  },
  monitor: (p) => {
    p.box(16, 12, 128, 76, 6, p.grey);
    p.box(22, 18, 116, 64, 2, p.fill(0, 0.35));
    p.line([80, 88], [80, 106]);
    p.line([54, 108], [106, 108]);
  },
  fernseher: (p) => {
    p.box(8, 14, 144, 82, 5, p.grey);
    p.box(14, 20, 132, 70, 2, p.fill(0, 0.35));
    p.line([44, 96], [34, 110]);
    p.line([116, 96], [126, 110]);
  },
  handy: (p) => {
    p.box(56, 8, 48, 104, 10, p.grey);
    p.box(61, 18, 38, 80, 4, p.fill(0, 0.25));
    p.disc(80, 105, 4);
  },
  kamera: (p) => {
    p.box(22, 34, 116, 72, 10, p.grey);
    p.box(36, 22, 34, 14, 3, p.grey);
    p.disc(86, 70, 28, p.fill(4, 0.5));
    p.disc(86, 70, 17, p.fill(0, 0.5));
    p.box(110, 42, 18, 10, 2, p.fill(3, 0.6));
  },
  blatt: (p) => {
    p.path([[14, 70], [50, 36], [104, 30], [146, 54], [112, 86], [56, 96]], p.fill(2, 0.6), true);
    p.line([14, 70], [132, 56]);
    n(4, (i) => {
      p.line([40 + i * 22, 67 - i * 3], [56 + i * 22, 46 - i]);
      p.line([46 + i * 22, 66 - i * 3], [60 + i * 20, 84 - i * 5]);
    });
  },
  kirchturm: (p) => {
    p.box(62, 46, 36, 68, 1, p.grey);
    p.path([[56, 48], [80, 6], [104, 48]], p.fill(4, 0.6), true);
    p.disc(80, 62, 8, p.fill(3, 0.4));
    p.box(73, 92, 14, 22, 7, p.fill(3, 0.6));
  },
  tanne: (p) => {
    p.path([[80, 6], [110, 46], [96, 46], [122, 80], [104, 80], [130, 106], [30, 106], [56, 80], [38, 80], [64, 46], [50, 46]], p.fill(2, 0.6), true);
    p.box(73, 106, 14, 12, 1, p.fill(3, 0.7));
  },
  muschel: (p) => {
    p.path([[24, 92], [34, 48], [58, 24], [80, 18], [102, 24], [126, 48], [136, 92], [80, 104]], p.fill(3, 0.35), true);
    n(5, (i) => p.line([80, 102], [34 + i * 23, 40 - (i === 2 ? 16 : i % 2 ? 8 : 0)]));
  },
  apfel: (p) => {
    p.path([[80, 36], [104, 24], [130, 40], [132, 70], [112, 104], [92, 112], [80, 104], [68, 112], [48, 104], [28, 70], [30, 40], [56, 24]], p.fill(1, 0.6), true);
    p.line([80, 36], [84, 12]);
    p.oval(98, 16, 14, 6, p.fill(2, 0.8), -0.3);
  },
  buch: (p) => {
    p.path([[12, 92], [80, 80], [148, 92], [148, 28], [80, 18], [12, 28]], p.grey, true);
    p.line([80, 18], [80, 80]);
    n(4, (i) => {
      p.line([24, 40 + i * 11], [68, 34 + i * 11]);
      p.line([92, 34 + i * 11], [136, 40 + i * 11]);
    });
  },
  nautilus: (p) => {
    const pts = spiral(p, 72, 66, 5, 3, 2.1);
    n(8, (i) => {
      const end = pts[pts.length - 1 - i * 3]!;
      const start = pts[pts.length - 25 - i * 3];
      if (start) p.line(start, end);
    });
    p.path(pts.slice(-25), p.fill(3, 0.25), false);
  },
  schnecke: (p) => {
    p.disc(80, 62, 46, p.fill(3, 0.45));
    spiral(p, 80, 62, 6, 2.6, 2.1);
    p.path([[30, 96], [62, 112], [134, 112], [146, 100], [118, 96]], p.fill(3, 0.25), true);
  },
  tempel: (p) => {
    p.path([[16, 36], [80, 10], [144, 36]], p.grey, true);
    p.box(16, 36, 128, 10, 1, p.grey);
    n(8, (i) => p.box(20 + i * 16, 46, 9, 56, 2, p.fill(3, 0.35)));
    p.box(12, 102, 136, 8, 1, p.grey);
    p.box(6, 110, 148, 7, 1, p.grey);
  },
  pyramide: (p) => {
    p.path([[10, 106], [76, 18], [112, 106]], p.fill(3, 0.55), true);
    p.path([[112, 106], [76, 18], [150, 92]], p.fill(3, 0.3), true);
    n(5, (i) => p.line([22 + i * 9, 90 - i * 12], [105 - i * 5, 90 - i * 12]));
    p.line([2, 110], [158, 110]);
  },
  zapfen: (p) => {
    p.oval(80, 62, 36, 50, p.fill(3, 0.35));
    n(9, (row) => {
      const y = 22 + row * 10;
      const half = 32 * Math.sqrt(Math.max(0, 1 - ((y - 62) / 50) ** 2));
      const cnt = Math.max(1, Math.round(half / 8));
      n(cnt, (i) => p.path([[80 - half + (i * 2 * half) / cnt, y], [80 - half + ((i + 0.5) * 2 * half) / cnt, y + 9], [80 - half + ((i + 1) * 2 * half) / cnt, y]], p.fill(3, 0.75), true));
    });
  },
  ananas: (p) => {
    n(5, (i) => p.path([[68 + i * 6, 38], [46 + i * 17, 6 + Math.abs(i - 2) * 6], [80 + i * 3, 38]], p.fill(2, 0.8), true));
    p.oval(80, 76, 32, 40, p.fill(3, 0.6));
    n(5, (i) => {
      p.line([52 + i * 10, 46], [88 + i * 6, 112 - i * 6]);
      p.line([108 - i * 10, 46], [72 - i * 6, 112 - i * 6]);
    });
  },
  gaense: (p) => {
    n(20, (i) => {
      const a = (i * Math.PI) / 10;
      const [x, y] = polar(80, 60, 34, a);
      p.oval(x, y, 18, 5, p.grey, a);
    });
    p.disc(80, 60, 20, p.fill(3, 0.7));
    seeds(p, 80, 60, 45, 2.7, p.fill(3, 0.9));
  },
  sukkulente: (p) => {
    n(14, (i) => {
      const k = 14 - i;
      const a = (k * 137.5 * Math.PI) / 180;
      const rr = 7 + 3.3 * k;
      const [x, y] = polar(80, 60, rr / 2 + 4, a);
      p.oval(x, y, rr / 2 + 6, rr / 5 + 3, p.fill(2, 0.45), a);
    });
    p.disc(80, 60, 6, p.fill(2, 0.8));
  },
  a4: (p) => {
    p.box(45, 11, 70, 99, 1, p.grey);
    n(8, (i) => p.line([55, 26 + i * 10], [105 - (i % 3) * 8, 26 + i * 10]));
  },
  rahmen: (p) => {
    p.box(14, 16, 132, 88, 3, p.fill(3, 0.6));
    p.box(27, 29, 106, 62, 1, p.fill(0, 0.2));
    p.path([[27, 91], [62, 54], [86, 78], [106, 62], [133, 91]], p.fill(2, 0.5), true);
    p.disc(108, 45, 8, p.fill(3, 0.9));
  },
  seestern: (p) => {
    const pts: [number, number][] = [];
    n(10, (i) => pts.push(polar(80, 64, i % 2 ? 20 : 54, -Math.PI / 2 + (i * Math.PI) / 5)));
    p.path(pts, p.fill(1, 0.6), true);
    n(5, (i) => {
      n(3, (k) => {
        const [x, y] = polar(80, 64, 12 + k * 11, -Math.PI / 2 + (i * 2 * Math.PI) / 5);
        p.disc(x, y, 2.5, p.fill(3, 0.9));
      });
    });
  },
  apfelquer: (p) => {
    p.disc(80, 60, 50, p.fill(3, 0.2));
    p.disc(80, 60, 45);
    n(5, (i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const [x, y] = polar(80, 60, 17, a);
      p.oval(x, y, 15, 6, p.fill(3, 0.6), a);
      const [sx, sy] = polar(80, 60, 19, a);
      p.oval(sx, sy, 5, 2.5, p.fill(4, 0.95), a);
    });
  },
  romanesco: (p) => {
    const cone = (x: number, y: number, s: number) => p.path([[x - s, y], [x, y - s * 1.5], [x + s, y]], p.fill(2, 0.55), true);
    n(4, (row) => n(row + 2, (i) => cone(80 + (i - (row + 1) / 2) * 22, 34 + row * 22, 15 - (3 - row) * 2)));
    p.path([[30, 104], [80, 116], [130, 104]]);
  },
};
