/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, wrap, type View } from './common';
import { T, type Txt } from './stories';

export const IMAGES = {
  tisch: 'tisch.webp',
  stuhl: 'stuhl.webp',
  bretter: 'bretterstapel.webp',
  hobelbank: 'hobelbank.webp',
  broetchen: 'broetchenkorb.webp',
  brote: 'brotkorb.webp',
  ofen: 'backofen.webp',
  muffins: 'muffinblech.webp',
  limokrug: 'limonadenkrug.webp',
  festtisch: 'kuchenstand.webp',
  futtersack: 'futtersack.webp',
  koerner: 'koernerschaufel.webp',
  mehl: 'weizenaehren.webp',
  kuchen: 'blechkuchen.webp',
  brot: 'brot.webp',
  muenzen: 'muenzen.webp',
  sparschwein: 'sparschwein.webp',
  waage: 'digitalwaage.webp',
  balkenwaage: 'balkenwaage.webp',
  haferflocken: 'haferflocken.webp',
  messbecher: 'messbecher.webp',
  zitronensaft: 'zitronensaft.webp',
  eierkarton: 'eierkarton.webp',
  klemmbrett: 'klemmbrett.webp',
  notizblock: 'notizblock.webp',
  kiste: 'holzkiste.webp',
  holzwuerfel: 'wuerfel-holz.webp',
  lineal: 'lineal.webp',
  lupe: 'lupe.webp',
  laptop: 'laptop.webp',
  stoppuhr: 'stoppuhr.webp',
  wanduhr: 'wanduhr.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  tisch: T('Tisch', 'Table'),
  stuhl: T('Stuhl', 'Chair'),
  bretter: T('Bretterstapel', 'Stack of boards'),
  hobelbank: T('Werkbank', 'Workbench'),
  broetchen: T('Korb Brötchen', 'Basket of rolls'),
  brote: T('Korb Brote', 'Basket of bread'),
  ofen: T('Backofen', 'Oven'),
  muffins: T('Blech Muffins', 'Tray of muffins'),
  limokrug: T('Kanne Limonade', 'Jug of lemonade'),
  festtisch: T('Kuchenstand', 'Cake stall'),
  futtersack: T('Futtersack', 'Feed sack'),
  koerner: T('Körner', 'Grain'),
  mehl: T('Getreide fürs Mehl', 'Grain for flour'),
  kuchen: T('Blechkuchen', 'Tray cake'),
  brot: T('Brotscheibe', 'Slice of bread'),
  muenzen: T('Geld zählen', 'Counting money'),
  sparschwein: T('Sparschwein', 'Piggy bank'),
  waage: T('Waage', 'Scales'),
  balkenwaage: T('Balkenwaage', 'Beam balance'),
  haferflocken: T('Schaufel mit Flocken', 'Scoop of flakes'),
  messbecher: T('Messbecher', 'Measuring jug'),
  zitronensaft: T('Zitronensaft', 'Lemon juice'),
  eierkarton: T('Eierkarton', 'Egg carton'),
  klemmbrett: T('Liste abhaken', 'Checklist'),
  notizblock: T('Notizblock', 'Notepad'),
  kiste: T('Kiste', 'Crate'),
  holzwuerfel: T('Holzwürfel', 'Wooden cube'),
  lineal: T('Lineal', 'Ruler'),
  lupe: T('Genau hinsehen', 'Look closely'),
  laptop: T('Am Rechner', 'At the computer'),
  stoppuhr: T('Zeit messen', 'Timing'),
  wanduhr: T('Die Zeit läuft', 'Time passes'),
};

export function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img) {
    const iw = img.naturalWidth || img.width || 4;
    const ih = img.naturalHeight || img.height || 3;
    const s = Math.min(r.w / iw, r.h / ih);
    const d: Rect = { x: r.x + (r.w - iw * s) / 2, y: r.y + (r.h - ih * s) / 2, w: iw * s, h: ih * s };
    v.g.drawImage(img, d.x, d.y, d.w, d.h);
    if (v.th.dark) {
      v.g.fillStyle = withAlpha(v.th.bg, 0.15);
      v.g.fillRect(d.x, d.y, d.w, d.h);
    }
    return;
  }
  withPen(v, r, DRAWINGS[key]);
}

