/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „netzwerk-adressen“).
 * Fehlt ein Foto, zeichnet die Kachel die Ersatzgrafik. Leitungen, Bits,
 * Tabellen und Nachrichten sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawDevice } from '../../../sim-core/info';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  laptop: 'laptop.webp',
  handy: 'handy.webp',
  drucker: 'drucker.webp',
  fernseher: 'fernseher.webp',
  router: 'heimrouter.webp',
  switch: 'netzrouter.webp',
  server: 'server.webp',
  briefkaesten: 'briefkaesten.webp',
  hausnummern: 'hausnummern.webp',
  steckdose: 'steckdosenleiste.webp',
  umschlag: 'briefumschlag.webp',
  telefonbuch: 'telefonbuch.webp',
  klingelschild: 'klingelschild.webp',
  typenschild: 'typenschild.webp',
  telefon: 'telefon.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Foto (oder Ersatzgrafik) ohne Rahmen, mittig in `r` eingepasst. */
export function drawThing(v: View, r: Rect, key: ImageKey): void {
  const g = v.g;
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  } else withPen(v, r, DRAWINGS[key]);
}

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 5) : [];
  const capH = capLines.length ? capLines.length * 16 + 6 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  drawThing(v, { x: pic.x + 4, y: pic.y + 4, w: pic.w - 8, h: pic.h - 8 }, key);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/** Liegende Kachel: Bild links, Text rechts (für schmale Streifen). */
export function drawStrip(v: View, r: Rect, key: ImageKey, caption: string): void {
  const pw = Math.min(r.w * 0.34, r.h * 1.3);
  drawTile(v, { x: r.x, y: r.y, w: pw, h: r.h }, key);
  const lines = wrap(v, caption, r.w - pw - 12, 12.5).slice(0, Math.max(1, Math.floor(r.h / 17)));
  const top = r.y + Math.max(0, (r.h - lines.length * 17) / 2);
  lines.forEach((ln, k) => text(v, ln, r.x + pw + 10, top + 13 + k * 17, { size: 12.5, color: v.th.muted }));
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
  device: (kind: 'laptop' | 'phone' | 'home' | 'server', x: number, y: number, s: number) => void;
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
  g.lineWidth = 2.5;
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
    label: (t, x, y, size = 16) => {
      g.fillStyle = th.text;
      g.font = `700 ${size}px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    },
    device: (kind, x, y, size) => drawDevice(g, kind, x, y, size, withAlpha(th.text, 0.65), withAlpha(th.series[0]!, 0.3)),
    fill: (i, a = 0.35) => withAlpha(th.series[i]!, th.dark ? Math.min(1, a + 0.1) : a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ersatzgrafiken                                                      */
/* ------------------------------------------------------------------ */

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  laptop: (p) => p.device('laptop', 80, 62, 130),
  handy: (p) => p.device('phone', 80, 60, 112),
  server: (p) => p.device('server', 80, 62, 112),
  router: (p) => p.device('home', 80, 66, 130),
  drucker: (p) => {
    p.box(48, 14, 64, 34, 2);
    p.box(24, 46, 112, 44, 6, p.fill(0, 0.3));
    p.box(42, 74, 76, 36, 2, p.grey);
    p.path([
      [52, 86],
      [108, 86],
    ]);
    p.path([
      [52, 96],
      [96, 96],
    ]);
    p.disc(120, 58, 4, p.fill(2, 0.8));
  },
  fernseher: (p) => {
    p.box(16, 18, 128, 76, 4, p.fill(0, 0.4));
    p.box(68, 96, 24, 10, 1, p.grey);
    p.box(46, 106, 68, 6, 2, p.grey);
  },
  switch: (p) => {
    p.box(12, 42, 136, 40, 4, p.grey);
    for (let i = 0; i < 6; i++) p.box(24 + i * 19, 52, 14, 14, 1, p.fill(i % 2 ? 0 : 3, 0.45));
    p.disc(138, 72, 3, p.fill(2, 0.8));
  },
  briefkaesten: (p) => {
    for (let i = 0; i < 6; i++) {
      const x = 22 + (i % 2) * 60;
      const y = 14 + Math.floor(i / 2) * 32;
      p.box(x, y, 56, 28, 2, i === 3 ? p.fill(1, 0.55) : p.grey);
      p.path([
        [x + 10, y + 10],
        [x + 46, y + 10],
      ]);
      p.box(x + 34, y + 17, 14, 6, 1);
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
      p.box(x + 22, 74, 12, 28, 1, p.grey);
      p.label(String(4 + i * 2), x + 14, 62, 15);
    }
  },
  steckdose: (p) => {
    p.box(8, 42, 144, 40, 10, p.grey);
    p.box(18, 52, 14, 20, 3, p.fill(1, 0.7));
    for (let i = 0; i < 4; i++) {
      p.disc(58 + i * 27, 62, 11);
      p.disc(54 + i * 27, 62, 2);
      p.disc(62 + i * 27, 62, 2);
    }
  },
  umschlag: (p) => {
    p.box(22, 28, 116, 74, 4, p.fill(3, 0.25));
    p.path([
      [22, 30],
      [80, 70],
      [138, 30],
    ]);
    p.box(108, 38, 20, 22, 1, p.fill(0, 0.5));
  },
  telefonbuch: (p) => {
    p.path(
      [
        [80, 26],
        [20, 18],
        [20, 96],
        [80, 106],
      ],
      p.fill(3, 0.2),
      true,
    );
    p.path(
      [
        [80, 26],
        [140, 18],
        [140, 96],
        [80, 106],
      ],
      p.fill(3, 0.25),
      true,
    );
    for (let i = 0; i < 5; i++) {
      p.path([
        [30, 34 + i * 13],
        [68, 39 + i * 13],
      ]);
      p.path([
        [92, 39 + i * 13],
        [130, 34 + i * 13],
      ]);
    }
  },
  klingelschild: (p) => {
    p.box(40, 8, 80, 106, 8, p.grey);
    for (let i = 0; i < 3; i++) {
      p.disc(56, 30 + i * 30, 8, p.fill(3, 0.6));
      p.box(70, 20 + i * 30, 42, 20, 2, p.fill(0, 0.2));
      p.path([
        [76, 30 + i * 30],
        [104, 30 + i * 30],
      ]);
    }
  },
  typenschild: (p) => {
    p.box(14, 28, 132, 66, 5, p.grey);
    for (let i = 0; i < 24; i++) p.path([[28 + i * 4.4 + (i % 3), 62], [28 + i * 4.4 + (i % 3), 84]]);
    p.path([
      [28, 42],
      [100, 42],
    ]);
    p.path([
      [28, 52],
      [128, 52],
    ]);
  },
  telefon: (p) => {
    p.box(30, 50, 100, 54, 12, p.fill(1, 0.35));
    p.disc(80, 77, 19, p.grey);
    p.disc(80, 77, 7);
    p.path([
      [26, 44],
      [40, 24],
      [120, 24],
      [134, 44],
    ]);
    p.box(14, 36, 30, 16, 6, p.fill(1, 0.55));
    p.box(116, 36, 30, 16, 6, p.fill(1, 0.55));
  },
};
