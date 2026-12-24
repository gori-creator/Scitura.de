/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, panel, text, wrap, type Txt, type View } from './common';

export const IMAGES = {
  abakus: 'abakus.webp',
  eierkarton: 'eierkarton.webp',
  muenzen: 'muenzen.webp',
  paeckchen: 'paeckchen.webp',
  paket: 'paket.webp',
  holzkiste: 'holzkiste.webp',
  schubladen: 'schubladen.webp',
  wachstafel: 'wachstafel.webp',
  zaehlwerk: 'zaehlwerk.webp',
  knochenfund: 'knochenfund.webp',
  wanduhr: 'wanduhr.webp',
  kirchturm: 'kirchturm.webp',
  hausnummern: 'hausnummern.webp',
  sanduhr: 'sanduhr.webp',
  stoppuhr: 'stoppuhr.webp',
  geodreieck: 'geodreieck.webp',
  notizblock: 'notizblock.webp',
  muschelschale: 'muschelschale.webp',
  perlen: 'perlen.webp',
  siegelstempel: 'siegelstempel.webp',
  marmor: 'marmor.webp',
  bausteine: 'bausteine.webp',
  tontafel: 'tontafel.webp',
  papyrus: 'papyrus.webp',
  pyramiden: 'pyramiden.webp',
  triumphbogen: 'triumphbogen.webp',
  meilenstein: 'meilenstein.webp',
  sonnenuhr: 'sonnenuhr.webp',
  kerbholz: 'kerbholz.webp',
  rechenbrett: 'rechenbrett.webp',
  eierpalette: 'eierpalette.webp',
  flaschenkasten: 'flaschenkasten.webp',
  mayapyramide: 'maya-pyramide.webp',
  steintafel: 'steintafel.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  abakus: L('Abakus', 'Abacus'),
  eierkarton: L('Eierkarton', 'Egg carton'),
  muenzen: L('Münzen', 'Coins'),
  paeckchen: L('Päckchen', 'Small parcel'),
  paket: L('Paket', 'Parcel'),
  holzkiste: L('Kiste', 'Crate'),
  schubladen: L('Kommode mit Schubladen', 'Chest of drawers'),
  wachstafel: L('Wachstafel zum Schreiben', 'Wax tablet for writing'),
  zaehlwerk: L('Handzählwerk', 'Hand tally counter'),
  knochenfund: L('Fundstück bei einer Ausgrabung', 'Find at an excavation'),
  wanduhr: L('Wanduhr', 'Wall clock'),
  kirchturm: L('Kirchturm', 'Church tower'),
  hausnummern: L('Häuser in einer Straße', 'Houses in a street'),
  sanduhr: L('Sanduhr', 'Hourglass'),
  stoppuhr: L('Stoppuhr', 'Stopwatch'),
  geodreieck: L('Geodreieck', 'Set square'),
  notizblock: L('Block zum Rechnen', 'Notepad'),
  muschelschale: L('Muschelschale', 'Shell'),
  perlen: L('Perlen auf einer Schnur', 'Beads on a string'),
  siegelstempel: L('Brief mit Siegel', 'Sealed letter'),
  marmor: L('Stein', 'Stone'),
  bausteine: L('Bausteine', 'Building blocks'),
  tontafel: L('Tontafel und Schreibgriffel', 'Clay tablet and stylus'),
  papyrus: L('Papyrus und Schreibrohr', 'Papyrus and reed pen'),
  pyramiden: L('Pyramiden in Ägypten', 'Pyramids in Egypt'),
  triumphbogen: L('Römischer Bogen', 'Roman arch'),
  meilenstein: L('Römischer Meilenstein', 'Roman milestone'),
  sonnenuhr: L('Sonnenuhr', 'Sundial'),
  kerbholz: L('Kerbholz', 'Tally stick'),
  rechenbrett: L('Rechenbrett mit Steinen', 'Counting board with pebbles'),
  eierpalette: L('Eierpaletten', 'Egg trays'),
  flaschenkasten: L('Getränkekasten', 'Bottle crate'),
  mayapyramide: L('Pyramide der Maya', 'Maya pyramid'),
  steintafel: L('Steintafel', 'Stone plaque'),
};