export function drawTile(v: View, r: Rect, key: ImageKey): void {
  if (r.h < 56 || r.w < 64) return;
  const lines = wrap(v, CAPTIONS[key][v.lang], r.w - 8, 12).slice(0, 2);
  const capH = lines.length * 15 + 4;
  panel(v, r);
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, 10);
  v.g.strokeStyle = withAlpha(v.th.text, 0.18);
  v.g.lineWidth = 1;
  v.g.stroke();
  v.g.restore();
  drawPicture(v, { x: r.x + 5, y: r.y + 4, w: r.w - 10, h: r.h - capH - 8 }, key);
  lines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, r.y + r.h - capH + 12 + i * 15, { size: 12, color: v.th.muted, align: 'center' }));
}

/** Kacheln in eine freie Fläche legen: nebeneinander oder untereinander, je nach Form. */
export function fillTiles(v: View, r: Rect, keys: readonly ImageKey[]): void {
  if (r.h < 56 || r.w < 64) return;
  const gap = 8;
  const wide = r.w > r.h * 1.1;
  const n = wide ? Math.min(keys.length, Math.max(1, Math.floor((r.w + gap) / 100))) : Math.min(keys.length, Math.max(1, Math.floor((r.h + gap) / 70)));
  if (!wide && r.w > 260 && r.h < 260) return fillTiles2(v, r, keys);
  for (let i = 0; i < n; i++) {
    const w = wide ? (r.w - gap * (n - 1)) / n : r.w;
    const h = wide ? r.h : (r.h - gap * (n - 1)) / n;
    drawTile(v, { x: r.x + (wide ? i * (w + gap) : 0), y: r.y + (wide ? 0 : i * (h + gap)), w, h }, keys[i]!);
  }
}
function fillTiles2(v: View, r: Rect, keys: readonly ImageKey[]): void {
  const w = (r.w - 8) / 2;
  keys.slice(0, 2).forEach((k, i) => drawTile(v, { x: r.x + i * (w + 8), y: r.y, w, h: r.h }, k));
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
  const pen: Pen = {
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
  };
  f(pen);
  g.restore();
}

