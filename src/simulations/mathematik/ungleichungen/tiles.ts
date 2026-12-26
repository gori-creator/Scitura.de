/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen liegen auf einem Feld 160 × 120.
 */
import { roundRect, text, withAlpha, type Rect } from '../../../sim-core';
import type { View } from './common';

export const IMAGES = {
  handy: 'handy.webp',
  turnschuh: 'turnschuh.webp',
  fahrrad: 'fahrrad.webp',
  sparschwein: 'sparschwein.webp',
  taxi: 'taxi.webp',
  aufzug: 'aufzug-innen.webp',
  kiste: 'holzkiste.webp',
  muenzen: 'muenzen.webp',
  // neue Fotos (Bilder-Wunschliste, Runde 172)
  hantel: 'hantel.webp',
  messlatte: 'messlatte.webp',
  kinokarten: 'kinokarten.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, { de: string; en: string }> = {
  handy: { de: 'Handy', en: 'Phone' },
  turnschuh: { de: 'Sportschuh', en: 'Trainer' },
  fahrrad: { de: 'Fahrrad', en: 'Bike' },
  sparschwein: { de: 'Sparschwein', en: 'Piggy bank' },
  taxi: { de: 'Taxi', en: 'Taxi' },
  aufzug: { de: 'Aufzug', en: 'Lift' },
  kiste: { de: 'Kiste', en: 'Box' },
  muenzen: { de: 'Münzen', en: 'Coins' },
  hantel: { de: 'Hantel', en: 'Dumbbell' },
  messlatte: { de: 'Messlatte', en: 'Height rod' },
  kinokarten: { de: 'Kinokarten', en: 'Cinema tickets' },
};

/** Foto vollständig in die Fläche legen, sonst die Ersatzzeichnung. */
export function drawFit(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (!img) return drawFallback(v, r, key);
  const w = img.naturalWidth || img.width || 4;
  const h = img.naturalHeight || img.height || 3;
  const s = Math.min(r.w / w, r.h / h);
  const d: Rect = { x: r.x + (r.w - w * s) / 2, y: r.y + (r.h - h * s) / 2, w: w * s, h: h * s };
  v.g.drawImage(img, d.x, d.y, d.w, d.h);
  // das Aufzugfoto ist deckend und wird im Dunkelmodus abgedämpft
  if (v.th.dark && key === 'aufzug') {
    v.g.fillStyle = withAlpha(v.th.bg, 0.3);
    v.g.fillRect(d.x, d.y, d.w, d.h);
  }
}

/** Kachel: Bild mit Unterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = true): void {
  if (r.h < 52 || r.w < 52) return;
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.035);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.16);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  const cap = caption && r.h >= 74 ? 20 : 4;
  drawFit(v, { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 4 - cap }, key);
  if (cap > 4) text(g, CAPTIONS[key][v.lang], r.x + r.w / 2, r.y + r.h - 11, { font: `500 12px ${v.th.font}`, color: v.th.muted });
}

/** Kacheln in eine freie Fläche legen: nebeneinander oder untereinander. */
export function fillTiles(v: View, r: Rect, keys: readonly ImageKey[]): void {
  if (r.h < 56 || r.w < 56 || !keys.length) return;
  const gap = 8;
  const n = keys.length;
  const row = r.w >= r.h * 0.9;
  const w = row ? (r.w - gap * (n - 1)) / n : r.w;
  const h = row ? r.h : (r.h - gap * (n - 1)) / n;
  keys.forEach((key, i) => drawTile(v, { x: r.x + (row ? i * (w + gap) : 0), y: r.y + (row ? 0 : i * (h + gap)), w, h }, key));
}

/* ---------------- Ersatzzeichnungen (Feld 160 × 120) ---------------- */
type Pts = readonly (readonly [number, number])[];

