/**
 * Bilder mit Alltagsbezug (docs/BILDER.md, Abschnitt „transposition“). Fehlt
 * ein Foto, zeichnet die Kachel die Ersatzgrafik. Stab, Band, Tabellen und
 * Säulen sind immer gezeichnet, weil sie sich ändern.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  lederband: 'skytale-lederband.webp',
  riemen: 'lederriemen.webp',
  geschenk: 'geschenkband.webp',
  stift: 'band-bleistift.webp',
  rohr: 'messingrohr.webp',
  stuehle: 'stuhlreihen.webp',
  holz: 'holzstab.webp',
  karo: 'karopapier.webp',
  zaun: 'zaun-verzinkt.webp',
  puzzle: 'puzzle.webp',
  karten: 'spielkarten.webp',
  brief: 'brief-siegel.webp',
  umschlag: 'briefumschlag.webp',
  tafel: 'wachstafel.webp',
  schloss: 'zahlenschloss.webp',
  bund: 'schluesselbund.webp',
  lupe: 'lupe.webp',
  perlen: 'perlenkette.webp',
  steine: 'buchstabensteine.webp',
  uhr: 'stoppuhr.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption = ''): void {
  if (r.h < 40 || r.w < 60) return;
  const g = v.g;
  const th = v.th;
  const lines = caption ? wrap(v, caption, r.w - 4, 12).slice(0, 4) : [];
  const capH = lines.length ? lines.length * 16 + 6 : 0;
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(30, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.08 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min((pic.w - 8) / img.naturalWidth, (pic.h - 8) / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    // Weißes Papier blendet im dunklen Schema: etwas zurücknehmen
    if (th.dark && key === 'karo') g.globalAlpha = 0.7;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else withPen(v, pic, DRAWINGS[key]);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  lines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: [number, number][], f?: string, close?: boolean) => void;
  label: (s: string, x: number, y: number, size?: number) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

/** Zeichenwerkzeug auf 160 × 120. */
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

/** Stab von links nach rechts mit schräg gewickeltem Band. */
const stick = (p: Pen, color: number, y: number, h: number, wraps: number): void => {
  p.box(14, y, 132, h, h / 2, p.fill(color, 0.3));
  for (let i = 0; i < wraps; i++) {
    const x = 30 + i * 18;
    p.path(
      [
        [x, y],
        [x + 10, y],
        [x + 20, y + h],
        [x + 10, y + h],
      ],
      p.fill(3, 0.25),
      true,
    );
  }
};

const card = (p: Pen, x: number, y: number, c: string): void => {
  p.box(x, y, 34, 48, 4, p.grey);
  p.label(c, x + 17, y + 24, 18);
};

