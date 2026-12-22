/**
 * Bilder (docs/BILDER.md, Abschnitt „entscheidungsbaum“): ein Foto je Tier,
 * dazu Obst, Schulweg, E-Mails und Alltagsbilder für die Aufgaben. Fehlt ein
 * Foto, zeichnet die Kachel die Ersatzgrafik. Bäume, Tabellen und Diagramme
 * sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  hund: 'hund.webp',
  katze: 'katze.webp',
  fledermaus: 'fledermaus.webp',
  delfin: 'delfin.webp',
  igel: 'igel.webp',
  schnabeltier: 'schnabeltier.webp',
  wal: 'blauwal.webp',
  spatz: 'spatz.webp',
  pinguin: 'pinguin.webp',
  strauss: 'strauss.webp',
  ente: 'ente.webp',
  amsel: 'amsel.webp',
  karpfen: 'karpfen.webp',
  forelle: 'forelle.webp',
  goldfisch: 'goldfisch.webp',
  hecht: 'hecht.webp',
  lachs: 'lachs.webp',
  guppy: 'guppy.webp',
  apfel: 'apfel.webp',
  birne: 'birne.webp',
  bus: 'bus.webp',
  rad: 'fahrrad.webp',
  brief: 'brief.webp',
  werbung: 'werbepost.webp',
  zielscheibe: 'zielscheibe.webp',
  sortieren: 'obst-sortieren.webp',
  karteikarten: 'karteikarten.webp',
  waage: 'balkenwaage.webp',
  messschieber: 'messschieber.webp',
  auswendig: 'notizheft.webp',
  weggabelung: 'weggabelung.webp',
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

/** Mehrere kleine Bilder im Raster, jedes nur einmal. */
export function drawPictures(v: View, r: Rect, keys: readonly ImageKey[], cols: number): void {
  const list = [...new Set(keys)];
  const n = Math.min(cols, list.length);
  const rows = Math.ceil(list.length / n);
  const gap = 6;
  const h = Math.min((r.h - (rows - 1) * gap) / rows, 150);
  const w = Math.min((r.w - (n - 1) * gap) / n, h * 1.5);
  const x0 = r.x + (r.w - n * w - (n - 1) * gap) / 2;
  list.forEach((key, i) => drawTile(v, { x: x0 + (i % n) * (w + gap), y: r.y + Math.floor(i / n) * (h + gap), w, h }, key));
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
/** Fisch von der Seite; Länge und Höhe ändern sich je Art. */
const fish =
  (color: number, len: number, high: number, fin = 12) =>
  (p: Pen): void => {
    const f = p.fill(color, 0.45);
    const tail = 74 + len;
    p.path(
      [
        [tail - 8, 60],
        [tail + 20, 60 - high],
        [tail + 14, 60],
        [tail + 20, 60 + high],
      ],
      f,
      true,
    );
    p.path(
      [
        [66, 62 - high],
        [82, 60 - high - fin],
        [98, 62 - high],
      ],
      f,
      true,
    );
    oval(p, 74, 60, len, high, f);
    p.disc(74 - len * 0.68, 60 - high * 0.2, 2.5, p.ink);
    p.path([
      [74 - len * 0.45, 60 - high * 0.55],
      [74 - len * 0.38, 60],
      [74 - len * 0.45, 60 + high * 0.55],
    ]);
  };
/** Vogel von der Seite: Körper, Kopf, Schnabel, Beine. */
const bird =
  (color: number, neck: number, leg: number) =>
  (p: Pen): void => {
    const f = p.fill(color, 0.45);
    const y = 70 - neck / 4;
    p.path(
      [
        [104, y - 6],
        [140, y - 16],
        [112, y + 10],
      ],
      f,
      true,
    );
    p.path([
      [76, y + 18],
      [74, y + 20 + leg],
      [66, y + 20 + leg],
    ]);
    p.path([
      [90, y + 18],
      [90, y + 20 + leg],
      [82, y + 20 + leg],
    ]);
    oval(p, 84, y, 32, 21, f);
    p.box(56, y - 18 - neck, 10, neck + 14, 5, f);
    p.disc(60, y - 20 - neck, 12, f);
    p.path(
      [
        [49, y - 24 - neck],
        [34, y - 18 - neck],
        [49, y - 15 - neck],
      ],
      p.fill(3, 0.6),
      true,
    );
    p.disc(57, y - 22 - neck, 2, p.ink);
    p.path([
      [74, y - 4],
      [96, y + 6],
      [108, y - 2],
    ]);
  };
/** Vierbeiner von der Seite. */
const beast =
  (color: number, o: { spikes?: boolean; beak?: boolean; low?: number } = {}) =>
  (p: Pen): void => {
    const f = p.fill(color, 0.45);
    const y = 60 + (o.low ?? 0);
    for (const x of [58, 70, 102, 114]) p.box(x, y + 12, 7, 32 - (o.low ?? 0), 3, f);
    p.path([
      [122, y - 6],
      [142, y - (o.beak ? 0 : 20)],
    ]);
    oval(p, 88, y, 38, 20, f);
    if (o.spikes)
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * (1.05 + i * 0.09);
        p.path([
          [88 + 36 * Math.cos(a), y + 18 * Math.sin(a)],
          [88 + 48 * Math.cos(a), y + 30 * Math.sin(a)],
        ]);
      }
    p.disc(46, y - 12, 15, f);
    if (o.beak) oval(p, 26, y - 8, 14, 5, p.fill(3, 0.5));
    else p.disc(31, y - 9, 3, p.ink);
    p.disc(43, y - 16, 2, p.ink);
  };
