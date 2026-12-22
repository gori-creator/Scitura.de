/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  matroschka: 'matroschka.webp',
  teller: 'tellerstapel.webp',
  spiegel: 'spiegel-im-spiegel.webp',
  domino: 'dominosteine.webp',
  bumerang: 'bumerang.webp',
  notizen: 'notizzettel.webp',
  kaninchen: 'kaninchen.webp',
  hanoi: 'hanoi-holzspiel.webp',
  farn: 'farnwedel.webp',
  romanesco: 'romanesco.webp',
  eiskristall: 'eiskristall.webp',
  winterbaum: 'winterbaum.webp',
  dreiecke: 'dreieck-puzzle.webp',
  treppe: 'treppe.webp',
  karussell: 'spieluhr.webp',
  gitter: 'gehwegplatten.webp',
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
      g.arc(x, y, rad, 0, Math.PI * 2);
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

/** Baum aus Strichen (Winterbaum, Farn). */
function branch(p: Pen, x: number, y: number, len: number, dir: number, spread: number, depth: number, shrink = 0.72): void {
  if (!depth) return;
  const [nx, ny] = [x + len * Math.cos(dir), y - len * Math.sin(dir)];
  p.path([
    [x, y],
    [nx, ny],
  ]);
  branch(p, nx, ny, len * shrink, dir + spread, spread, depth - 1, shrink);
  branch(p, nx, ny, len * shrink, dir - spread, spread, depth - 1, shrink);
}
function triangles(p: Pen, x: number, y: number, s: number, depth: number): void {
  const h = s * 0.866;
  if (!depth) {
    p.path(
      [
        [x, y],
        [x + s, y],
        [x + s / 2, y - h],
      ],
      p.fill(4, 0.45),
      true,
    );
    return;
  }
  triangles(p, x, y, s / 2, depth - 1);
  triangles(p, x + s / 2, y, s / 2, depth - 1);
  triangles(p, x + s / 4, y - h / 2, s / 2, depth - 1);
}

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  matroschka: (p) => {
    [
      [34, 1],
      [80, 0.76],
      [115, 0.55],
      [140, 0.36],
    ].forEach(([x, s], i) => {
      p.oval(x!, 104 - 32 * s!, 24 * s!, 32 * s!, p.fill([1, 3, 2, 0][i]!));
      p.disc(x!, 104 - 70 * s!, 17 * s!, p.fill([1, 3, 2, 0][i]!, 0.25));
    });
  },
  teller: (p) => {
    for (let i = 0; i < 6; i++) p.oval(80, 100 - i * 13, 56, 13, p.grey);
    p.oval(80, 34, 34, 7);
  },
  spiegel: (p) => {
    let [x, y, w, h] = [12, 8, 136, 104];
    for (let i = 0; i < 6; i++) {
      p.box(x, y, w, h, 3, p.fill(i % 2 ? 3 : 0, 0.14));
      x += w * 0.13;
      y += h * 0.1;
      w *= 0.72;
      h *= 0.72;
    }
  },
  domino: (p) => {
    for (let i = 0; i < 7; i++) {
      const lean = Math.max(0, 26 - i * 7);
      const x = 14 + i * 19;
      p.path(
        [
          [x, 104],
          [x + 10, 104],
          [x + 10 + lean, 48 + lean * 0.4],
          [x + lean, 48 + lean * 0.4],
        ],
        p.fill(i % 2 ? 0 : 1, 0.35),
        true,
      );
    }
  },
  bumerang: (p) =>
    p.path(
      [
        [24, 96],
        [38, 104],
        [84, 50],
        [132, 98],
        [144, 88],
        [92, 22],
        [78, 22],
      ],
      p.fill(3, 0.5),
      true,
    ),
  notizen: (p) => {
    p.box(26, 18, 52, 52, 2, p.fill(3, 0.45));
    p.box(84, 30, 52, 52, 2, p.fill(2, 0.4));
    p.box(50, 58, 52, 52, 2, p.fill(0, 0.3));
    for (const y of [74, 84, 94])
      p.path([
        [58, y],
        [92, y],
      ]);
  },
  kaninchen: (p) => {
    for (const [x, s] of [
      [46, 1],
      [112, 0.8],
    ] as const) {
      p.oval(x - 7 * s, 40, 5 * s, 24 * s, p.fill(1, 0.2));
      p.oval(x + 7 * s, 40, 5 * s, 24 * s, p.fill(1, 0.2));
      p.oval(x, 88, 26 * s, 22 * s, p.grey);
      p.disc(x, 66, 16 * s, p.grey);
      p.disc(x - 6 * s, 64, 1.5);
      p.disc(x + 6 * s, 64, 1.5);
    }
  },
  hanoi: (p) => {
    p.box(8, 98, 144, 10, 3, p.fill(3, 0.4));
    for (const x of [36, 80, 124]) p.box(x - 3, 34, 6, 64, 2, p.fill(3, 0.4));
    [44, 34, 24, 14].forEach((w, i) => p.box(36 - w / 2, 86 - i * 12, w, 12, 5, p.fill([0, 2, 1, 4][i]!, 0.6)));
  },
  farn: (p) => {
    p.path([
      [80, 114],
      [80, 8],
    ]);
    for (let i = 0; i < 9; i++) {
      const y = 102 - i * 11;
      const l = 52 - i * 5.2;
      for (const d of [-1, 1]) {
        p.path([
          [80, y],
          [80 + d * l, y - l * 0.35],
        ]);
        for (let k = 1; k < 5; k++) {
          const [x, yy] = [80 + (d * l * k) / 5, y - (l * 0.35 * k) / 5];
          p.path([
            [x, yy],
            [x + d * 2, yy - 5 * (1 - k / 7)],
          ]);
        }
      }
    }
  },
  romanesco: (p) => {
    p.oval(80, 72, 60, 40, p.fill(2, 0.2));
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4;
      const d = 9.5 * Math.sqrt(i);
      p.disc(80 + d * Math.cos(a) * 1.05, 62 + d * Math.sin(a) * 0.66, 5 + i * 0.12, p.fill(2, 0.5));
    }
  },
  eiskristall: (p) => {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const at = (d: number, off = 0): [number, number] => [80 + d * Math.cos(a) - off * Math.sin(a), 60 + d * Math.sin(a) + off * Math.cos(a)];
      p.path([at(0), at(52)]);
      for (const d of [18, 32]) {
        p.path([at(d + 12, 12), at(d), at(d + 12, -12)]);
      }
    }
  },
  winterbaum: (p) => branch(p, 80, 116, 32, Math.PI / 2, 0.45, 6),
  dreiecke: (p) => triangles(p, 22, 110, 116, 3),
  treppe: (p) => {
    const pts: [number, number][] = [[14, 106]];
    for (let i = 0; i < 6; i++) pts.push([14 + i * 22, 106 - (i + 1) * 15], [14 + (i + 1) * 22, 106 - (i + 1) * 15]);
    pts.push([146, 106]);
    p.path(pts, p.grey, true);
  },
  karussell: (p) => {
    p.box(30, 66, 100, 42, 6, p.fill(3, 0.4));
    p.oval(80, 66, 50, 14, p.fill(3, 0.25));
    p.box(56, 40, 48, 20, 8, p.grey);
    for (const x of [64, 74, 84, 94]) p.disc(x, 50, 1.5);
    p.path([
      [130, 86],
      [146, 86],
      [146, 72],
    ]);
  },
  gitter: (p) => {
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) p.box(20 + i * 31, 14 + k * 31, 29, 29, 2, p.grey);
    p.path([
      [20, 106],
      [82, 106],
      [82, 45],
      [144, 45],
      [144, 14],
    ]);
  },
};
