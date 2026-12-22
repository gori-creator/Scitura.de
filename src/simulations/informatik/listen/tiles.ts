/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange das Foto fehlt, steht die
 * Zeichnung an seiner Stelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

export const IMAGES = {
  schliessfaecher: 'schliessfaecher.webp',
  briefkaesten: 'briefkaesten.webp',
  tablettenbox: 'tablettenbox.webp',
  kinoreihe: 'kinoreihe.webp',
  parkplaetze: 'parkplaetze.webp',
  buecherregal: 'buecherregal.webp',
  karabiner: 'karabiner.webp',
  gueterzug: 'gueterzug.webp',
  kettenglieder: 'kettenglieder.webp',
  perlenkette: 'perlenkette.webp',
  speicherriegel: 'speicherriegel.webp',
  schnitzeljagd: 'schnitzeljagd.webp',
  playlist: 'playlist.webp',
  domino: 'dominosteine.webp',
  wegweiser: 'wegweiser.webp',
  lagerregal: 'paketlager.webp',
  karteikasten: 'karteikasten.webp',
  schatztruhe: 'schatztruhe.webp',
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

/** Regelmäßige Reihe von Kästen. */
const row = (n: number, f: (i: number) => void): void => {
  for (let i = 0; i < n; i++) f(i);
};

const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  schliessfaecher: (p) =>
    row(8, (i) => {
      const [x, y] = [10 + (i % 4) * 36, 12 + Math.floor(i / 4) * 50];
      p.box(x, y, 32, 46, 3, p.fill(0, i === 2 ? 0.55 : 0.2));
      p.disc(x + 25, y + 24, 2.5, p.fill(1, 0.6));
    }),
  briefkaesten: (p) =>
    row(6, (i) => {
      const [x, y] = [12 + (i % 3) * 47, 14 + Math.floor(i / 3) * 48];
      p.box(x, y, 42, 42, 3, p.fill(3, 0.3));
      p.box(x + 7, y + 9, 28, 6, 2, p.grey);
    }),
  tablettenbox: (p) =>
    row(7, (i) => {
      p.box(6 + i * 21.3, 38, 20, 44, 4, p.fill(0, 0.25));
      p.oval(16 + i * 21.3, 62, 5, 7, p.fill(i % 3, 0.5));
    }),
  kinoreihe: (p) =>
    row(5, (i) => {
      const x = 8 + i * 29;
      p.box(x, 26, 26, 42, 8, p.fill(1, 0.4));
      p.box(x + 1, 66, 24, 16, 4, p.fill(1, 0.6));
      p.path([
        [x + 13, 82],
        [x + 13, 98],
      ]);
    }),
  parkplaetze: (p) =>
    row(4, (i) => {
      const x = 8 + i * 37;
      p.path([
        [x, 104],
        [x, 16],
      ]);
      if (i === 3)
        p.path([
          [x + 36, 104],
          [x + 36, 16],
        ]);
      if (i !== 2) p.box(x + 8, 30, 21, 54, 7, p.fill(i, 0.45));
    }),
  buecherregal: (p) => {
    p.box(8, 14, 144, 92, 4, p.grey);
    row(8, (i) => p.box(16 + i * 15 + (i > 4 ? 14 : 0), 30 + (i % 3) * 5, 13, 70 - (i % 3) * 5, 2, p.fill(i % 5, 0.45)));
  },
  karabiner: (p) => {
    p.box(48, 12, 64, 96, 30, p.fill(3, 0.4));
    p.box(60, 24, 40, 72, 19, p.grey);
    p.path([
      [106, 38],
      [106, 74],
    ]);
  },
  gueterzug: (p) => {
    row(3, (i) => {
      const x = 6 + i * 51;
      p.box(x, 40, 44, 34, 3, p.fill(i, 0.45));
      p.disc(x + 10, 80, 7, p.grey);
      p.disc(x + 34, 80, 7, p.grey);
      if (i < 2)
        p.path([
          [x + 44, 68],
          [x + 51, 68],
        ]);
    });
    p.path([
      [2, 88],
      [158, 88],
    ]);
  },
  kettenglieder: (p) => row(4, (i) => p.box(8 + i * 34, i % 2 ? 50 : 42, 44, i % 2 ? 18 : 34, i % 2 ? 9 : 17, p.fill(4, 0.18))),
  perlenkette: (p) => row(9, (i) => p.disc(80 - 62 * Math.cos((i * Math.PI) / 8), 26 + 64 * Math.sin((i * Math.PI) / 8), 11, p.fill(i % 5, 0.5))),
  speicherriegel: (p) => {
    p.box(6, 34, 148, 48, 3, p.fill(2, 0.35));
    row(8, (i) => p.box(13 + i * 17.3, 42, 13, 24, 2, p.fill(4, 0.5)));
    row(18, (i) => p.box(10 + i * 7.9, 82, 5, 9, 1, p.fill(3, 0.6)));
  },
  schnitzeljagd: (p) => {
    p.box(18, 22, 66, 46, 3, p.fill(3, 0.35));
    p.path([
      [32, 46],
      [66, 46],
      [56, 38],
    ]);
    p.path([
      [66, 46],
      [56, 54],
    ]);
    row(5, (i) => p.disc(92 + i * 13, 74 + (i % 2) * 14, 4, p.fill(1, 0.6)));
    p.path(
      [
        [62, 104],
        [80, 82],
        [98, 104],
      ],
      p.fill(2, 0.5),
      true,
    );
  },
  playlist: (p) => {
    p.box(50, 6, 60, 108, 10, p.grey);
    row(5, (i) => {
      p.box(57, 18 + i * 17, 12, 12, 2, p.fill(i % 5, 0.55));
      p.path([
        [74, 24 + i * 17],
        [102, 24 + i * 17],
      ]);
    });
  },
  domino: (p) =>
    row(6, (i) => {
      const x = 10 + i * 24;
      p.box(x, 30, 18, 60, 3, p.fill(i ? 0 : 1, 0.3));
      p.path([
        [x, 60],
        [x + 18, 60],
      ]);
      p.disc(x + 9, 45, 2.5, p.fill(4, 0.8));
      p.disc(x + 9, 75, 2.5, p.fill(4, 0.8));
    }),
  wegweiser: (p) => {
    p.box(76, 10, 8, 104, 2, p.grey);
    p.path(
      [
        [80, 18],
        [132, 18],
        [146, 30],
        [132, 42],
        [80, 42],
      ],
      p.fill(3, 0.5),
      true,
    );
    p.path(
      [
        [80, 50],
        [30, 50],
        [16, 62],
        [30, 74],
        [80, 74],
      ],
      p.fill(2, 0.45),
      true,
    );
  },
  lagerregal: (p) => {
    row(3, (i) => p.box(10, 34 + i * 32, 140, 5, 1, p.grey));
    row(8, (i) => p.box(14 + (i % 3) * 46, 12 + Math.floor(i / 3) * 32, 38, 22, 2, p.fill(3, 0.45)));
    p.path([
      [10, 8],
      [10, 112],
    ]);
    p.path([
      [150, 8],
      [150, 112],
    ]);
  },
  karteikasten: (p) => {
    row(5, (i) => p.box(30 + i * 5, 14 + i * 9, 90, 60, 3, p.fill(i % 5, 0.3)));
    p.box(24, 62, 114, 48, 4, p.fill(3, 0.5));
  },
  schatztruhe: (p) => {
    p.box(22, 18, 116, 44, 18, p.fill(3, 0.5));
    p.box(22, 54, 116, 52, 4, p.fill(3, 0.35));
    p.box(70, 48, 20, 22, 3, p.fill(1, 0.5));
  },
};