const times = (n: number, f: (i: number) => void) => {
  for (let i = 0; i < n; i++) f(i);
};
const wood = (p: Pen) => p.fill(3, 0.5);

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  tisch: (p) => {
    p.path([[20, 46], [44, 30], [140, 30], [118, 46]], wood(p));
    p.box(20, 46, 98, 9, 2, wood(p));
    p.path([[118, 46], [140, 30], [140, 39], [118, 55]], wood(p));
    [26, 106].forEach((x) => p.box(x, 55, 7, 52, 2, wood(p)));
    p.box(131, 46, 6, 46, 2, wood(p));
  },
  stuhl: (p) => {
    p.box(50, 12, 8, 96, 2, wood(p));
    p.box(58, 18, 8, 28, 2, wood(p));
    p.box(50, 60, 66, 10, 2, wood(p));
    p.box(108, 70, 8, 38, 2, wood(p));
    p.line([58, 90], [108, 90]);
  },
  bretter: (p) => {
    times(4, (i) => {
      p.box(20 + (i % 2) * 6, 88 - i * 18, 112, 14, 2, wood(p));
      p.oval(132 + (i % 2) * 6, 95 - i * 18, 3, 6, p.fill(3, 0.8));
    });
  },
  hobelbank: (p) => {
    p.box(14, 50, 132, 14, 3, wood(p));
    p.box(24, 64, 10, 44, 2, wood(p));
    p.box(126, 64, 10, 44, 2, wood(p));
    p.box(30, 84, 100, 8, 2, wood(p));
    p.box(40, 34, 40, 16, 4, p.grey);
    p.path([[52, 34], [60, 20], [70, 34]], p.fill(0, 0.5));
    p.path([[96, 44], [136, 36], [136, 48]], p.grey, true);
    p.box(84, 40, 14, 10, 3, p.fill(1, 0.6));
  },
  broetchen: (p) => {
    [[46, 54], [80, 48], [114, 54], [62, 42], [98, 42]].forEach(([x, y]) => {
      p.oval(x!, y!, 22, 15, p.fill(3, 0.7));
      p.line([x! - 10, y! - 4], [x! + 10, y! + 2]);
    });
    p.path([[18, 58], [142, 58], [126, 104], [34, 104]], wood(p));
    times(4, (i) => p.line([24 + i * 4, 70 + i * 9], [136 - i * 4, 70 + i * 9]));
  },
  brote: (p) => {
    [[52, 46], [108, 46], [80, 32]].forEach(([x, y]) => {
      p.oval(x!, y!, 30, 18, p.fill(1, 0.45));
      times(3, (i) => p.line([x! - 12 + i * 12, y! - 10], [x! - 6 + i * 12, y! + 2]));
    });
    p.path([[18, 56], [142, 56], [126, 104], [34, 104]], wood(p));
    times(4, (i) => p.line([24 + i * 4, 68 + i * 9], [136 - i * 4, 68 + i * 9]));
  },
  ofen: (p) => {
    p.box(30, 12, 100, 98, 6, p.grey);
    p.line([30, 34], [130, 34]);
    times(3, (i) => p.disc(48 + i * 20, 23, 5, p.fill(0, 0.4)));
    p.box(44, 50, 72, 46, 4, p.fill(3, 0.35));
    p.line([48, 43], [112, 43]);
    p.oval(80, 82, 22, 9, p.fill(1, 0.6));
  },
  muffins: (p) => {
    p.path([[10, 62], [40, 36], [150, 36], [122, 62]], p.grey, true);
    p.box(10, 62, 112, 10, 2, p.grey);
    [[36, 52], [66, 52], [96, 52], [50, 40], [80, 40], [110, 40]].forEach(([x, y]) => {
      p.path([[x! - 10, y!], [x! - 7, y! + 10], [x! + 7, y! + 10], [x! + 10, y!]], p.fill(1, 0.4));
      p.oval(x!, y! - 2, 12, 8, p.fill(3, 0.85));
    });
  },
  limokrug: (p) => {
    p.path([[46, 22], [108, 22], [100, 106], [54, 106]], p.fill(4, 0.12));
    p.path([[50, 46], [105, 46], [100, 106], [54, 106]], p.fill(3, 0.6));
    p.line([108, 34], [132, 40], [132, 74], [103, 82]);
    p.line([46, 22], [32, 16]);
    p.disc(70, 66, 10, p.fill(3, 0.9));
    p.disc(86, 84, 10, p.fill(3, 0.9));
  },
  festtisch: (p) => {
    p.path([[14, 58], [146, 58], [138, 108], [22, 108]], p.fill(0, 0.25));
    p.box(10, 50, 140, 8, 2, p.fill(0, 0.5));
    p.box(24, 30, 46, 20, 8, p.fill(3, 0.7));
    times(3, (i) => p.disc(34 + i * 13, 28, 4, p.fill(1, 0.8)));
    p.path([[96, 20], [122, 20], [118, 50], [100, 50]], p.fill(3, 0.4));
    p.box(128, 34, 12, 16, 2, p.fill(3, 0.4));
  },
  futtersack: (p) => {
    p.path([[46, 30], [114, 30], [124, 106], [36, 106]], wood(p));
    p.path([[46, 30], [56, 14], [104, 14], [114, 30]], p.fill(3, 0.3));
    p.line([52, 28], [108, 28]);
    p.box(58, 52, 44, 30, 6, p.fill(2, 0.5));
    p.line([80, 58], [80, 78]);
    times(3, (i) => p.line([80, 62 + i * 6], [70 + i, 58 + i * 6]));
    times(3, (i) => p.line([80, 62 + i * 6], [90 - i, 58 + i * 6]));
  },
  koerner: (p) => {
    p.path([[58, 58], [124, 58], [116, 92], [66, 92]], wood(p));
    p.box(18, 66, 42, 10, 5, wood(p));
    [[70, 54], [82, 50], [94, 46], [106, 52], [114, 56], [88, 56], [100, 57], [76, 58], [96, 36]].forEach(([x, y]) => p.oval(x!, y!, 8, 5, p.fill(3, 0.9)));
    [[132, 100], [142, 108], [120, 108]].forEach(([x, y]) => p.oval(x!, y!, 6, 4, p.fill(3, 0.9)));
  },
  mehl: (p) => {
    [-28, 0, 28].forEach((dx) => {
      p.line([80 + dx * 0.4, 110], [80 + dx, 44]);
      times(4, (i) => {
        p.oval(80 + dx - 7, 46 - i * 9, 5, 7, p.fill(3, 0.8));
        p.oval(80 + dx + 7, 46 - i * 9, 5, 7, p.fill(3, 0.8));
      });
      p.oval(80 + dx, 10, 4, 7, p.fill(3, 0.8));
    });
  },
  kuchen: (p) => {
    p.path([[12, 80], [44, 36], [148, 36], [118, 80]], p.fill(3, 0.7));
    p.box(12, 80, 106, 16, 3, p.fill(3, 0.45));
    p.path([[118, 80], [148, 36], [148, 52], [118, 96]], p.fill(3, 0.55));
    [[50, 66], [78, 60], [106, 54], [66, 46], [100, 44], [124, 46]].forEach(([x, y]) => p.disc(x!, y!, 4, p.fill(1, 0.8)));
  },
  brot: (p) => {
    p.path([[44, 108], [44, 58], [28, 48], [34, 24], [64, 14], [100, 14], [128, 24], [132, 48], [116, 58], [116, 108]], p.fill(3, 0.55), true);
    [[66, 50], [96, 66], [72, 86], [94, 36]].forEach(([x, y]) => p.disc(x!, y!, 3, p.grey));
  },
  muenzen: (p) => {
    [[40, 3], [80, 6], [120, 4]].forEach(([x, n]) => times(n!, (i) => p.oval(x!, 100 - i * 11, 18, 7, p.fill(3, 0.75))));
  },
  sparschwein: (p) => {
    p.oval(78, 66, 48, 34, p.fill(1, 0.35));
    p.disc(124, 62, 20, p.fill(1, 0.35));
    p.oval(138, 66, 9, 7, p.fill(1, 0.6));
    p.disc(122, 54, 2.5, p.grey);
    p.path([[110, 46], [116, 32], [126, 46]], p.fill(1, 0.5));
    [48, 68, 92, 108].forEach((x) => p.box(x - 5, 96, 10, 14, 2, p.fill(1, 0.35)));
    p.line([64, 36], [94, 36]);
  },
  waage: (p) => {
    p.box(30, 58, 100, 44, 8, p.grey);
    p.oval(80, 52, 56, 12, p.grey);
    p.box(56, 74, 48, 18, 3, p.fill(0, 0.4));
  },
  balkenwaage: (p) => {
    p.line([80, 20], [80, 100]);
    p.box(56, 100, 48, 8, 3, p.fill(3, 0.6));
    p.line([28, 30], [132, 30]);
    p.disc(80, 20, 5, p.fill(3, 0.8));
    [28, 132].forEach((x) => {
      p.line([x, 30], [x - 18, 68]);
      p.line([x, 30], [x + 18, 68]);
      p.path([[x - 22, 68], [x + 22, 68], [x + 12, 78], [x - 12, 78]], p.fill(3, 0.6));
    });
  },
  haferflocken: (p) => {
    p.oval(92, 66, 40, 28, wood(p));
    p.box(20, 62, 40, 10, 5, wood(p));
    [[78, 58], [92, 52], [106, 60], [86, 68], [100, 72], [74, 72], [112, 70]].forEach(([x, y]) => p.oval(x!, y!, 9, 6, p.fill(3, 0.7)));
  },
  messbecher: (p) => {
    p.path([[46, 18], [112, 18], [104, 106], [54, 106]], p.fill(4, 0.15));
    p.path([[51, 62], [108, 62], [104, 106], [54, 106]], p.fill(0, 0.4));
    p.line([112, 30], [134, 36], [134, 70], [108, 78]);
    times(6, (i) => p.line([60, 34 + i * 12], [i % 2 ? 76 : 68, 34 + i * 12]));
  },
  zitronensaft: (p) => {
    p.box(52, 36, 40, 74, 12, p.fill(3, 0.55));
    p.box(63, 14, 18, 22, 3, p.fill(3, 0.8));
    p.disc(108, 86, 24, p.fill(3, 0.8));
    times(6, (i) => p.line([108, 86], [108 + 20 * Math.cos((i * Math.PI) / 3), 86 + 20 * Math.sin((i * Math.PI) / 3)]));
  },
  eierkarton: (p) => {
    p.box(14, 46, 132, 56, 8, wood(p));
    times(6, (i) => p.oval(36 + (i % 3) * 44, 62 + Math.floor(i / 3) * 24, 14, 11, p.grey));
  },
  klemmbrett: (p) => {
    p.box(38, 14, 84, 98, 6, wood(p));
    p.box(46, 24, 68, 82, 2, p.grey);
    p.box(62, 8, 36, 14, 3, p.fill(0, 0.6));
    times(4, (i) => {
      p.box(54, 36 + i * 17, 9, 9, 1);
      p.line([70, 41 + i * 17], [106, 41 + i * 17]);
    });
    p.line([55, 40], [58, 43], [65, 35]);
  },
  notizblock: (p) => {
    p.box(36, 16, 88, 94, 5, p.grey);
    times(7, (i) => p.disc(46 + i * 11.5, 16, 3));
    times(6, (i) => p.line([48, 36 + i * 12], [112, 36 + i * 12]));
  },
  kiste: (p) => {
    p.box(30, 24, 100, 84, 4, wood(p));
    p.box(40, 34, 80, 64, 2);
    p.line([40, 98], [120, 34]);
    p.line([30, 34], [130, 34]);
    p.line([30, 98], [130, 98]);
  },
  holzwuerfel: (p) => {
    p.box(36, 46, 62, 62, 2, wood(p));
    p.path([[36, 46], [62, 20], [124, 20], [98, 46]], p.fill(3, 0.35));
    p.path([[98, 46], [124, 20], [124, 82], [98, 108]], p.fill(3, 0.7));
    p.line([48, 64], [86, 66]);
    p.line([46, 86], [88, 84]);
  },
  lineal: (p) => {
    p.box(8, 48, 144, 26, 3, p.fill(3, 0.45));
    times(17, (i) => p.line([16 + i * 8, 48], [16 + i * 8, i % 4 ? 56 : 62]));
  },
  lupe: (p) => {
    p.disc(66, 52, 36, p.fill(4, 0.2));
    p.line([92, 78], [132, 112]);
    p.line([98, 74], [138, 108]);
    p.line([48, 44], [56, 32], [68, 28]);
  },
  laptop: (p) => {
    p.box(34, 18, 92, 66, 5, p.grey);
    p.box(42, 26, 76, 50, 2, p.fill(0, 0.3));
    p.path([[20, 100], [34, 84], [126, 84], [140, 100]], p.grey, true);
    p.line([50, 66], [68, 46], [84, 56], [108, 36]);
  },
  stoppuhr: (p) => {
    p.disc(80, 68, 42, p.grey);
    p.box(72, 12, 16, 12, 3, p.fill(0, 0.6));
    p.line([80, 24], [80, 30]);
    p.line([80, 68], [80, 38]);
    p.line([80, 68], [102, 78]);
  },
  wanduhr: (p) => {
    p.disc(80, 60, 50, p.grey);
    times(12, (i) => {
      const a = (i * Math.PI) / 6;
      p.line([80 + 42 * Math.cos(a), 60 + 42 * Math.sin(a)], [80 + 47 * Math.cos(a), 60 + 47 * Math.sin(a)]);
    });
    p.line([80, 60], [80, 26]);
    p.line([80, 60], [104, 70]);
  },
};