const whale = (p: Pen): void => {
  const f = p.fill(0, 0.4);
  p.path(
    [
      [122, 60],
      [152, 38],
      [146, 60],
      [154, 78],
    ],
    f,
    true,
  );
  oval(p, 74, 64, 60, 24, f);
  p.path([
    [18, 70],
    [44, 74],
    [66, 70],
  ]);
  p.disc(42, 60, 2.5, p.ink);
  p.path(
    [
      [70, 80],
      [82, 104],
      [92, 82],
    ],
    f,
    true,
  );
};
const envelope = (p: Pen, color: number): void => {
  p.box(26, 26, 108, 72, 4, p.fill(color, 0.3));
  p.path([
    [26, 30],
    [80, 70],
    [134, 30],
  ]);
};
const pear = (p: Pen, x: number, y: number, s: number): void => {
  const g = p.g;
  g.beginPath();
  g.moveTo(x, y - 34 * s);
  g.bezierCurveTo(x + 18 * s, y - 34 * s, x + 12 * s, y - 8 * s, x + 24 * s, y + 4 * s);
  g.bezierCurveTo(x + 44 * s, y + 34 * s, x - 44 * s, y + 34 * s, x - 24 * s, y + 4 * s);
  g.bezierCurveTo(x - 12 * s, y - 8 * s, x - 18 * s, y - 34 * s, x, y - 34 * s);
  g.fillStyle = p.fill(2, 0.45);
  g.fill();
  g.stroke();
  p.path([
    [x, y - 34 * s],
    [x + 4 * s, y - 46 * s],
  ]);
};
const apple = (p: Pen, x: number, y: number, r: number): void => {
  oval(p, x, y, r * 1.06, r, p.fill(1, 0.45));
  p.path([
    [x, y - r * 0.85],
    [x + r * 0.14, y - r * 1.35],
  ]);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  hund: beast(3),
  katze: beast(0),
  fledermaus: (p) => {
    const f = p.fill(4, 0.45);
    for (const s of [-1, 1])
      p.path(
        [
          [80, 52],
          [80 + s * 34, 28],
          [80 + s * 70, 44],
          [80 + s * 54, 58],
          [80 + s * 40, 56],
          [80 + s * 26, 70],
          [80 + s * 10, 66],
        ],
        f,
        true,
      );
    oval(p, 80, 64, 11, 22, f);
    p.disc(80, 40, 10, f);
  },
  delfin: whale,
  igel: beast(3, { spikes: true, low: 16 }),
  schnabeltier: beast(0, { beak: true, low: 14 }),
  wal: whale,
  spatz: bird(3, 0, 16),
  pinguin: (p) => {
    oval(p, 80, 68, 26, 42, p.fill(0, 0.5));
    oval(p, 80, 74, 16, 30, p.grey);
    p.disc(80, 24, 15, p.fill(0, 0.5));
    p.path(
      [
        [72, 28],
        [80, 38],
        [88, 28],
      ],
      p.fill(3, 0.6),
      true,
    );
  },
  strauss: bird(0, 34, 34),
  ente: bird(2, 8, 10),
  amsel: bird(0, 0, 16),
  karpfen: fish(3, 46, 22),
  forelle: fish(2, 52, 14, 8),
  goldfisch: fish(1, 34, 22, 14),
  hecht: fish(2, 58, 11, 8),
  lachs: fish(0, 54, 17, 8),
  guppy: fish(4, 28, 11, 8),
  apfel: (p) => apple(p, 80, 68, 38),
  birne: (p) => pear(p, 80, 72, 1.3),
  bus: (p) => {
    p.box(14, 28, 132, 62, 8, p.fill(3, 0.45));
    for (let i = 0; i < 4; i++) p.box(24 + i * 27, 38, 21, 20, 2, p.fill(0, 0.3));
    p.box(132, 38, 10, 40, 2, p.grey);
    for (const x of [42, 118]) p.disc(x, 92, 12, p.grey);
  },
  rad: (p) => {
    for (const x of [42, 118]) p.disc(x, 78, 26, p.grey);
    p.path(
      [
        [42, 78],
        [62, 42],
        [104, 42],
        [76, 78],
      ],
      undefined,
      true,
    );
    p.path([
      [118, 78],
      [102, 32],
      [114, 28],
    ]);
    p.path([
      [76, 78],
      [58, 34],
    ]);
    p.box(48, 30, 20, 5, 2, p.ink);
  },
  brief: (p) => envelope(p, 0),
  werbung: (p) => {
    envelope(p, 1);
    p.disc(122, 32, 20, p.fill(3, 0.8));
    p.label('!', 122, 33, 24);
  },
  zielscheibe: (p) => {
    for (const [r, i] of [
      [48, 0],
      [34, 1],
      [20, 0],
      [7, 1],
    ] as const)
      p.disc(76, 60, r, p.fill(i, 0.3));
    p.path([
      [80, 56],
      [138, 18],
    ]);
  },
  sortieren: (p) => {
    p.box(10, 74, 62, 34, 3, p.fill(3, 0.3));
    p.box(88, 74, 62, 34, 3, p.fill(3, 0.3));
    for (const x of [26, 54]) apple(p, x, 60, 13);
    pear(p, 106, 60, 0.5);
    pear(p, 134, 60, 0.5);
    p.path([
      [80, 12],
      [80, 48],
    ]);
  },
  karteikarten: (p) => {
    for (let i = 0; i < 4; i++) {
      p.box(24 + i * 14, 18 + i * 10, 74, 52, 3, p.fill(i % 3, 0.3));
      p.path([
        [32 + i * 14, 30 + i * 10],
        [76 + i * 14, 30 + i * 10],
      ]);
    }
  },
  waage: (p) => {
    p.path([
      [80, 14],
      [80, 100],
    ]);
    p.box(56, 100, 48, 8, 3, p.fill(3, 0.5));
    p.path([
      [26, 26],
      [134, 26],
    ]);
    for (const x of [26, 134]) {
      p.path(
        [
          [x, 26],
          [x - 18, 66],
          [x + 18, 66],
        ],
        undefined,
        true,
      );
      p.box(x - 20, 66, 40, 7, 3, p.fill(3, 0.5));
    }
  },
  messschieber: (p) => {
    p.box(12, 44, 136, 18, 2, p.fill(0, 0.3));
    p.box(12, 44, 10, 52, 2, p.fill(0, 0.3));
    p.box(70, 38, 44, 30, 2, p.grey);
    p.box(70, 60, 10, 36, 2, p.grey);
    for (let i = 0; i < 12; i++)
      p.path([
        [28 + i * 10, 44],
        [28 + i * 10, 50],
      ]);
    apple(p, 46, 84, 21);
  },
  auswendig: (p) => {
    p.box(34, 12, 92, 98, 4, p.fill(3, 0.25));
    for (let i = 0; i < 8; i++)
      p.path([
        [48, 26 + i * 10],
        [i % 3 === 2 ? 92 : 114, 26 + i * 10],
      ]);
    p.path([
      [42, 12],
      [42, 110],
    ]);
  },
  weggabelung: (p) => {
    p.path(
      [
        [68, 114],
        [72, 70],
        [28, 18],
        [50, 14],
        [80, 52],
        [110, 14],
        [132, 18],
        [88, 70],
        [92, 114],
      ],
      p.fill(3, 0.35),
      true,
    );
    p.g.setLineDash([7, 6]);
    p.path([
      [80, 112],
      [80, 76],
    ]);
    p.path([
      [72, 62],
      [40, 20],
    ]);
    p.path([
      [88, 62],
      [120, 20],
    ]);
    p.g.setLineDash([]);
  },
};
