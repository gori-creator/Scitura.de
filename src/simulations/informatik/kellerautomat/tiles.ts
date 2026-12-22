/**
 * Bilder mit Alltagsbezug zum Stapel (docs/BILDER.md, Abschnitt
 * „kellerautomat“). Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik.
 * Keller, Regeln, Diagramme und Wörter sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  teller: 'tellerstapel.webp',
  untersetzer: 'untersetzer-stapel.webp',
  puppen: 'matroschka.webp',
  muenzen: 'muenzen.webp',
  treppe: 'treppe.webp',
  klotz: 'bausteine.webp',
  karten: 'spielkarten.webp',
  faecher: 'spielkarten-faecher.webp',
  regal: 'buecherregal.webp',
  buch: 'woerterbuch.webp',
  schubfach: 'schubladen.webp',
  kartei: 'karteikasten.webp',
  lupe: 'lupe.webp',
  becher: 'styroporbecher.webp',
  baukasten: 'baukasten.webp',
  kreuz: 'drehkreuz.webp',
  buecher: 'buecherstapel.webp',
  stapelbecher: 'stapelbecher.webp',
  kartons: 'umzugskartons.webp',
  roehre: 'tennisball-roehre.webp',
  pfannkuchen: 'pfannkuchenstapel.webp',
  spiess: 'zettelspiess.webp',
  korb: 'geschirrkorb.webp',
  reifen: 'reifenstapel.webp',
  stuehle: 'stapelstuehle.webp',
  ringe: 'ringpyramide.webp',
  spiegel: 'handspiegel.webp',
  waage: 'balkenwaage.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 16 + 6 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight) * 0.94;
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key);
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
/* Ersatzgrafiken auf einer Fläche von 160 × 120                       */
/* ------------------------------------------------------------------ */

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: [number, number][], f?: string, close?: boolean) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
  label: (s: string, x: number, y: number, size?: number) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  teller: (p) => {
    for (let i = 0; i < 6; i++) p.oval(80, 98 - i * 13, 56, 9, p.grey);
    p.oval(80, 33, 36, 5);
  },
  untersetzer: (p) => {
    for (const [x, d] of [[46, 0], [114, 3]] as const) for (let i = 0; i < 7; i++) p.oval(x + i * d, 100 - i * 11, 28, 6, p.fill(3, 0.5));
  },
  puppen: (p) => {
    for (const [x, s] of [[46, 1], [96, 0.72], [132, 0.48]] as const) {
      p.oval(x, 108 - 34 * s, 24 * s, 34 * s, p.fill(1, 0.45));
      p.disc(x, 108 - 72 * s, 17 * s, p.fill(3, 0.35));
    }
  },
  muenzen: (p) => {
    for (const x of [52, 108]) for (let i = 0; i < 6; i++) p.oval(x, 100 - i * 11, 24, 7, p.fill(x > 80 ? 3 : 0, 0.55));
  },
  treppe: (p) => {
    for (let i = 0; i < 5; i++) p.box(22 + i * 23, 94 - i * 16, 23, 16 + i * 16, 2, p.fill(0, 0.25 + i * 0.1));
  },
  klotz: (p) => {
    for (const [x, y, c] of [[30, 76, 0], [66, 76, 3], [102, 76, 2], [48, 44, 4], [84, 44, 1], [66, 12, 0]] as const) p.box(x, y, 30, 30, 4, p.fill(c, 0.5));
  },
  karten: (p) => {
    for (const [x, y, d] of [[26, 34, 0], [44, 28, 8], [62, 36, -6], [80, 26, 4], [96, 34, -3]] as const)
      p.path([[x + d, y], [x + 38 + d, y + 6], [x + 32, y + 66], [x - 6, y + 60]], p.fill(0, 0.45), true);
  },
  faecher: (p) => {
    for (let i = -2; i <= 2; i++)
      p.path([[80 + i * 8 - 4, 104], [58 + i * 30, 30 + Math.abs(i) * 8], [90 + i * 30, 26 + Math.abs(i) * 8], [80 + i * 8 + 16, 100]], p.fill(0, 0.35 + 0.08 * (i + 2)), true);
  },
  regal: (p) => {
    p.path([[10, 102], [150, 102]]);
    [30, 42, 52, 60, 70, 78, 86].forEach((h, i) => p.box(16 + i * 19, 100 - h, 16, h, 2, p.fill([0, 3, 2, 4, 1, 0, 3][i]!, 0.55)));
  },
  buch: (p) => {
    p.path([[10, 30], [76, 40], [76, 100], [10, 90]], p.grey, true);
    p.path([[150, 30], [84, 40], [84, 100], [150, 90]], p.grey, true);
    for (const y of [52, 66, 80]) {
      p.path([[20, y - 6], [66, y]]);
      p.path([[94, y], [140, y - 6]]);
    }
  },
  schubfach: (p) => {
    p.box(30, 12, 100, 96, 6, p.fill(3, 0.35));
    for (const y of [20, 48, 76]) {
      p.box(40, y, 80, 24, 3, p.grey);
      p.disc(80, y + 12, 4, p.fill(3, 0.9));
    }
  },
  kartei: (p) => {
    p.box(16, 20, 128, 84, 5, p.fill(3, 0.45));
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) p.box(24 + i * 30, 28 + k * 24, 24, 18, 2, p.grey);
  },
  lupe: (p) => {
    p.disc(68, 52, 36, p.fill(0, 0.15));
    p.disc(68, 52, 28);
    p.path([[94, 76], [132, 110], [142, 100], [104, 68]], p.fill(3, 0.6), true);
    p.label('?', 68, 54, 28);
  },
  becher: (p) => {
    for (const x of [30, 72, 114]) p.path([[x - 16, 30], [x + 20, 30], [x + 12, 104], [x - 8, 104]], p.grey, true);
    for (const x of [30, 72, 114]) p.path([[x - 18, 30], [x + 22, 30]]);
  },
  baukasten: (p) => {
    p.path([[36, 84], [80, 30], [126, 84], [36, 84]]);
    for (const [x, y, c] of [[36, 84, 0], [80, 30, 3], [126, 84, 2]] as const) p.disc(x, y, 18, p.fill(c, 0.65));
  },
  kreuz: (p) => {
    p.box(108, 24, 28, 86, 8, p.grey);
    p.disc(122, 42, 5, p.fill(2, 0.9));
    for (const [x, y] of [[36, 62], [96, 100], [68, 22]] as const) p.path([[108, 66], [x, y]]);
    p.disc(108, 66, 9, p.fill(3, 0.7));
  },
  buecher: (p) => {
    [[28, 0], [20, 4], [34, 2], [24, 3], [32, 1]].forEach(([x, c], i) => p.box(x!, 92 - i * 17, 104, 15, 3, p.fill(c!, 0.55)));
  },
  stapelbecher: (p) => {
    for (let i = 0; i < 4; i++) p.path([[44 + i * 2, 74 - i * 18], [116 - i * 2, 74 - i * 18], [106, 104 - i * 18], [54, 104 - i * 18]], p.fill([0, 3, 2, 4][i]!, 0.55), true);
  },
  kartons: (p) => {
    for (const [x, y, w] of [[22, 68, 66], [90, 68, 48], [42, 28, 62]] as const) {
      p.box(x, y, w, 40, 3, p.fill(3, 0.45));
      p.path([[x + w / 2, y], [x + w / 2, y + 14]]);
      p.box(x + 8, y + 22, 18, 8, 2, p.grey);
    }
  },
  roehre: (p) => {
    p.box(58, 8, 44, 104, 18, p.grey);
    for (const y of [92, 62, 32]) {
      p.disc(80, y, 15, p.fill(2, 0.75));
      p.path([[68, y - 6], [80, y], [68, y + 8]]);
    }
  },
  pfannkuchen: (p) => {
    p.oval(80, 100, 66, 10, p.grey);
    for (let i = 0; i < 5; i++) p.oval(80, 90 - i * 12, 48, 9, p.fill(3, 0.55));
    p.box(68, 34, 24, 10, 3, p.fill(5, 0.6));
  },
  spiess: (p) => {
    p.box(40, 94, 80, 14, 4, p.fill(3, 0.5));
    p.path([[80, 94], [80, 12]]);
    for (const [y, d] of [[82, -4], [68, 5], [54, -2]] as const) p.path([[48 + d, y], [112 + d, y - 4], [116 + d, y + 6], [52 + d, y + 10]], p.fill(5, 0.3), true);
  },
  korb: (p) => {
    p.path([[14, 60], [146, 60], [130, 108], [30, 108]], p.grey, true);
    for (let x = 34; x <= 126; x += 18) p.oval(x, 54, 6, 32, p.fill(0, 0.3));
    p.path([[14, 60], [146, 60]]);
  },
  reifen: (p) => {
    for (let i = 0; i < 4; i++) {
      p.box(34, 84 - i * 22, 92, 20, 9, p.fill(0, 0.3));
      p.path([[48, 94 - i * 22], [112, 94 - i * 22]]);
    }
  },
  stuehle: (p) => {
    for (let i = 0; i < 4; i++) {
      const y = 84 - i * 14;
      p.path([[46, y - 34], [46, y], [112, y], [112, y + 20]]);
      p.path([[52, y], [52, y + 20]]);
      p.box(44, y - 4, 72, 7, 3, p.fill(1, 0.55));
    }
  },
  ringe: (p) => {
    p.box(34, 100, 92, 10, 4, p.fill(3, 0.6));
    p.box(76, 12, 8, 90, 3, p.grey);
    [[84, 0], [68, 3], [54, 2], [40, 4]].forEach(([w, c], i) => p.box(80 - w! / 2, 82 - i * 18, w!, 17, 8, p.fill(c!, 0.6)));
  },
  spiegel: (p) => {
    p.disc(80, 50, 36, p.fill(0, 0.18));
    p.disc(80, 50, 29, p.grey);
    p.box(73, 86, 14, 28, 6, p.fill(3, 0.6));
    p.label('a c a', 80, 51, 15);
  },
  waage: (p) => {
    p.path([[80, 26], [80, 100]]);
    p.box(52, 100, 56, 10, 4, p.fill(3, 0.6));
    p.path([[26, 32], [134, 32]]);
    for (const [x, t, c] of [[26, 'a', 0], [134, 'b', 3]] as const) {
      p.path([[x - 20, 70], [x, 32], [x + 20, 70]]);
      p.box(x - 24, 70, 48, 8, 3, p.fill(c, 0.6));
      p.label(t, x, 60, 14);
    }
  },
};

function drawFallback(v: View, r: Rect, key: ImageKey): void {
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
  DRAWINGS[key]({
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
    oval: (x, y, rx, ry, c) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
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
