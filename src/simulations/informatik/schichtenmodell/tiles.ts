/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „schichtenmodell“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Schichten, Köpfe, Pfeile und Zahlen
 * sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  umschlag: 'briefumschlag.webp',
  paket: 'paket.webp',
  lieferwagen: 'lieferwagen.webp',
  einschreiben: 'einschreiben.webp',
  postkarte: 'postkarte.webp',
  matroschka: 'matroschka.webp',
  dosentelefon: 'dosentelefon.webp',
  megafon: 'megafon.webp',
  headset: 'headset.webp',
  laptop: 'laptop.webp',
  server: 'server.webp',
  router: 'netzrouter.webp',
  briefkaesten: 'briefkaesten.webp',
  hausnummern: 'hausnummern.webp',
  puzzle: 'puzzle.webp',
  stoppuhr: 'stoppuhr.webp',
  sortierfach: 'sortierfaecher.webp',
  telefonbuch: 'telefonbuch.webp',
  briefwaage: 'briefwaage.webp',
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
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 8) / img.naturalHeight);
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

/**
 * Kachel nur, wenn genug Platz ist (mindestens `minH`); gibt die Höhe mit
 * Abstand zurück, sonst 0.
 */
export function maybeTile(v: View, r: Rect, key: ImageKey, caption = '', minH = 70): number {
  if (r.h < minH || r.w < 100) return 0;
  drawTile(v, r, key, caption);
  return r.h + 8;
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

const envelope = (p: Pen, x: number, y: number, w: number, h: number, i: number): void => {
  p.box(x, y, w, h, 3, p.fill(i, 0.25));
  p.path([
    [x, y],
    [x + w / 2, y + h * 0.55],
    [x + w, y],
  ]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  umschlag: (p) => {
    envelope(p, 26, 30, 108, 70, 0);
    p.box(112, 76, 16, 16, 1, p.fill(1, 0.5));
  },
  paket: (p) => {
    p.box(28, 34, 104, 68, 3, p.fill(3, 0.35));
    p.path(
      [
        [28, 34],
        [44, 18],
        [116, 18],
        [132, 34],
      ],
      p.fill(3, 0.2),
    );
    p.box(70, 34, 20, 68, 0, p.fill(3, 0.45));
  },
  lieferwagen: (p) => {
    p.box(12, 30, 90, 62, 4, p.fill(0, 0.35));
    p.path(
      [
        [102, 48],
        [128, 48],
        [148, 70],
        [148, 92],
        [102, 92],
      ],
      p.fill(0, 0.2),
      true,
    );
    p.box(110, 54, 18, 16, 2, p.grey);
    p.disc(40, 96, 11, p.grey);
    p.disc(124, 96, 11, p.grey);
    p.box(40, 48, 34, 24, 2, p.fill(3, 0.5));
  },
  einschreiben: (p) => {
    envelope(p, 14, 26, 90, 60, 2);
    p.box(92, 54, 54, 46, 3, p.fill(3, 0.3));
    for (const y of [66, 76]) p.path([[100, y], [138, y]]);
    p.path([[100, 90], [110, 84], [118, 92], [132, 82]]);
  },
  postkarte: (p) => {
    p.box(18, 24, 124, 76, 4, p.fill(3, 0.2));
    p.path([[82, 34], [82, 90]]);
    for (const y of [50, 62, 74]) p.path([[30, y], [70, y]]);
    for (const y of [68, 80]) p.path([[92, y], [130, y]]);
    p.box(112, 34, 20, 20, 1, p.fill(1, 0.45));
  },
  matroschka: (p) => {
    for (const [x, h, i] of [
      [38, 88, 1],
      [86, 68, 0],
      [126, 50, 2],
    ] as const) {
      const base = 106;
      const w = h * 0.55;
      p.disc(x, base - h + w * 0.36, w * 0.36, p.fill(i, 0.45));
      p.box(x - w / 2, base - h * 0.6, w, h * 0.6, w * 0.45, p.fill(i, 0.3));
    }
  },
  dosentelefon: (p) => {
    p.box(12, 34, 34, 44, 4, p.fill(0, 0.35));
    p.box(114, 44, 34, 44, 4, p.fill(2, 0.35));
    p.path([
      [46, 56],
      [80, 62],
      [114, 66],
    ]);
  },
  megafon: (p) => {
    p.path(
      [
        [42, 48],
        [104, 20],
        [104, 100],
        [42, 72],
      ],
      p.fill(3, 0.45),
      true,
    );
    p.box(24, 48, 20, 24, 3, p.grey);
    p.path([[46, 72], [56, 104], [70, 104], [62, 78]], p.grey, true);
    for (const r of [16, 28]) {
      p.g.beginPath();
      p.g.arc(108, 60, r, -0.8, 0.8);
      p.g.stroke();
    }
  },
  headset: (p) => {
    p.g.beginPath();
    p.g.arc(80, 60, 40, Math.PI, 0);
    p.g.stroke();
    p.box(32, 56, 18, 34, 8, p.fill(0, 0.45));
    p.box(110, 56, 18, 34, 8, p.fill(0, 0.45));
    p.path([[41, 90], [48, 104], [74, 104]]);
    p.box(74, 98, 14, 12, 4, p.fill(1, 0.45));
  },
  laptop: (p) => {
    p.box(34, 24, 92, 60, 4, p.grey);
    p.box(42, 32, 76, 44, 2, p.fill(0, 0.2));
    p.path([[20, 96], [34, 84], [126, 84], [140, 96]], p.grey, true);
  },
  server: (p) => {
    for (const y of [18, 48, 78]) {
      p.box(40, y, 80, 26, 3, p.grey);
      p.disc(52, y + 13, 3, p.fill(2, 0.8));
      p.path([[66, y + 13], [108, y + 13]]);
    }
  },
  router: (p) => {
    p.box(24, 56, 112, 36, 8, p.fill(0, 0.25));
    for (let i = 0; i < 4; i++) p.disc(46 + i * 20, 74, 4, p.fill(2, 0.8));
    p.path([[46, 56], [34, 24]]);
    p.path([[114, 56], [126, 24]]);
  },
  briefkaesten: (p) => {
    for (let i = 0; i < 6; i++) {
      const x = 22 + (i % 3) * 40;
      const y = 24 + Math.floor(i / 3) * 40;
      p.box(x, y, 34, 34, 3, p.fill(i % 2 ? 0 : 3, 0.25));
      p.path([[x + 7, y + 12], [x + 27, y + 12]]);
    }
  },
  hausnummern: (p) => {
    for (let i = 0; i < 3; i++) {
      const x = 12 + i * 48;
      p.path(
        [
          [x - 4, 46],
          [x + 20, 22],
          [x + 44, 46],
        ],
        p.fill(1, 0.35),
        true,
      );
      p.box(x, 46, 40, 56, 1, p.fill([3, 0, 2][i]!, 0.25));
      p.label(String(4 + i * 2), x + 20, 66, 15);
    }
  },
  puzzle: (p) => {
    for (const [x, y, i] of [
      [30, 18, 0],
      [82, 18, 2],
      [30, 64, 3],
      [94, 72, 4],
    ] as const) {
      p.box(x, y, 46, 40, 4, p.fill(i, 0.35));
      p.disc(x + (i === 0 || i === 3 ? 48 : 23), y + (i === 0 || i === 3 ? 20 : 42), 6, p.fill(i, 0.6));
    }
  },
  stoppuhr: (p) => {
    p.box(72, 8, 16, 14, 3, p.grey);
    p.disc(80, 68, 46, p.grey);
    p.disc(80, 68, 36, p.fill(0, 0.15));
    p.path([[80, 68], [80, 42]]);
    p.path([[80, 68], [98, 78]]);
  },
  sortierfach: (p) => {
    p.box(20, 14, 120, 92, 3, p.grey);
    for (let i = 0; i < 9; i++) {
      const x = 26 + (i % 3) * 38;
      const y = 20 + Math.floor(i / 3) * 28;
      p.box(x, y, 32, 24, 1);
      if (i % 4 !== 3) p.box(x + 4, y + 12, 24, 10, 1, p.fill([0, 2, 3][i % 3]!, 0.45));
    }
  },
  telefonbuch: (p) => {
    p.box(20, 22, 58, 78, 3, p.fill(3, 0.2));
    p.box(82, 22, 58, 78, 3, p.fill(3, 0.2));
    for (let i = 0; i < 5; i++) {
      p.path([[30, 38 + i * 12], [68, 38 + i * 12]]);
      p.path([[92, 38 + i * 12], [130, 38 + i * 12]]);
    }
  },
  briefwaage: (p) => {
    envelope(p, 46, 24, 68, 34, 0);
    p.box(38, 60, 84, 8, 2, p.grey);
    p.box(30, 70, 100, 34, 6, p.fill(2, 0.2));
    p.box(56, 78, 48, 18, 3, p.grey);
    p.label('g', 80, 88, 13);
  },
};
