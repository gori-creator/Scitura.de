/**
 * Gezeichnete Ersatzgrafiken zu den Fotos, je auf einem Feld 160 × 120.
 */
import type { ImageKey } from './tiles';

export type Pts = readonly (readonly [number, number])[];
export interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
  arc: (x: number, y: number, r: number, a0: number, a1: number) => void;
  path: (pts: Pts, f?: string, close?: boolean) => void;
  line: (...pts: [number, number][]) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

const n = (k: number, f: (i: number) => void): void => {
  for (let i = 0; i < k; i++) f(i);
};

/** Spiralförmig angeordnete Punkte (Sonnenblume, Zapfen). */
const spiral = (p: Pen, cx: number, cy: number, count: number, scale: number, r: number, color: string): void =>
  n(count, (i) => {
    const a = i * 2.39996;
    const d = scale * Math.sqrt(i + 0.5);
    p.disc(cx + d * Math.cos(a), cy + d * Math.sin(a), r, color);
  });

export const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  sparschwein: (p) => {
    p.oval(80, 66, 48, 36, p.fill(1, 0.4));
    p.disc(124, 52, 18, p.fill(1, 0.4));
    p.oval(140, 58, 7, 9, p.fill(1, 0.6));
    p.disc(128, 46, 2.5, p.fill(1, 1));
    p.line([70, 32], [96, 32]);
    n(4, (i) => p.box(46 + i * 22, 96, 9, 16, 3, p.fill(1, 0.4)));
  },
  muenzen: (p) => {
    n(3, (i) => n(i * 2 + 2, (k) => p.oval(34 + i * 46, 100 - k * 9, 20, 7, p.fill(3, 0.55))));
  },
  fussball: (p) => {
    p.disc(80, 60, 46);
    p.path([[80, 42], [97, 55], [90, 75], [70, 75], [63, 55]], p.fill(0, 0.6), true);
    n(5, (i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      p.line([80 + 18 * Math.cos(a), 60 + 18 * Math.sin(a)], [80 + 46 * Math.cos(a), 60 + 46 * Math.sin(a)]);
    });
  },
  schneeflocke: (p) => {
    n(6, (i) => {
      const a = (i * Math.PI) / 3;
      const c = Math.cos(a);
      const s = Math.sin(a);
      p.line([80, 60], [80 + 50 * c, 60 + 50 * s]);
      p.path([[80 + 28 * c - 12 * s + 9 * c, 60 + 28 * s + 12 * c + 9 * s], [80 + 28 * c, 60 + 28 * s], [80 + 28 * c + 12 * s + 9 * c, 60 + 28 * s - 12 * c + 9 * s]]);
    });
  },
  seerose: (p) => {
    p.oval(62, 74, 44, 26, p.fill(2, 0.4));
    p.line([62, 74], [106, 66]);
    p.oval(122, 40, 24, 15, p.fill(2, 0.4));
    n(5, (i) => p.oval(62 + (i - 2) * 6, 64 + Math.abs(i - 2) * 2, 4, 11, p.fill(1, 0.35)));
  },
  petrischale: (p) => {
    p.oval(80, 62, 62, 46, p.grey);
    p.oval(80, 62, 54, 39, p.fill(3, 0.2));
    [[56, 48, 8], [96, 44, 5], [104, 70, 10], [70, 78, 6], [82, 60, 3], [50, 66, 4]].forEach(([x, y, r]) => p.disc(x!, y!, r!, p.fill(3, 0.7)));
  },
  bausteine: (p) => {
    n(4, (i) => p.box(20 + i * 30, 88, 28, 22, 2, p.fill(3)));
    n(3, (i) => p.box(35 + i * 30, 66, 28, 22, 2, p.fill(1, 0.35)));
    n(2, (i) => p.box(50 + i * 30, 44, 28, 22, 2, p.fill(0, 0.35)));
    p.path([[62, 44], [80, 20], [98, 44]], p.fill(3), true);
  },
  fliesen: (p) => {
    n(4, (i) => n(4, (j) => p.box(32 + i * 24, 12 + j * 24, 22, 22, 2, (i + j) % 2 ? p.fill(0, 0.4) : p.grey)));
  },
  treppe: (p) => {
    n(5, (i) => p.box(18 + i * 25, 100 - i * 18, 25, 10 + i * 18, 1, p.grey));
    p.line([8, 110], [152, 110]);
  },
  teller: (p) => {
    n(6, (i) => {
      p.oval(80, 98 - i * 11, 50, 11, p.grey);
      p.oval(80, 97 - i * 11, 34, 6);
    });
  },
  matroschka: (p) => {
    n(4, (i) => {
      const s = 1 - i * 0.2;
      const x = [32, 74, 108, 138][i]!;
      p.oval(x, 108 - 40 * s, 22 * s, 40 * s, p.fill(1, 0.35));
      p.disc(x, 108 - 58 * s, 12 * s, p.fill(3, 0.4));
    });
  },
  sanduhr: (p) => {
    p.box(44, 8, 72, 10, 3, p.fill(3));
    p.box(44, 102, 72, 10, 3, p.fill(3));
    p.path([[54, 18], [106, 18], [84, 60], [106, 102], [54, 102], [76, 60]], p.grey, true);
    p.path([[68, 102], [80, 80], [92, 102]], p.fill(3, 0.8), true);
  },
  sandkorn: (p) => {
    p.path([[46, 40], [86, 22], [122, 46], [114, 90], [70, 100], [38, 72]], p.fill(3, 0.4), true);
    p.path([[86, 22], [80, 58], [114, 90]]);
    p.path([[38, 72], [80, 58]]);
  },
  notizblock: (p) => {
    p.box(34, 14, 92, 96, 4, p.grey);
    n(7, (i) => p.disc(44 + i * 12, 14, 3.5));
    n(5, (i) => p.line([46, 36 + i * 15], [114, 36 + i * 15]));
  },
  laptop: (p) => {
    p.box(30, 18, 100, 70, 5, p.grey);
    p.box(37, 25, 86, 56, 2, p.fill(0, 0.3));
    p.path([[12, 92], [148, 92], [138, 106], [22, 106]], p.grey, true);
  },
  perlen: (p) => {
    p.line([6, 60], [154, 60]);
    n(8, (i) => p.disc(20 + i * 17, 60, 8, p.fill(i % 4, 0.6)));
  },
  buecher: (p) => {
    n(7, (i) => p.box(20 + i * 17, 36 + (i % 3) * 8, 14, 66 - (i % 3) * 8, 2, p.fill(i % 4, 0.45)));
    p.line([10, 104], [150, 104]);
  },
  haus: (p) => {
    p.box(38, 54, 84, 56, 2, p.grey);
    p.path([[28, 58], [80, 16], [132, 58]], p.fill(1, 0.4), true);
    p.box(70, 76, 20, 34, 2, p.fill(3, 0.5));
    p.box(46, 68, 16, 16, 2, p.fill(0, 0.35));
    p.box(98, 68, 16, 16, 2, p.fill(0, 0.35));
  },
  fahrrad: (p) => {
    p.disc(38, 80, 26);
    p.disc(122, 80, 26);
    p.path([[38, 80], [66, 44], [108, 44], [80, 80], [38, 80]]);
    p.line([66, 44], [80, 80]);
    p.path([[122, 80], [104, 32], [116, 28]]);
    p.line([58, 40], [74, 40]);
  },
  schokolade: (p) => {
    n(4, (i) => n(3, (j) => p.box(30 + i * 25, 24 + j * 25, 23, 23, 3, p.fill(3, 0.5))));
    p.line([80, 14], [80, 108]);
  },
  kuchen: (p) => {
    p.box(22, 22, 116, 78, 4, p.fill(3, 0.45));
    p.line([80, 22], [80, 100]);
    p.line([80, 61], [138, 61]);
    p.line([109, 61], [109, 100]);
    [[40, 40], [56, 70], [42, 84], [64, 46]].forEach(([x, y]) => p.disc(x!, y!, 4, p.fill(1, 0.8)));
  },
  karten: (p) => {
    n(4, (i) => p.box(36 + i * 14, 24 + i * 8, 52, 70, 6, i === 3 ? p.fill(0, 0.55) : p.grey));
  },
  ziegel: (p) => {
    n(4, (j) => n(5 - (j % 2), (i) => p.box(16 + i * 26 + (j % 2) * 13, 30 + j * 18, 24, 16, 1, p.fill(1, 0.4))));
    p.box(10, 104, 140, 8, 1, p.fill(3));
  },
  sonnenblume: (p) => {
    n(14, (i) => {
      const a = (i * Math.PI) / 7;
      p.disc(80 + 40 * Math.cos(a), 60 + 40 * Math.sin(a), 12, p.fill(3, 0.6));
    });
    p.disc(80, 60, 34, p.grey);
    spiral(p, 80, 60, 40, 4.6, 2.2, p.fill(3, 1));
  },
  hoelzer: (p) => {
    n(3, (i) => {
      p.line([30 + i * 34, 40], [58 + i * 34, 40]);
      p.line([30 + i * 34, 80], [58 + i * 34, 80]);
    });
    n(4, (i) => p.line([27 + i * 34, 45], [27 + i * 34, 75]));
    n(4, (i) => p.disc(27 + i * 34, 45, 3, p.fill(1, 1)));
  },
  tische: (p) => {
    n(3, (i) => {
      p.box(28 + i * 36, 46, 34, 28, 2, p.fill(3, 0.45));
      p.disc(45 + i * 36, 34, 8, p.fill(0, 0.45));
      p.disc(45 + i * 36, 86, 8, p.fill(0, 0.45));
    });
    p.disc(16, 60, 8, p.fill(0, 0.45));
    p.disc(148, 60, 8, p.fill(0, 0.45));
  },
  kino: (p) => {
    n(3, (j) => n(4, (i) => p.box(20 + i * 32 - j * 4, 22 + j * 32, 26, 22, 7, p.fill(1, 0.3 + j * 0.15))));
  },
  kegel: (p) => {
    n(4, (j) =>
      n(j + 1, (i) => {
        const x = 80 - j * 13 + i * 26;
        const y = 24 + j * 24;
        p.oval(x, y + 6, 8, 10, p.grey);
        p.disc(x, y - 6, 5, p.grey);
        p.line([x - 5, y + 2], [x + 5, y + 2]);
      }),
    );
  },
  reisbrett: (p) => {
    n(4, (i) => n(4, (j) => p.box(40 + i * 20, 20 + j * 20, 20, 20, 0, (i + j) % 2 ? p.fill(3, 0.55) : p.grey)));
    [1, 2, 4, 8].forEach((c, i) => n(c, (k) => p.disc(46 + i * 20 + (k % 3) * 4, 86 - Math.floor(k / 3) * 4, 1.8, p.fill(3, 1))));
  },
  kaninchen: (p) => {
    n(2, (i) => {
      const x = 50 + i * 60;
      p.oval(x, 84, 26, 22, p.grey);
      p.disc(x, 56, 15, p.grey);
      p.oval(x - 7, 28, 5, 18, p.fill(1, 0.3));
      p.oval(x + 7, 28, 5, 18, p.fill(1, 0.3));
      p.disc(x - 5, 53, 2, p.fill(0, 1));
      p.disc(x + 5, 53, 2, p.fill(0, 1));
    });
  },
  zapfen: (p) => {
    p.path([[80, 8], [116, 46], [106, 96], [80, 114], [54, 96], [44, 46]], p.fill(3, 0.4), true);
    n(5, (j) => n(3, (i) => p.arc(62 + i * 18 + (j % 2) * 9, 30 + j * 17, 9, 0.1, Math.PI - 0.1)));
  },
  romanesco: (p) => {
    n(5, (j) => n(j + 1, (i) => p.path([[80 - j * 12 + i * 24 - 12, 34 + j * 18], [80 - j * 12 + i * 24, 12 + j * 18], [80 - j * 12 + i * 24 + 12, 34 + j * 18]], p.fill(2, 0.45), true)));
  },
  flummi: (p) => {
    p.disc(46, 34, 16, p.fill(0, 0.6));
    p.path([[20, 100], [46, 50], [72, 100], [92, 70], [112, 100], [124, 84], [136, 100]]);
    p.line([10, 104], [150, 104]);
  },
  rechner: (p) => {
    p.box(46, 8, 68, 104, 8, p.grey);
    p.box(54, 16, 52, 22, 3, p.fill(2, 0.35));
    n(4, (j) => n(3, (i) => p.box(55 + i * 18, 46 + j * 16, 14, 11, 2, p.fill(0, 0.35))));
  },
  muenzglas: (p) => {
    p.box(46, 14, 68, 12, 4, p.fill(3));
    p.box(40, 26, 80, 86, 14, p.grey);
    n(12, (i) => p.oval(56 + (i % 4) * 16, 100 - Math.floor(i / 4) * 10, 9, 4, p.fill(3, 0.8)));
  },
  bandmass: (p) => {
    p.disc(52, 62, 36, p.fill(3, 0.55));
    p.disc(52, 62, 8, p.grey);
    p.box(52, 90, 100, 14, 2, p.grey);
    n(10, (i) => p.line([60 + i * 9, 90], [60 + i * 9, i % 2 ? 96 : 100]));
  },
};
