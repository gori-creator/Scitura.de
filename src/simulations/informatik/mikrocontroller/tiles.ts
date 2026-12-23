/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  platine: 'platine.webp',
  herz: 'herz.webp',
  lichterkette: 'lichterkette.webp',
  taster: 'taster.webp',
  nachtlicht: 'nachtlicht.webp',
  drehregler: 'drehregler.webp',
  bewegungsmelder: 'bewegungsmelder.webp',
  fenster: 'fenster.webp',
  bodenfeuchte: 'bodenfeuchte.webp',
  wetterstation: 'wetterstation.webp',
  servo: 'servo.webp',
  ventilator: 'ventilator.webp',
  heizluefter: 'heizluefter.webp',
  led: 'led.webp',
  netzrouter: 'netzrouter.webp',
  batterie: 'batterie.webp',
  gluehlampe: 'gluehlampe.webp',
  hausheizung: 'hausheizung.webp',
  server: 'server.webp',
  kuehlschrank: 'kuehlschrank.webp',
  schalter: 'schalter.webp',
  thermometer: 'thermometer.webp',
  stoppuhr: 'stoppuhr.webp',
  handy: 'handy.webp',
  waschmaschine: 'waschmaschine.webp',
  fernbedienung: 'fernbedienung.webp',
  steckbrett: 'steckbrett.webp',
  roboter: 'roboter.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

/** Foto oder Ersatzgrafik, eingepasst in ein Rechteck. */
export function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    v.g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  } else withPen(v, r, DRAWINGS[key]);
}
/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 4) : [];
  const capH = capLines.length ? capLines.length * 16 + 6 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  drawPicture(v, pic, key);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/* ------------------------------------------------------------------ */
/* Zeichenwerkzeug auf 160 × 120                                       */
/* ------------------------------------------------------------------ */

interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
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
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  f({
    box: (x, y, w, h, rad = 3, c) => {
      roundRect(g, x, y, w, h, rad);
      paint(c);
    },
    disc: (x, y, rad, c) => {
      g.beginPath();
      g.arc(x, y, Math.max(0, rad), 0, Math.PI * 2);
      paint(c);
    },
    oval: (x, y, rx, ry, c) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      paint(c);
    },
    path: (pts, c, close = false) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      if (close) g.closePath();
      paint(c);
    },
    fill: (i, a = 0.45) => withAlpha(th.series[i]!, a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const ring = (n: number, cx: number, cy: number, r: number): [number, number][] => Array.from({ length: n }, (_, i) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)]);
