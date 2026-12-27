/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „internet-weg“). Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Netz, Nachrichten und Tabellen
 * sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawDevice } from '../../../sim-core/info';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  laptop: 'laptop.webp',
  heimrouter: 'heimrouter.webp',
  netzrouter: 'netzrouter.webp',
  server: 'server.webp',
  telefonbuch: 'telefonbuch.webp',
  umschlag: 'briefumschlag.webp',
  briefkaesten: 'briefkaesten.webp',
  umleitung: 'umleitungsschild.webp',
  stoppuhr: 'stoppuhr.webp',
  seekabel: 'seekabel.webp',
  strassenschild: 'strassenschild.webp',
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
  /** Text in der Sprache der Seite. */
  L: (de: string, en: string) => string;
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
    L: (de, en) => (v.lang === 'de' ? de : en),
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

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  laptop: (p) => drawDevice(p.g, 'laptop', 80, 60, 118, p.ink, p.fill(0, 0.25)),
  heimrouter: (p) => drawDevice(p.g, 'home', 80, 60, 120, p.ink, p.fill(4, 0.25)),
  netzrouter: (p) => drawDevice(p.g, 'router', 80, 60, 118, p.ink, p.fill(0, 0.25)),
  server: (p) => drawDevice(p.g, 'server', 80, 60, 118, p.ink, p.fill(2, 0.25)),
  telefonbuch: (p) => {
    p.path(
      [
        [80, 26],
        [24, 18],
        [24, 94],
        [80, 104],
        [136, 94],
        [136, 18],
      ],
      p.fill(3, 0.2),
      true,
    );
    p.path([
      [80, 26],
      [80, 104],
    ]);
    for (let i = 0; i < 5; i++) {
      const y = 34 + i * 12;
      p.path([
        [32, y],
        [52, y + 2.5],
      ]);
      p.path([
        [58, y + 3],
        [72, y + 5],
      ]);
      p.path([
        [88, y + 5],
        [108, y + 2.5],
      ]);
      p.path([
        [114, y + 2],
        [128, y],
      ]);
    }
  },
  umschlag: (p) => {
    p.box(24, 26, 112, 72, 5, p.fill(0, 0.18));
    p.path([
      [24, 30],
      [80, 70],
      [136, 30],
    ]);
    p.box(114, 74, 14, 17, 2, p.fill(1, 0.5));
    p.path([
      [36, 78],
      [76, 78],
    ]);
    p.path([
      [36, 87],
      [64, 87],
    ]);
  },
  briefkaesten: (p) => {
    p.box(22, 10, 116, 92, 4, p.grey);
    for (let i = 0; i < 6; i++) {
      const x = 30 + (i % 2) * 52;
      const y = 17 + Math.floor(i / 2) * 27;
      p.box(x, y, 48, 23, 3, p.fill(i === 3 ? 1 : 0, 0.3));
      p.path([
        [x + 8, y + 7],
        [x + 40, y + 7],
      ]);
      p.box(x + 14, y + 12, 20, 6, 1, p.grey);
    }
  },
  umleitung: (p) => {
    p.path([
      [80, 66],
      [80, 114],
    ]);
    p.path(
      [
        [22, 22],
        [118, 22],
        [140, 44],
        [118, 66],
        [22, 66],
      ],
      p.fill(3, 0.65),
      true,
    );
    p.g.save();
    p.g.lineWidth = 5;
    p.path([
      [40, 44],
      [104, 44],
    ]);
    p.path([
      [92, 34],
      [104, 44],
      [92, 54],
    ]);
    p.g.restore();
  },
  stoppuhr: (p) => {
    p.box(73, 6, 14, 10, 2, p.grey);
    p.disc(80, 66, 46, p.fill(0, 0.14));
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      p.path([
        [80 + 39 * Math.cos(a), 66 + 39 * Math.sin(a)],
        [80 + 44 * Math.cos(a), 66 + 44 * Math.sin(a)],
      ]);
    }
    p.g.save();
    p.g.lineWidth = 4;
    p.path([
      [80, 66],
      [104, 44],
    ]);
    p.g.restore();
    p.disc(80, 66, 4, p.fill(1, 0.8));
  },
  seekabel: (p) => {
    p.path(
      [
        [2, 52],
        [22, 46],
        [42, 52],
        [62, 46],
        [82, 52],
        [102, 46],
        [122, 52],
        [142, 46],
        [158, 52],
        [158, 118],
        [2, 118],
      ],
      p.fill(0, 0.2),
      true,
    );
    p.g.save();
    p.g.lineWidth = 6;
    p.g.strokeStyle = p.fill(3, 0.9);
    p.g.beginPath();
    p.g.moveTo(2, 74);
    p.g.bezierCurveTo(40, 118, 110, 118, 158, 78);
    p.g.stroke();
    p.g.restore();
    // Schiff
    p.path(
      [
        [50, 30],
        [112, 30],
        [102, 46],
        [60, 46],
      ],
      p.fill(1, 0.5),
      true,
    );
    p.box(70, 16, 22, 14, 2, p.grey);
  },
  strassenschild: (p) => {
    for (const [a, b] of [
      [14, 24],
      [54, 62],
      [86, 116],
    ] as const)
      p.path([
        [80, a],
        [80, b],
      ]);
    p.box(20, 24, 120, 30, 3, p.fill(0, 0.6));
    p.label(p.L('Schulweg 7', '7 School Lane'), 80, 39.5, 14);
    p.box(34, 62, 92, 24, 3, p.grey);
    p.path([
      [46, 74],
      [106, 74],
      [98, 68],
    ]);
    p.path([
      [106, 74],
      [98, 80],
    ]);
  },
};
