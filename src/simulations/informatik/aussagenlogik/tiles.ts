/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „aussagenlogik“). Fehlt
 * ein Foto, zeichnet die Kachel die Ersatzgrafik. Tafeln, Diagramme, Programme
 * und Zahlen sind immer gezeichnet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { box, text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  schirm: 'regenschirm.webp',
  schluessel: 'schluesselbund.webp',
  alarm: 'alarmanlage.webp',
  latte: 'messlatte.webp',
  ampel: 'ampel.webp',
  suppe: 'eis-und-kuchen.webp',
  fahrrad: 'fahrradlicht.webp',
  thermometer: 'thermometer.webp',
  lupe: 'lupe.webp',
  waage: 'balkenwaage.webp',
  kartei: 'karteikasten.webp',
  aufzug: 'aufzugtasten.webp',
  drehkreuz: 'drehkreuz.webp',
  spuelmaschine: 'spuelmaschine.webp',
  klemmbrett: 'klemmbrett.webp',
  steckbrett: 'steckbrett.webp',
  klingel: 'klingel.webp',
  presse: 'zweihandpresse.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 3) : [];
  const capH = capLines.length ? capLines.length * 16 + 4 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  box(v, pic);
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight) * 0.94;
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key);
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: v.th.muted }));
}