function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img) {
    const iw = img.naturalWidth || img.width || 4;
    const ih = img.naturalHeight || img.height || 3;
    const s = Math.min(r.w / iw, r.h / ih);
    v.g.drawImage(img, r.x + (r.w - iw * s) / 2, r.y + (r.h - ih * s) / 2, iw * s, ih * s);
    if (v.th.dark) {
      v.g.fillStyle = withAlpha(v.th.bg, 0.25);
      v.g.fillRect(r.x + (r.w - iw * s) / 2, r.y + (r.h - ih * s) / 2, iw * s, ih * s);
    }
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
    oval: (x, y, rx, ry, c) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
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

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  abakus: (p) => {
    p.box(16, 10, 128, 100, 4, p.grey);
    n(5, (i) => {
      const y = 24 + i * 18;
      p.line([16, y], [144, y]);
      n(5, (k) => p.oval(30 + k * 12 + (k > 2 - (i % 3) ? 48 : 0), y, 5.5, 7, p.fill(i % 2, 0.85)));
    });
  },
  eierkarton: (p) => {
    p.box(14, 46, 132, 56, 8, p.fill(3, 0.45));
    n(10, (i) => p.oval(32 + (i % 5) * 24, 62 + Math.floor(i / 5) * 24, 9, 9, p.grey));
  },
  muenzen: (p) => {
    n(4, (i) => p.oval(56, 92 - i * 12, 34, 10, p.fill(3, 0.6)));
    p.oval(108, 94, 30, 10, p.fill(3, 0.6));
  },
  paeckchen: (p) => {
    p.box(36, 24, 88, 84, 5, p.fill(3, 0.35));
    p.line([80, 24], [80, 108]);
    p.line([36, 62], [124, 62]);
    p.oval(70, 56, 10, 6);
    p.oval(90, 56, 10, 6);
  },
  paket: (p) => {
    p.path([[18, 44], [50, 24], [146, 24], [146, 84], [116, 104], [18, 104]], p.fill(3, 0.4), true);
    p.line([18, 44], [116, 44]);
    p.line([116, 44], [146, 24]);
    p.line([116, 44], [116, 104]);
    p.box(58, 62, 40, 24, 2, p.grey);
  },
  holzkiste: (p) => {
    p.box(30, 24, 100, 84, 4, p.fill(3, 0.45));
    p.box(42, 36, 76, 60, 2);
    p.line([42, 96], [118, 36]);
  },
  schubladen: (p) => {
    p.box(36, 10, 88, 100, 4, p.fill(3, 0.45));
    n(3, (i) => {
      p.box(44, 18 + i * 30, 72, 24, 2, p.grey);
      p.disc(80, 30 + i * 30, 4, p.fill(3, 0.9));
    });
  },
  wachstafel: (p) => {
    p.box(12, 20, 66, 84, 4, p.fill(3, 0.5));
    p.box(82, 20, 66, 84, 4, p.fill(3, 0.5));
    p.box(20, 28, 50, 68, 2, p.grey);
    p.box(90, 28, 50, 68, 2, p.grey);
    p.line([30, 84], [126, 40]);
  },
  zaehlwerk: (p) => {
    p.disc(80, 68, 38, p.grey);
    p.disc(80, 20, 12);
    p.box(54, 58, 52, 22, 3, p.fill(0, 0.3));
    n(3, (i) => p.line([67 + i * 13, 58], [67 + i * 13, 80]));
    p.box(116, 60, 16, 14, 3, p.grey);
  },
  knochenfund: (p) => {
    p.path([[10, 100], [40, 74], [100, 88], [150, 70], [150, 112], [10, 112]], p.fill(3, 0.3), true);
    p.path([[40, 58], [96, 40]]);
    p.disc(36, 56, 8, p.grey);
    p.disc(42, 66, 8, p.grey);
    p.disc(98, 34, 8, p.grey);
    p.disc(104, 44, 8, p.grey);
    p.path([[108, 66], [134, 88]]);
  },
  wanduhr: (p) => {
    p.disc(80, 60, 50, p.grey);
    n(12, (i) => p.line([80 + 41 * Math.cos((i * Math.PI) / 6), 60 + 41 * Math.sin((i * Math.PI) / 6)], [80 + 46 * Math.cos((i * Math.PI) / 6), 60 + 46 * Math.sin((i * Math.PI) / 6)]));
    p.line([80, 60], [58, 46]);
    p.line([80, 60], [112, 42]);
  },
  kirchturm: (p) => {
    p.box(62, 46, 36, 68, 1, p.fill(3, 0.35));
    p.path([[58, 46], [80, 4], [102, 46]], p.fill(0, 0.55), true);
    p.disc(80, 62, 10, p.grey);
    p.box(72, 92, 16, 22, 6, p.grey);
  },
  hausnummern: (p) => {
    n(3, (i) => {
      const x = 10 + i * 48;
      p.path([[x, 56], [x + 22, 34], [x + 44, 56]], p.fill(1, 0.45), true);
      p.box(x + 3, 56, 38, 50, 1, p.fill(i % 2 ? 3 : 0, 0.35));
      p.box(x + 15, 82, 14, 24, 2, p.grey);
    });
  },
  sanduhr: (p) => {
    p.box(44, 8, 72, 10, 3, p.fill(3));
    p.box(44, 102, 72, 10, 3, p.fill(3));
    p.path([[54, 18], [106, 18], [84, 60], [106, 102], [54, 102], [76, 60]], p.grey, true);
    p.path([[68, 102], [80, 80], [92, 102]], p.fill(3, 0.8), true);
  },
  stoppuhr: (p) => {
    p.box(72, 6, 16, 12, 3, p.grey);
    p.disc(80, 66, 44, p.grey);
    p.line([80, 66], [80, 30]);
  },
  geodreieck: (p) => {
    p.path([[10, 92], [150, 92], [80, 22]], p.fill(0, 0.2), true);
    p.disc(80, 44, 4);
    n(11, (i) => p.line([30 + i * 10, 92], [30 + i * 10, i % 5 ? 86 : 82]));
  },
  notizblock: (p) => {
    p.box(28, 16, 90, 92, 4, p.grey);
    n(7, (i) => p.disc(36 + i * 12, 16, 3));
    n(4, (i) => p.line([38, 40 + i * 16], [108, 40 + i * 16]));
    p.path([[128, 24], [140, 24], [140, 90], [134, 102], [128, 90]], p.fill(3, 0.8), true);
  },
  muschelschale: (p) => {
    p.path([[20, 90], [34, 48], [60, 28], [80, 22], [100, 28], [126, 48], [140, 90]], p.grey, true);
    [[38, 90], [58, 90], [80, 90], [102, 90], [122, 90]].forEach(([x]) => p.path([[80, 26], [x!, 90]]));
  },
  perlen: (p) => {
    p.line([8, 60], [152, 60]);
    n(10, (i) => p.disc(24 + i * 12.6, 60, 6.2, p.fill(i % 5, 0.85)));
  },
  siegelstempel: (p) => {
    p.box(50, 40, 96, 64, 3, p.grey);
    p.path([[50, 42], [98, 76], [146, 42]]);
    p.disc(98, 74, 12, p.fill(1, 0.85));
    p.path([[20, 90], [24, 52], [18, 36], [30, 22], [42, 36], [36, 52], [40, 90]], p.fill(3, 0.6), true);
    p.box(16, 90, 28, 12, 2, p.fill(3, 0.9));
  },
  marmor: (p) => {
    p.path([[30, 92], [22, 58], [52, 26], [104, 22], [138, 52], [128, 94], [80, 108]], p.grey, true);
    p.path([[52, 26], [70, 58], [62, 100]]);
    p.path([[70, 58], [138, 52]]);
  },
  bausteine: (p) => {
    n(3, (i) => p.box(26 + i * 36, 78, 34, 30, 2, p.fill(3, 0.45)));
    n(2, (i) => p.box(44 + i * 36, 48, 34, 30, 2, p.fill(3, 0.45)));
    p.path([[58, 48], [80, 18], [102, 48]], p.fill(3, 0.6), true);
  },
  tontafel: (p) => {
    p.box(28, 16, 86, 90, 18, p.fill(3, 0.5));
    p.path([[108, 102], [148, 36], [154, 40], [118, 106]], p.fill(4, 0.6), true);
  },
  papyrus: (p) => {
    p.path([[20, 22], [130, 16], [138, 102], [26, 108]], p.fill(3, 0.3), true);
    n(6, (i) => p.line([28, 32 + i * 13], [128, 28 + i * 13]));
    p.path([[140, 20], [152, 100]]);
  },
  pyramiden: (p) => {
    p.path([[8, 100], [58, 30], [108, 100]], p.fill(3, 0.55), true);
    p.path([[58, 30], [82, 100]]);
    p.path([[88, 100], [122, 54], [156, 100]], p.fill(3, 0.4), true);
    p.disc(132, 24, 10, p.fill(3, 0.8));
    p.line([4, 100], [156, 100]);
  },
  triumphbogen: (p) => {
    p.box(18, 16, 124, 94, 2, p.fill(3, 0.3));
    p.box(34, 24, 92, 18, 1, p.grey);
    p.path([[58, 110], [58, 74], [66, 58], [80, 52], [94, 58], [102, 74], [102, 110]], p.grey);
    p.line([8, 110], [152, 110]);
  },
  meilenstein: (p) => {
    p.path([[54, 108], [56, 36], [66, 20], [80, 14], [94, 20], [104, 36], [106, 108]], p.grey, true);
    n(3, (i) => p.line([64, 50 + i * 14], [96, 50 + i * 14]));
    p.line([26, 108], [134, 108]);
  },
  sonnenuhr: (p) => {
    p.disc(80, 66, 48, p.grey);
    n(9, (i) => {
      const a = Math.PI * (i / 8);
      p.line([80 + 36 * Math.cos(a), 66 + 36 * Math.sin(a)], [80 + 44 * Math.cos(a), 66 + 44 * Math.sin(a)]);
    });
    p.path([[80, 66], [80, 16], [104, 66]], p.fill(0, 0.6), true);
  },
  kerbholz: (p) => {
    p.path([[8, 66], [140, 40], [152, 50], [150, 62], [18, 90]], p.fill(3, 0.5), true);
    n(9, (i) => p.line([32 + i * 12, 62 - i * 2.4], [35 + i * 12, 74 - i * 2.4]));
  },
  rechenbrett: (p) => {
    p.box(14, 18, 132, 88, 4, p.fill(3, 0.35));
    n(4, (i) => p.line([28, 36 + i * 18], [132, 36 + i * 18]));
    [[40, 36], [54, 36], [68, 54], [46, 72], [60, 72], [74, 72], [100, 90]].forEach(([x, y]) => p.disc(x!, y!, 6, p.fill(4, 0.8)));
  },
  eierpalette: (p) => {
    p.path([[18, 40], [142, 40], [154, 104], [6, 104]], p.fill(3, 0.4), true);
    n(30, (i) => p.oval(34 + (i % 6) * 18.5, 50 + Math.floor(i / 6) * 11, 7, 5, p.grey));
  },
  flaschenkasten: (p) => {
    n(4, (i) => {
      const x = 34 + i * 26;
      p.path([[x, 56], [x, 34], [x + 4, 26], [x + 4, 16], [x + 12, 16], [x + 12, 26], [x + 16, 34], [x + 16, 56]], p.fill(2, 0.35), true);
    });
    p.box(22, 54, 116, 52, 5, p.fill(1, 0.45));
    p.box(62, 62, 36, 10, 4, p.grey);
  },
  mayapyramide: (p) => {
    n(4, (i) => p.box(16 + i * 14, 90 - i * 18, 128 - i * 28, 18, 1, p.fill(3, 0.4)));
    p.box(66, 22, 28, 14, 1, p.fill(3, 0.6));
    p.path([[70, 108], [74, 36], [86, 36], [90, 108]], p.grey, true);
  },
  steintafel: (p) => {
    p.box(22, 18, 116, 88, 6, p.grey);
    p.box(32, 28, 96, 68, 3);
    n(3, (i) => p.line([46, 46 + i * 16], [114, 46 + i * 16]));
  },
};