/** Ersatzgrafiken. */
const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  lederband: (p) => stick(p, 0, 42, 36, 5),
  riemen: (p) => {
    for (const r of [46, 34, 22]) p.disc(70, 60, r, p.fill(3, 0.18));
    p.path([
      [70, 106],
      [150, 106],
      [150, 92],
      [96, 92],
    ]);
  },
  geschenk: (p) => {
    p.box(36, 46, 88, 62, 4, p.fill(0, 0.22));
    p.box(72, 46, 16, 62, 0, p.fill(1, 0.5));
    p.box(30, 34, 100, 14, 3, p.fill(0, 0.35));
    p.disc(66, 24, 11, p.fill(1, 0.45));
    p.disc(94, 24, 11, p.fill(1, 0.45));
  },
  stift: (p) => {
    stick(p, 2, 50, 20, 5);
    p.path(
      [
        [146, 50],
        [158, 60],
        [146, 70],
      ],
      p.grey,
      true,
    );
  },
  rohr: (p) => {
    p.box(14, 46, 132, 28, 4, p.fill(3, 0.4));
    p.disc(146, 60, 14, p.grey);
    p.path([
      [20, 54],
      [132, 54],
    ]);
  },
  stuehle: (p) => {
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++) {
        const x = 16 + c * 36 + r * 3;
        const y = 8 + r * 38;
        p.box(x, y, 20, 14, 3, p.fill(3, 0.35));
        p.box(x - 2, y + 18, 24, 6, 2, p.fill(3, 0.5));
        p.path([
          [x, y + 14],
          [x, y + 34],
        ]);
        p.path([
          [x + 20, y + 14],
          [x + 20, y + 34],
        ]);
      }
  },
  holz: (p) => p.box(12, 52, 136, 16, 8, p.fill(3, 0.4)),
  karo: (p) => {
    p.box(30, 10, 100, 100, 3, p.fill(0, 0.08));
    for (let i = 1; i < 6; i++) {
      p.path([
        [30 + i * 16.6, 10],
        [30 + i * 16.6, 110],
      ]);
      p.path([
        [30, 10 + i * 16.6],
        [130, 10 + i * 16.6],
      ]);
    }
  },
  zaun: (p) => {
    for (let i = 0; i < 6; i++) {
      const x = 18 + i * 22;
      p.path(
        [
          [x, 100],
          [x, 38],
          [x + 8, 26],
          [x + 16, 38],
          [x + 16, 100],
        ],
        p.fill(3, 0.3),
        true,
      );
    }
    p.box(12, 52, 136, 8, 2, p.fill(3, 0.45));
    p.box(12, 80, 136, 8, 2, p.fill(3, 0.45));
  },
  puzzle: (p) => {
    p.box(30, 20, 44, 40, 4, p.fill(0, 0.5));
    p.box(88, 20, 44, 40, 4, p.fill(2, 0.5));
    p.box(30, 68, 44, 40, 4, p.fill(3, 0.5));
    p.box(88, 68, 44, 40, 4, p.fill(4, 0.5));
    p.disc(74, 40, 7, p.fill(0, 0.5));
    p.disc(110, 68, 7, p.fill(2, 0.5));
  },
  karten: (p) => {
    card(p, 22, 28, 'E');
    card(p, 52, 46, 'A');
    card(p, 78, 22, 'T');
    card(p, 104, 50, 'N');
  },
  brief: (p) => {
    p.box(18, 26, 124, 76, 4, p.fill(3, 0.16));
    p.path([
      [18, 28],
      [80, 74],
      [142, 28],
    ]);
    p.disc(80, 72, 11, p.fill(1, 0.7));
  },
  umschlag: (p) => {
    p.box(18, 26, 124, 76, 4, p.fill(3, 0.14));
    p.box(116, 34, 18, 22, 2, p.fill(0, 0.5));
    for (const y of [72, 82, 92])
      p.path([
        [70, y],
        [126, y],
      ]);
  },
  tafel: (p) => {
    p.box(14, 20, 62, 84, 4, p.fill(3, 0.4));
    p.box(84, 20, 62, 84, 4, p.fill(3, 0.4));
    p.box(22, 28, 46, 68, 2, p.grey);
    p.box(92, 28, 46, 68, 2, p.grey);
    p.path([
      [96, 84],
      [138, 46],
    ]);
  },
  schloss: (p) => {
    p.path([
      [56, 56],
      [56, 30],
      [72, 16],
      [90, 16],
      [104, 30],
      [104, 56],
    ]);
    p.box(42, 54, 76, 54, 6, p.fill(3, 0.45));
    ['3', '1', '4'].forEach((c, i) => {
      p.box(52 + i * 20, 68, 16, 26, 3, p.grey);
      p.label(c, 60 + i * 20, 81);
    });
  },
  bund: (p) => {
    p.disc(80, 34, 22);
    for (let i = 0; i < 5; i++) {
      const x = 44 + i * 18;
      p.path([
        [70 + i * 5, 54],
        [x, 100],
      ]);
      p.path([
        [x, 100],
        [x + 9, 104],
      ]);
      p.disc(70 + i * 5, 54, 6, p.fill(3, 0.4));
    }
  },
  lupe: (p) => {
    p.disc(68, 52, 34, p.fill(0, 0.14));
    p.path([
      [93, 77],
      [134, 112],
    ]);
  },
  perlen: (p) => {
    p.path([
      [8, 60],
      [152, 60],
    ]);
    for (let i = 0; i < 8; i++) p.disc(24 + i * 16, 60, 8, p.fill(i % 5, 0.6));
  },
  steine: (p) => {
    ['T', 'U', 'R', 'M'].forEach((c, i) => {
      p.box(16 + i * 34, 44 + (i % 2) * 10, 28, 30, 4, p.fill(3, 0.3));
      p.label(c, 30 + i * 34, 59 + (i % 2) * 10, 18);
    });
  },
  uhr: (p) => {
    p.disc(80, 66, 40, p.grey);
    p.box(73, 14, 14, 12, 2, p.fill(0, 0.4));
    p.path([
      [80, 66],
      [80, 38],
    ]);
    p.path([
      [80, 66],
      [98, 74],
    ]);
  },
};