/** Kachel nur, wenn genug Platz da ist; die Höhe wird begrenzt. */
export function tileIfRoom(v: View, r: Rect, key: ImageKey, caption = '', maxH = 200): void {
  if (r.h >= 64 && r.w >= 70) drawTile(v, { ...r, h: Math.min(r.h, maxH) }, key, r.h >= 110 ? caption : '');
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken auf einer Fläche von 160 × 120                       */
/* ------------------------------------------------------------------ */

interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: [number, number][], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  schirm: (p) => {
    p.path([[22, 58], [38, 30], [80, 16], [122, 30], [138, 58], [119, 50], [100, 58], [80, 50], [60, 58], [41, 50]], p.fill(0, 0.55), true);
    p.path([[80, 50], [80, 100], [72, 108], [64, 100]]);
  },
  schluessel: (p) => {
    p.disc(80, 30, 20);
    for (const [x, y] of [[48, 92], [112, 92]] as const) {
      p.path([[80, 50], [x, y]]);
      p.disc(80 + (x - 80) * 0.4, 50 + (y - 50) * 0.4, 9, p.fill(3, 0.7));
      p.path([[x, y], [x + 10, y - 3]]);
    }
  },
  alarm: (p) => {
    p.path([[50, 80], [52, 46], [80, 26], [108, 46], [110, 80]], p.fill(1, 0.55), true);
    p.box(38, 80, 84, 18, 4, p.grey);
    p.path([[30, 30], [42, 40]]);
    p.path([[130, 30], [118, 40]]);
    p.path([[80, 8], [80, 18]]);
  },
  latte: (p) => {
    p.box(40, 10, 16, 100, 3, p.fill(3, 0.6));
    for (let y = 22; y < 106; y += 14) p.path([[56, y], [66, y]]);
    p.path([[56, 40], [124, 40]]);
    p.path([[124, 40], [112, 32], [112, 48]], p.fill(1, 0.7), true);
    p.box(32, 108, 100, 6, 2, p.grey);
  },
  ampel: (p) => {
    p.box(58, 8, 44, 82, 10, p.grey);
    p.disc(80, 30, 14, p.fill(1, 0.85));
    p.disc(80, 68, 14, p.fill(2, 0.35));
    p.box(75, 90, 10, 24, 2, p.grey);
  },
  suppe: (p) => {
    p.path([[24, 58], [52, 110], [80, 58]], p.fill(3, 0.6), true);
    p.disc(52, 46, 20, p.fill(4, 0.55));
    p.path([[90, 100], [90, 68], [146, 68], [146, 100]], p.fill(3, 0.45), true);
    p.path([[90, 68], [118, 50], [146, 68]], p.fill(1, 0.45), true);
  },
  fahrrad: (p) => {
    p.disc(40, 84, 26, p.fill(0, 0.08));
    p.disc(120, 84, 26, p.fill(0, 0.08));
    p.path([[40, 84], [66, 50], [106, 50], [120, 84], [80, 84], [66, 50]]);
    p.path([[106, 50], [104, 36], [116, 36]]);
    p.disc(122, 46, 7, p.fill(3, 0.9));
    p.path([[132, 42], [152, 36]]);
    p.path([[132, 50], [152, 56]]);
  },
  thermometer: (p) => {
    p.box(72, 10, 16, 80, 8, p.grey);
    p.disc(80, 94, 17, p.fill(1, 0.7));
    p.box(76, 46, 8, 46, 3, p.fill(1, 0.7));
    for (const y of [24, 38, 52, 66]) p.path([[92, y], [102, y]]);
  },
  lupe: (p) => {
    p.disc(68, 52, 36, p.fill(0, 0.15));
    p.disc(68, 52, 28);
    p.path([[94, 76], [132, 110], [142, 100], [104, 68]], p.fill(3, 0.6), true);
  },
  waage: (p) => {
    p.path([[80, 24], [80, 102]]);
    p.path([[30, 30], [130, 30]]);
    p.box(56, 102, 48, 9, 3, p.fill(3, 0.6));
    for (const x of [30, 130]) {
      p.path([[x, 30], [x - 18, 66]]);
      p.path([[x, 30], [x + 18, 66]]);
      p.path([[x - 20, 66], [x + 20, 66], [x + 10, 76], [x - 10, 76]], p.fill(3, 0.6), true);
    }
  },
  kartei: (p) => {
    p.box(30, 40, 100, 66, 4, p.fill(3, 0.45));
    for (let i = 0; i < 4; i++) p.box(40 + i * 3, 18 + i * 9, 74, 34, 3, p.grey);
    p.box(66, 74, 28, 12, 2, p.grey);
  },
  aufzug: (p) => {
    p.box(46, 8, 68, 104, 8, p.grey);
    for (let i = 0; i < 4; i++)
      for (const x of [66, 94]) p.disc(x, 26 + i * 23, 8, p.fill(0, i === 1 && x === 66 ? 0.8 : 0.2));
  },
  drehkreuz: (p) => {
    p.box(30, 30, 22, 80, 5, p.grey);
    p.disc(58, 52, 8, p.fill(0, 0.6));
    p.path([[58, 52], [134, 40]]);
    p.path([[58, 52], [118, 86]]);
    p.path([[58, 52], [64, 106]]);
  },
  spuelmaschine: (p) => {
    p.box(36, 10, 88, 100, 6, p.grey);
    p.path([[36, 32], [124, 32]]);
    for (const x of [50, 62]) p.disc(x, 21, 3.5, p.fill(2, 0.9));
    p.box(58, 40, 44, 6, 3, p.fill(0, 0.5));
    for (const x of [58, 80, 102]) p.disc(x, 76, 12, p.fill(0, 0.2));
  },
  klemmbrett: (p) => {
    p.box(44, 14, 72, 96, 6, p.fill(3, 0.35));
    p.box(52, 24, 56, 78, 2, p.grey);
    p.box(66, 8, 28, 14, 3, p.fill(0, 0.6));
    for (const y of [44, 62, 80]) {
      p.box(60, y - 6, 9, 9, 1);
      p.path([[76, y], [100, y]]);
    }
  },
  steckbrett: (p) => {
    p.box(16, 30, 128, 66, 4, p.grey);
    p.box(56, 52, 48, 22, 2, p.fill(0, 0.6));
    for (let x = 26; x < 140; x += 12) for (const y of [38, 88]) p.disc(x, y, 2, p.fill(0, 0.8));
    p.disc(122, 62, 9, p.fill(1, 0.8));
  },
  klingel: (p) => {
    p.path([[46, 74], [52, 40], [80, 24], [108, 40], [114, 74]], p.fill(3, 0.6), true);
    p.box(36, 74, 88, 9, 3, p.grey);
    p.disc(80, 92, 9, p.fill(3, 0.8));
    p.disc(80, 18, 5, p.grey);
  },
  presse: (p) => {
    p.box(20, 82, 120, 30, 5, p.grey);
    p.disc(42, 82, 13, p.fill(2, 0.8));
    p.disc(118, 82, 13, p.fill(2, 0.8));
    p.box(64, 12, 32, 40, 3, p.fill(0, 0.45));
    p.box(58, 52, 44, 10, 2, p.grey);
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
    fill: (i, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}
