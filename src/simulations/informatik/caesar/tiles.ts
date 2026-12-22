/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „caesar“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Scheibe, Alphabete
 * und Texte der Ansichten sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  scheibe: 'chiffrierscheibe.webp',
  brief: 'brief-siegel.webp',
  tafel: 'wachstafel.webp',
  zettel: 'zettel.webp',
  schloss: 'zahlenschloss.webp',
  bund: 'schluesselbund.webp',
  lupe: 'lupe-geheimtext.webp',
  buchstaben: 'buchstabensteine.webp',
  rechner: 'rechenzentrum.webp',
  plan: 'schloss-bauplan.webp',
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
  });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken                                                      */
/* ------------------------------------------------------------------ */

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  scheibe: (p) => {
    p.disc(80, 60, 54, p.fill(0, 0.2));
    p.disc(80, 60, 38, p.fill(3, 0.3));
    p.disc(80, 60, 22, p.grey);
    [...'ABCDEFGHIJKL'].forEach((c, i) => {
      const a = (i * Math.PI) / 6 - Math.PI / 2;
      p.label(c, 80 + 46 * Math.cos(a), 60 + 46 * Math.sin(a), 11);
      p.label('DEFGHIJKLABC'[i]!, 80 + 30 * Math.cos(a), 60 + 30 * Math.sin(a), 10);
    });
    p.disc(80, 60, 4, p.fill(1, 0.7));
  },
  brief: (p) => {
    p.box(18, 26, 124, 76, 4, p.fill(3, 0.16));
    p.path([
      [18, 28],
      [80, 74],
      [142, 28],
    ]);
    p.path([
      [18, 100],
      [62, 62],
    ]);
    p.path([
      [142, 100],
      [98, 62],
    ]);
    p.disc(80, 72, 15, p.fill(1, 0.75));
    p.disc(80, 72, 9);
  },
  tafel: (p) => {
    p.box(14, 22, 62, 80, 4, p.fill(3, 0.5));
    p.box(84, 22, 62, 80, 4, p.fill(3, 0.5));
    p.box(21, 30, 48, 64, 2, p.grey);
    p.box(91, 30, 48, 64, 2, p.grey);
    ['YHQL', 'YLGL', 'YLFL'].forEach((w, i) => p.label(w, 45, 44 + i * 18, 13));
    p.path([
      [100, 84],
      [130, 40],
    ]);
    p.path([
      [97, 90],
      [100, 84],
      [103, 86],
    ]);
  },
  zettel: (p) => {
    p.path(
      [
        [26, 30],
        [112, 18],
        [134, 88],
        [48, 104],
      ],
      p.fill(3, 0.14),
      true,
    );
    p.path([
      [69, 24],
      [91, 96],
    ]);
    p.path([
      [37, 66],
      [123, 53],
    ]);
    p.label('WUHIIHQ', 80, 44, 13);
    p.label('XP DFKW', 88, 76, 13);
  },
  schloss: (p) => {
    p.g.save();
    p.g.lineWidth = 8;
    p.g.beginPath();
    p.g.arc(80, 46, 26, Math.PI, 0);
    p.g.stroke();
    p.g.restore();
    p.box(36, 46, 88, 62, 8, p.fill(0, 0.3));
    [...'4711'].forEach((c, i) => {
      p.box(44 + i * 19, 62, 16, 30, 3, p.grey);
      p.label(c, 52 + i * 19, 78, 15);
    });
  },
  bund: (p) => {
    p.g.save();
    p.g.lineWidth = 5;
    p.disc(80, 34, 22);
    p.g.restore();
    for (let i = 0; i < 7; i++) {
      const a = 0.35 + (i * (Math.PI - 0.7)) / 6;
      const [dx, dy] = [Math.cos(a), Math.sin(a)];
      const [x, y] = [80 + 24 * dx, 34 + 24 * dy];
      p.g.save();
      p.g.lineWidth = 5;
      p.g.strokeStyle = p.fill(i % 2 ? 3 : 0, 0.75);
      p.path([
        [x, y],
        [x + 44 * dx, y + 44 * dy],
      ]);
      p.path([
        [x + 36 * dx, y + 36 * dy],
        [x + 36 * dx - 9 * dy, y + 36 * dy + 9 * dx],
      ]);
      p.g.restore();
      p.disc(x + 6 * dx, y + 6 * dy, 7, p.fill(i % 2 ? 3 : 0, 0.4));
    }
  },
  lupe: (p) => {
    p.box(16, 14, 104, 92, 3, p.grey);
    ['HVLVW', 'DEHQG', 'HLQHU'].forEach((w, i) => p.label(w, 62, 34 + i * 24, 16));
    p.disc(92, 60, 28, p.fill(0, 0.22));
    p.label('E', 92, 61, 30);
    p.g.save();
    p.g.lineWidth = 9;
    p.path([
      [113, 82],
      [142, 110],
    ]);
    p.g.restore();
  },
  buchstaben: (p) => {
    const tiles: [string, number, number, number][] = [
      ['Q', 34, 36, -0.2],
      ['E', 78, 30, 0.12],
      ['R', 122, 40, 0.25],
      ['X', 44, 84, 0.15],
      ['A', 90, 80, -0.14],
      ['K', 130, 90, 0.05],
    ];
    tiles.forEach(([c, x, y, a], i) => {
      p.g.save();
      p.g.translate(x, y);
      p.g.rotate(a);
      p.box(-18, -18, 36, 36, 5, p.fill(i % 2 ? 0 : 3, 0.3));
      p.label(c, 0, 1, 22);
      p.g.restore();
    });
  },
  rechner: (p) => {
    for (let i = 0; i < 3; i++) {
      p.box(14 + i * 46, 12, 40, 96, 3, p.fill(0, 0.18));
      for (let k = 0; k < 5; k++) {
        p.box(19 + i * 46, 18 + k * 17, 30, 12, 2, p.grey);
        p.disc(24 + i * 46, 24 + k * 17, 2, p.fill(2, 0.9));
        p.path([
          [31 + i * 46, 24 + k * 17],
          [45 + i * 46, 24 + k * 17],
        ]);
      }
    }
  },
  plan: (p) => {
    p.box(8, 14, 144, 92, 3, p.fill(0, 0.2));
    // Bauplan: Schließzylinder mit Stiften
    p.box(24, 42, 84, 40, 4);
    p.path([
      [24, 64],
      [108, 64],
    ]);
    [36, 50, 64, 78, 92].forEach((x, i) => {
      p.path([
        [x, 42],
        [x, 54 + ((i * 5) % 9)],
      ]);
      p.disc(x, 58 + ((i * 5) % 9), 3, p.fill(3, 0.6));
    });
    p.path([
      [24, 92],
      [108, 92],
    ]);
    p.path([
      [28, 89],
      [24, 92],
      [28, 95],
    ]);
    p.path([
      [104, 89],
      [108, 92],
      [104, 95],
    ]);
    // Schlüssel fehlt: gestrichelt
    p.g.setLineDash([4, 3]);
    p.disc(130, 46, 10);
    p.path([
      [130, 56],
      [130, 88],
      [138, 88],
    ]);
    p.g.setLineDash([]);
    p.label('?', 130, 47, 13);
  },
};