function drawFallback(v: View, r: Rect, key: ImageKey): void {
  const g = v.g;
  const th = v.th;
  const s = Math.min(r.w / 160, r.h / 120);
  if (s <= 0) return;
  g.save();
  g.translate(r.x + (r.w - 160 * s) / 2, r.y + (r.h - 120 * s) / 2);
  g.scale(s, s);
  g.lineWidth = 2.4;
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const fill = (i: number, a = 0.4) => withAlpha(th.series[i % th.series.length]!, a);
  const paint = (c?: string) => {
    if (c) {
      g.fillStyle = c;
      g.fill();
    }
    g.stroke();
  };
  const box = (x: number, y: number, w: number, h: number, rad = 4, c?: string) => {
    roundRect(g, x, y, w, h, rad);
    paint(c);
  };
  const disc = (x: number, y: number, rad: number, c?: string) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    paint(c);
  };
  const path = (pts: Pts, c?: string) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (c) g.closePath();
    paint(c);
  };
  const DRAW: Record<ImageKey, () => void> = {
    handy: () => {
      box(52, 6, 56, 108, 10, fill(0, 0.15));
      box(58, 18, 44, 80, 3, fill(0, 0.3));
      disc(80, 106, 4);
    },
    turnschuh: () => {
      path([[20, 84], [28, 46], [52, 46], [70, 62], [128, 72], [142, 84]], fill(0, 0.3));
      box(20, 84, 124, 12, 6, fill(2, 0.3));
      path([[62, 62], [74, 54]]);
      path([[74, 66], [86, 58]]);
    },
    fahrrad: () => {
      disc(36, 80, 28);
      disc(124, 80, 28);
      path([[36, 80], [62, 40], [110, 40], [78, 80], [36, 80]]);
      path([[62, 30], [78, 80]]);
      path([[124, 80], [106, 28], [120, 26]]);
      path([[52, 30], [72, 30]]);
    },
    sparschwein: () => {
      g.beginPath();
      g.ellipse(76, 64, 52, 40, 0, 0, Math.PI * 2);
      paint(fill(3, 0.3));
      disc(128, 62, 16, fill(3, 0.4));
      path([[62, 28], [90, 28]]);
      path([[50, 100], [50, 112]]);
      path([[100, 100], [100, 112]]);
      disc(108, 48, 2);
    },
    taxi: () => {
      path([[10, 82], [16, 66], [46, 62], [62, 42], [108, 42], [128, 62], [150, 68], [150, 86], [10, 86]], fill(2, 0.3));
      box(72, 30, 24, 12, 3, fill(2, 0.6));
      disc(42, 88, 14, th.bg);
      disc(120, 88, 14, th.bg);
    },
    aufzug: () => {
      box(34, 6, 92, 108, 3, fill(0, 0.1));
      path([[80, 6], [80, 114]]);
      box(134, 46, 12, 28, 3);
    },
    kiste: () => {
      box(36, 18, 88, 88, 4, fill(2, 0.3));
      box(48, 30, 64, 64, 2);
      path([[48, 94], [112, 30]]);
    },
    muenzen: () => {
      for (const [x, n] of [[50, 3], [92, 5]] as const)
        for (let i = 0; i < n; i++) {
          g.beginPath();
          g.ellipse(x, 100 - i * 14, 26, 10, 0, 0, Math.PI * 2);
          paint(fill(2, 0.35));
        }
    },
    hantel: () => {
      box(48, 54, 64, 12, 4, fill(0, 0.3));
      for (const x of [30, 116]) box(x, 32, 16, 56, 6, fill(0, 0.5));
      for (const x of [18, 130]) box(x, 42, 12, 36, 5, fill(0, 0.4));
    },
    messlatte: () => {
      box(66, 6, 28, 108, 3, fill(2, 0.25));
      for (let i = 0; i < 10; i++) path([[66, 16 + i * 10], [i % 2 ? 76 : 82, 16 + i * 10]]);
      box(40, 36, 80, 8, 3, fill(3, 0.5));
    },
    kinokarten: () => {
      box(24, 24, 96, 48, 5, fill(3, 0.3));
      box(40, 52, 96, 48, 5, fill(0, 0.3));
      path([[112, 56], [112, 96]]);
      path([[52, 68], [96, 68]]);
      path([[52, 82], [84, 82]]);
    },
  };
  DRAW[key]();
  g.restore();
}