const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  platine: (p) => {
    p.box(20, 26, 120, 70, 8, p.fill(0, 0.4));
    row(5, (j) => row(5, (i) => p.disc(62 + i * 9, 40 + j * 9, 2.6, p.fill(1, (i + j) % 2 ? 0.25 : 0.9))));
    p.disc(38, 58, 8, p.grey);
    p.disc(122, 58, 8, p.grey);
    row(9, (i) => p.box(27 + i * 12, 88, 7, 8, 1, p.fill(3, 0.8)));
  },
  herz: (p) => {
    // Nachtlampe in Herzform
    const pts: [number, number][] = [];
    for (let k = 0; k <= 40; k++) {
      const a = (k / 40) * Math.PI * 2;
      pts.push([80 + 2.6 * 16 * Math.sin(a) ** 3, 52 - 2.6 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]);
    }
    p.path(pts, p.fill(1, 0.7), true);
    p.box(58, 98, 44, 10, 4, p.grey);
  },
  lichterkette: (p) => {
    row(2, (j) => {
      const at = (x: number) => 26 + j * 42 + 18 * Math.sin((Math.PI * (x - 10)) / 140);
      p.path(Array.from({ length: 15 }, (_, i) => [10 + i * 10, at(10 + i * 10)] as const));
      row(6, (i) => p.oval(22 + i * 23, at(22 + i * 23) + 9, 5, 8, p.fill((i + j) % 5, 0.75)));
    });
  },
  taster: (p) => {
    p.oval(80, 84, 56, 24, p.grey);
    p.box(44, 52, 72, 30, 10, p.fill(1, 0.7));
    p.oval(80, 52, 36, 16, p.fill(1, 0.85));
  },
  nachtlicht: (p) => {
    p.oval(80, 50, 36, 34, p.fill(3, 0.6));
    p.path([
      [58, 78],
      [62, 100],
      [98, 100],
      [102, 78],
    ]);
    p.box(56, 98, 48, 10, 4, p.grey);
  },
  drehregler: (p) => {
    p.disc(80, 62, 42, p.grey);
    p.disc(80, 62, 28, p.fill(0, 0.4));
    p.path([
      [80, 62],
      [98, 40],
    ]);
    row(9, (i) => {
      const a = (-225 + i * 33.75) * (Math.PI / 180);
      p.path([
        [80 + 46 * Math.cos(a), 62 + 46 * Math.sin(a)],
        [80 + 52 * Math.cos(a), 62 + 52 * Math.sin(a)],
      ]);
    });
  },
  bewegungsmelder: (p) => {
    p.box(56, 16, 48, 26, 6, p.grey);
    p.disc(80, 56, 24, p.fill(0, 0.2));
    row(3, (i) =>
      p.path([
        [60 + i * 20, 86],
        [48 + i * 32, 110],
      ]),
    );
  },
  fenster: (p) => {
    p.box(30, 14, 100, 92, 3, p.grey);
    p.box(36, 20, 44, 80, 2, p.fill(0, 0.3));
    // Rechter Flügel steht offen
    p.path(
      [
        [80, 20],
        [118, 8],
        [118, 112],
        [80, 100],
      ],
      p.fill(0, 0.2),
      true,
    );
  },
  bodenfeuchte: (p) => {
    p.path(
      [
        [44, 66],
        [116, 66],
        [106, 112],
        [54, 112],
      ],
      p.fill(3, 0.6),
      true,
    );
    p.oval(66, 34, 9, 18, p.fill(2, 0.6));
    p.oval(84, 40, 8, 15, p.fill(2, 0.6));
    p.path([
      [74, 66],
      [72, 46],
    ]);
    p.box(98, 28, 10, 52, 2, p.fill(0, 0.6));
    p.path([
      [103, 28],
      [120, 12],
      [150, 12],
    ]);
  },
  wetterstation: (p) => {
    p.path([
      [80, 112],
      [80, 30],
    ]);
    row(4, (i) => p.oval(80, 62 + i * 9, 20, 5, p.grey));
    p.path([
      [48, 28],
      [112, 28],
    ]);
    p.disc(46, 28, 8, p.fill(1, 0.6));
    p.disc(114, 28, 8, p.fill(1, 0.6));
    p.disc(80, 20, 8, p.fill(1, 0.6));
  },
  servo: (p) => {
    p.box(46, 46, 60, 50, 4, p.fill(0, 0.5));
    p.box(34, 58, 84, 10, 2, p.fill(0, 0.3));
    p.disc(66, 40, 11, p.grey);
    p.box(28, 28, 60, 9, 4, p.grey);
    row(3, (i) =>
      p.path([
        [106, 78 + i * 5],
        [146, 88 + i * 5],
      ]),
    );
  },
  ventilator: (p) => {
    p.disc(80, 48, 40, p.grey);
    row(4, (i) => {
      const a = (i * Math.PI) / 2 + 0.4;
      p.oval(80 + 19 * Math.cos(a), 48 + 19 * Math.sin(a), 12, 12, p.fill(0, 0.5));
    });
    p.disc(80, 48, 6, p.fill(3, 0.8));
    p.box(75, 88, 10, 18, 1, p.grey);
    p.oval(80, 109, 28, 6, p.grey);
  },
  heizluefter: (p) => {
    p.box(42, 14, 76, 90, 8, p.grey);
    p.box(50, 24, 60, 52, 4, p.fill(1, 0.35));
    row(5, (i) =>
      p.path([
        [54, 32 + i * 9],
        [106, 32 + i * 9],
      ]),
    );
    p.disc(66, 90, 6, p.fill(3, 0.6));
    p.disc(94, 90, 6, p.fill(0, 0.6));
  },
  led: (p) => {
    p.path([
      [70, 70],
      [70, 114],
    ]);
    p.path([
      [90, 70],
      [90, 106],
    ]);
    p.box(58, 26, 44, 44, 20, p.fill(1, 0.7));
    p.box(54, 62, 52, 10, 3, p.fill(1, 0.85));
  },
  netzrouter: (p) => {
    row(2, (i) => p.box(44 + i * 66, 16, 6, 52, 3, p.grey));
    p.box(24, 64, 112, 34, 6, p.fill(0, 0.3));
    row(5, (i) => p.disc(42 + i * 14, 81, 3, p.fill(2, 0.9)));
  },
  batterie: (p) => {
    p.box(56, 24, 48, 86, 5, p.grey);
    p.box(56, 24, 48, 30, 5, p.fill(3, 0.8));
    p.box(70, 14, 20, 10, 2, p.grey);
  },
  gluehlampe: (p) => {
    p.disc(80, 46, 32, p.fill(3, 0.5));
    p.path([
      [70, 76],
      [74, 48],
      [80, 56],
      [86, 48],
      [90, 76],
    ]);
    p.box(66, 76, 28, 24, 3, p.grey);
    p.path([
      [66, 88],
      [94, 88],
    ]);
  },
  hausheizung: (p) => {
    row(8, (i) => p.box(28 + i * 13, 26, 10, 72, 4, p.grey));
    p.path([
      [22, 88],
      [138, 88],
    ]);
    p.disc(140, 34, 9, p.fill(1, 0.6));
  },
  server: (p) => {
    p.box(46, 6, 68, 108, 3, p.grey);
    row(6, (i) => {
      p.box(52, 13 + i * 16, 56, 12, 1, p.fill(0, 0.2));
      p.disc(100, 19 + i * 16, 2, p.fill(2, 0.9));
    });
  },
  kuehlschrank: (p) => {
    p.box(52, 8, 56, 106, 6, p.grey);
    p.path([
      [52, 46],
      [108, 46],
    ]);
    p.path([
      [60, 22],
      [60, 36],
    ]);
    p.path([
      [60, 56],
      [60, 78],
    ]);
  },
  schalter: (p) => {
    p.box(50, 16, 60, 90, 8, p.grey);
    p.box(66, 32, 28, 56, 6, p.fill(0, 0.3));
    p.path([
      [66, 60],
      [94, 60],
    ]);
    p.disc(80, 46, 4);
  },
  thermometer: (p) => {
    p.box(72, 8, 16, 82, 8, p.grey);
    p.box(77, 44, 6, 50, 3, p.fill(1));
    p.disc(80, 98, 13, p.fill(1));
    row(6, (i) =>
      p.path([
        [92, 20 + i * 11],
        [i % 2 ? 98 : 104, 20 + i * 11],
      ]),
    );
  },
  stoppuhr: (p) => {
    p.box(74, 6, 12, 12, 2, p.grey);
    p.disc(80, 66, 46, p.fill(0, 0.2));
    p.path([
      [80, 66],
      [102, 40],
    ]);
    p.disc(80, 66, 4, p.fill(1));
  },
  handy: (p) => {
    p.box(50, 6, 60, 108, 10, p.grey);
    p.box(55, 16, 50, 84, 3, p.fill(0, 0.3));
    p.disc(80, 107, 3);
  },
  waschmaschine: (p) => {
    p.box(36, 8, 88, 106, 5, p.grey);
    p.path([
      [36, 30],
      [124, 30],
    ]);
    p.disc(110, 19, 6, p.fill(0, 0.4));
    p.box(44, 14, 30, 10, 2);
    p.disc(80, 72, 31, p.fill(0, 0.2));
    p.disc(80, 72, 23, p.fill(0, 0.45));
    p.path([
      [60, 76],
      [70, 70],
      [80, 78],
      [90, 70],
      [100, 76],
    ]);
  },
  fernbedienung: (p) => {
    p.box(58, 6, 44, 108, 9, p.grey);
    p.disc(80, 22, 7, p.fill(1));
    row(9, (i) => p.disc(68 + (i % 3) * 12, 44 + Math.floor(i / 3) * 14, 4, p.fill(0)));
    p.box(68, 90, 24, 12, 5, p.fill(2));
  },
  steckbrett: (p) => {
    p.box(16, 30, 128, 66, 4, p.grey);
    p.box(56, 52, 48, 22, 2, p.fill(0, 0.6));
    for (let x = 26; x < 140; x += 12) for (const y of [38, 88]) p.disc(x, y, 2, p.fill(0, 0.8));
    p.disc(122, 62, 9, p.fill(1, 0.8));
  },
  roboter: (p) => {
    p.box(34, 40, 92, 52, 22, p.grey);
    p.disc(36, 80, 14, p.fill(0, 0.6));
    p.disc(124, 80, 14, p.fill(0, 0.6));
    p.disc(66, 60, 6, p.fill(4, 0.9));
    p.disc(94, 60, 6, p.fill(4, 0.9));
  },
};
