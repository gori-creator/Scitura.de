/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  lampeAn: 'lampe-an.webp',
  lampeAus: 'lampe-aus.webp',
  schirm: 'regenschirm.webp',
  schirmZu: 'regenschirm-zu.webp',
  rucksack: 'rucksack.webp',
  stimmzettel: 'stimmkarten.webp',
  sirene: 'sirene.webp',
  tuer: 'haustuer.webp',
  tomateReif: 'tomate-reif.webp',
  tomateGruen: 'tomate-gruen.webp',
  giesskanne: 'giesskanne.webp',
  pflanze: 'topfpflanze.webp',
  schalter: 'kippschalter.webp',
  dimmer: 'dimmer.webp',
  rampe: 'rampe.webp',
  waage: 'balkenwaage.webp',
  nervenzelle: 'nervenzelle.webp',
  zaun: 'zaun.webp',
  treppenlicht: 'zwei-lichtschalter.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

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
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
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
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: [number, number][], f?: string, close?: boolean) => void;
  label: (s: string, x: number, y: number, size?: number) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
  ink: string;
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
    label: (t, x, y, size = 14) => {
      g.fillStyle = th.text;
      g.font = `700 ${size}px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    },
    fill: (i, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
    ink: withAlpha(th.text, 0.65),
  });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken                                                      */
/* ------------------------------------------------------------------ */

/** Ellipse auf der Kachel. */
function oval(p: Pen, x: number, y: number, rx: number, ry: number, f: string, turn = 0): void {
  p.g.beginPath();
  p.g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  p.g.fillStyle = f;
  p.g.fill();
  p.g.stroke();
}
const lamp =
  (on: boolean) =>
  (p: Pen): void => {
    const f = on ? p.fill(3, 0.6) : p.grey;
    p.g.beginPath();
    p.g.arc(80, 50, 28, Math.PI * 0.8, Math.PI * 2.2);
    p.g.lineTo(92, 84);
    p.g.lineTo(68, 84);
    p.g.closePath();
    p.g.fillStyle = f;
    p.g.fill();
    p.g.stroke();
    p.box(68, 86, 24, 7, 2, p.grey);
    p.box(70, 95, 20, 7, 2, p.grey);
    p.path([
      [72, 82],
      [74, 56],
      [80, 64],
      [86, 56],
      [88, 82],
    ]);
    if (on)
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.95 + i * 0.1833);
        p.path([
          [80 + 36 * Math.cos(a), 50 + 36 * Math.sin(a)],
          [80 + 46 * Math.cos(a), 50 + 46 * Math.sin(a)],
        ]);
      }
  };
const tomato =
  (color: number) =>
  (p: Pen): void => {
    oval(p, 80, 68, 42, 36, p.fill(color, 0.5));
    p.path(
      [
        [80, 36],
        [62, 32],
        [72, 42],
        [66, 50],
        [80, 44],
        [94, 50],
        [88, 42],
        [98, 32],
      ],
      p.fill(2, 0.6),
      true,
    );
    p.path([
      [80, 36],
      [84, 20],
    ]);
  };
const switchBox = (p: Pen, x: number, up: boolean): void => {
  p.box(x - 24, 28, 48, 64, 6, p.grey);
  p.box(x - 12, 40, 24, 40, 3, p.fill(0, 0.2));
  p.box(x - 12, up ? 40 : 60, 24, 20, 3, p.fill(0, 0.55));
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  lampeAn: lamp(true),
  lampeAus: lamp(false),
  schirm: (p) => {
    p.g.beginPath();
    p.g.arc(80, 62, 48, Math.PI, 0);
    p.g.quadraticCurveTo(116, 50, 104, 62);
    p.g.quadraticCurveTo(92, 50, 80, 62);
    p.g.quadraticCurveTo(68, 50, 56, 62);
    p.g.quadraticCurveTo(44, 50, 32, 62);
    p.g.fillStyle = p.fill(0, 0.45);
    p.g.fill();
    p.g.stroke();
    p.path([
      [80, 14],
      [80, 98],
      [76, 104],
      [70, 104],
      [66, 98],
    ]);
  },
  schirmZu: (p) => {
    p.path(
      [
        [80, 14],
        [92, 34],
        [84, 86],
        [76, 86],
        [68, 34],
      ],
      p.fill(0, 0.45),
      true,
    );
    p.path([
      [80, 86],
      [80, 102],
      [74, 108],
      [68, 102],
    ]);
    p.path([
      [70, 54],
      [90, 54],
    ]);
  },
  rucksack: (p) => {
    p.box(44, 26, 72, 80, 18, p.fill(2, 0.4));
    p.box(54, 62, 52, 36, 8, p.fill(2, 0.6));
    p.path([
      [68, 26],
      [70, 14],
      [90, 14],
      [92, 26],
    ]);
    p.path([
      [54, 76],
      [106, 76],
    ]);
  },
  stimmzettel: (p) => {
    [
      [28, 2],
      [64, 2],
      [100, 1],
    ].forEach(([x, c], i) => {
      p.box(x!, 34, 32, 48, 4, p.fill(c!, 0.4));
      p.box(x! + 13, 82, 6, 26, 1, p.grey);
      p.path(
        i < 2
          ? [
              [x! + 8, 58],
              [x! + 14, 66],
              [x! + 25, 48],
            ]
          : [
              [x! + 9, 50],
              [x! + 23, 66],
            ],
      );
      if (i === 2)
        p.path([
          [x! + 23, 50],
          [x! + 9, 66],
        ]);
    });
  },
  sirene: (p) => {
    p.box(46, 84, 68, 18, 4, p.grey);
    p.g.beginPath();
    p.g.arc(80, 60, 24, Math.PI, 0);
    p.g.lineTo(104, 84);
    p.g.lineTo(56, 84);
    p.g.closePath();
    p.g.fillStyle = p.fill(1, 0.55);
    p.g.fill();
    p.g.stroke();
    for (const [a, b, c, d] of [
      [40, 52, 26, 46],
      [120, 52, 134, 46],
      [56, 30, 48, 18],
      [104, 30, 112, 18],
      [80, 26, 80, 12],
    ] as const)
      p.path([
        [a, b],
        [c, d],
      ]);
  },
  tuer: (p) => {
    p.box(44, 12, 72, 98, 3, p.grey);
    p.box(52, 20, 56, 90, 2, p.fill(3, 0.4));
    p.box(60, 28, 40, 30, 2, p.fill(0, 0.3));
    p.disc(100, 72, 3.5, p.ink);
  },
  tomateReif: tomato(1),
  tomateGruen: tomato(2),
  giesskanne: (p) => {
    p.path(
      [
        [64, 46],
        [118, 46],
        [122, 102],
        [60, 102],
      ],
      p.fill(0, 0.45),
      true,
    );
    p.path(
      [
        [62, 80],
        [26, 44],
        [34, 38],
        [64, 62],
      ],
      p.fill(0, 0.45),
      true,
    );
    p.path([
      [22, 50],
      [40, 32],
    ]);
    p.g.beginPath();
    p.g.ellipse(122, 66, 20, 26, 0, -Math.PI * 0.6, Math.PI * 0.55);
    p.g.stroke();
    for (const [x, y] of [
      [20, 62],
      [14, 74],
      [26, 76],
    ] as const)
      p.disc(x, y, 2, p.fill(0, 0.6));
  },
  pflanze: (p) => {
    p.path([
      [80, 78],
      [80, 34],
    ]);
    oval(p, 62, 50, 20, 9, p.fill(2, 0.5), 0.5);
    oval(p, 98, 44, 20, 9, p.fill(2, 0.5), -0.5);
    oval(p, 80, 26, 9, 17, p.fill(2, 0.5));
    p.path(
      [
        [54, 78],
        [106, 78],
        [98, 110],
        [62, 110],
      ],
      p.fill(3, 0.5),
      true,
    );
  },
  schalter: (p) => switchBox(p, 80, true),
  dimmer: (p) => {
    p.box(40, 18, 80, 84, 8, p.grey);
    p.disc(80, 60, 28, p.fill(0, 0.3));
    p.path([
      [80, 60],
      [98, 42],
    ]);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.8 + i * 0.2333);
      p.disc(80 + 35 * Math.cos(a), 60 + 35 * Math.sin(a), 1.6, p.ink);
    }
  },
  rampe: (p) => {
    p.path(
      [
        [14, 96],
        [72, 96],
        [146, 30],
        [146, 104],
        [14, 104],
      ],
      p.fill(3, 0.4),
      true,
    );
    p.disc(104, 54, 11, p.fill(0, 0.5));
  },
  waage: (p) => {
    p.path([
      [80, 24],
      [80, 104],
    ]);
    p.box(56, 102, 48, 6, 2, p.grey);
    p.path([
      [30, 44],
      [130, 28],
    ]);
    for (const [x, y] of [
      [30, 44],
      [130, 28],
    ] as const) {
      p.path([
        [x - 16, y + 30],
        [x, y],
        [x + 16, y + 30],
      ]);
      p.path(
        [
          [x - 20, y + 30],
          [x + 20, y + 30],
          [x + 10, y + 40],
          [x - 10, y + 40],
        ],
        p.fill(3, 0.5),
        true,
      );
    }
  },
  nervenzelle: (p) => {
    const f = p.fill(4, 0.4);
    for (const [a, b, c, d] of [
      [44, 50, 16, 22],
      [42, 60, 10, 60],
      [46, 70, 20, 100],
      [60, 38, 58, 10],
      [62, 76, 60, 108],
    ] as const) {
      p.path([
        [a, b],
        [c, d],
      ]);
      p.path([
        [(a + c) / 2, (b + d) / 2],
        [c + 10, d + (d > 60 ? -12 : 12)],
      ]);
    }
    p.path([
      [76, 58],
      [132, 62],
      [148, 44],
    ]);
    p.path([
      [132, 62],
      [150, 66],
    ]);
    p.path([
      [132, 62],
      [146, 84],
    ]);
    for (const x of [86, 102, 118]) p.box(x, 54, 11, 12, 5, p.fill(3, 0.4));
    p.disc(58, 57, 21, f);
    p.disc(58, 57, 7, p.fill(4, 0.6));
  },
  zaun: (p) => {
    for (let i = 0; i < 8; i++) {
      const x = 14 + i * 17;
      p.path(
        [
          [x, 98 - i * 3],
          [x, 48 - i * 3],
          [x + 5, 40 - i * 3],
          [x + 10, 48 - i * 3],
          [x + 10, 98 - i * 3],
        ],
        p.fill(3, 0.4),
        true,
      );
    }
    p.path([
      [10, 64],
      [148, 40],
    ]);
    p.path([
      [10, 86],
      [148, 62],
    ]);
  },
  treppenlicht: (p) => {
    switchBox(p, 46, true);
    switchBox(p, 114, false);
    p.path([
      [70, 60],
      [90, 60],
    ]);
  },
};
