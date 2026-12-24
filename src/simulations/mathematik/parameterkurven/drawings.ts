/** Gezeichnete Ersatzgrafiken zu allen Fotos auf einem Feld von 160 × 120. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { View } from './common';
import type { ImageKey } from './tiles';

type Pts = readonly (readonly [number, number])[];
export interface Pen {
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  oval: (x: number, y: number, rx: number, ry: number, f?: string) => void;
  arc: (x: number, y: number, r: number, a: number, b: number) => void;
  path: (pts: Pts, f?: string, close?: boolean) => void;
  line: (...pts: [number, number][]) => void;
  /** Kurve (x(t), y(t)) für t von 0 bis 1 */
  curve: (f: (t: number) => [number, number], n?: number) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

export function withPen(v: View, r: Rect, f: (p: Pen) => void): void {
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
  g.lineWidth = 2.2;
  g.strokeStyle = withAlpha(th.text, 0.65);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const path = (pts: Pts, c?: string, close = false) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
    paint(c);
  };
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
    arc: (x, y, rad, a, b) => {
      g.beginPath();
      g.arc(x, y, rad, a, b);
      g.stroke();
    },
    path,
    line: (...pts) => path(pts),
    curve: (f2, n2 = 120) => path(Array.from({ length: n2 + 1 }, (_, i) => f2(i / n2))),
    fill: (i, a = 0.45) => withAlpha(th.series[i]!, a),
    grey: withAlpha(th.text, 0.12),
  });
  g.restore();
}

const n = (k: number, f: (i: number) => void): void => {
  for (let i = 0; i < k; i++) f(i);
};
const P = Math.PI;
const polar = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.cos(a), cy + r * Math.sin(a)];

const ball = (p: Pen) => {
  p.disc(80, 60, 50, p.fill(3, 0.65));
  p.line([30, 60], [130, 60]);
  p.line([80, 10], [80, 110]);
  p.arc(36, 60, 40, -0.9, 0.9);
  p.arc(124, 60, 40, P - 0.9, P + 0.9);
};

export const DRAWINGS: Record<ImageKey, (p: Pen) => void> = {
  rad: (p) => {
    p.disc(80, 56, 48);
    p.disc(80, 56, 41);
    n(12, (i) => p.line([80, 56], polar(80, 56, 41, (i * P) / 6 + 0.2)));
    p.disc(80, 56, 6, p.grey);
    p.line([6, 106], [154, 106]);
  },
  wagenrad: (p) => {
    p.disc(80, 54, 48, p.grey);
    p.disc(80, 54, 30, p.fill(0, 0.2));
    n(5, (i) => p.line([80, 54], polar(80, 54, 30, (i * 2 * P) / 5 - 1)));
    p.disc(80, 54, 8, p.grey);
    p.line([6, 102], [154, 102]);
  },
  uhr: (p) => {
    p.disc(80, 60, 52, p.grey);
    n(12, (i) => p.line(polar(80, 60, 45, (i * P) / 6), polar(80, 60, 50, (i * P) / 6)));
    p.line([80, 60], [80, 24]);
    p.line([80, 60], [106, 74]);
    p.disc(80, 60, 3, p.grey);
  },
  windrad: (p) => {
    p.path([[76, 112], [78, 44], [82, 44], [84, 112]], p.grey, true);
    n(3, (i) => {
      const a = -P / 2 + (i * 2 * P) / 3;
      p.path([polar(80, 44, 5, a + 1.3), polar(80, 44, 42, a), polar(80, 44, 5, a - 1.3)], p.fill(0, 0.3), true);
    });
    p.disc(80, 44, 6, p.grey);
  },
  leuchtturm: (p) => {
    p.path([[64, 110], [70, 36], [90, 36], [96, 110]], p.grey, true);
    p.box(68, 20, 24, 16, 2, p.fill(3, 0.8));
    p.box(65, 66, 30, 14, 1, p.fill(1, 0.7));
    p.line([100, 26], [146, 16]);
    p.line([100, 30], [146, 44]);
    p.line([60, 26], [14, 16]);
    p.line([60, 30], [14, 44]);
    p.line([20, 112], [140, 112]);
  },
  kompass: (p) => {
    p.disc(80, 62, 48, p.fill(3, 0.25));
    p.disc(80, 62, 40, p.grey);
    p.path([[80, 26], [88, 62], [72, 62]], p.fill(1, 0.85), true);
    p.path([[80, 98], [88, 62], [72, 62]], p.fill(0, 0.5), true);
    p.disc(80, 8, 6);
  },
  cd: (p) => {
    p.disc(80, 60, 50, p.fill(5, 0.3));
    p.disc(80, 60, 18, p.grey);
    p.disc(80, 60, 8);
    p.arc(80, 60, 38, P * 1.15, P * 1.5);
  },
  oszi: (p) => {
    p.box(10, 18, 140, 84, 8, p.grey);
    p.box(20, 28, 88, 64, 3, p.fill(0, 0.18));
    p.curve((t) => [64 + 34 * Math.sin(3 * 2 * P * t + P / 2), 60 + 24 * Math.sin(2 * 2 * P * t)], 200);
    n(3, (i) => p.disc(130, 36 + i * 22, 8));
  },
  basketball: ball,
  fussball: (p) => {
    p.disc(80, 60, 50);
    p.path([polar(80, 60, 18, -P / 2), polar(80, 60, 18, -P / 10), polar(80, 60, 18, (3 * P) / 10), polar(80, 60, 18, (7 * P) / 10), polar(80, 60, 18, (11 * P) / 10)], p.grey, true);
    n(5, (i) => p.line(polar(80, 60, 18, -P / 2 + (i * 2 * P) / 5), polar(80, 60, 50, -P / 2 + (i * 2 * P) / 5)));
  },
  turbine: (p) => {
    p.disc(80, 60, 30, p.grey);
    n(16, (i) => {
      const [x, y] = polar(80, 60, 42, (i * P) / 8);
      p.oval(x, y, 7, 7, p.fill(0, 0.3));
    });
    p.disc(80, 60, 8, p.grey);
  },
  sonnenblume: (p) => {
    n(14, (i) => {
      const [x, y] = polar(80, 56, 38, (i * P) / 7);
      p.oval(x, y, 11, 11, p.fill(3, 0.8));
    });
    p.disc(80, 56, 28, p.fill(1, 0.45));
    n(60, (i) => {
      const [x, y] = polar(80, 56, 3.3 * Math.sqrt(i), i * 2.39996);
      p.disc(x, y, 1.2);
    });
    p.line([80, 96], [80, 118]);
  },
  galaxie: (p) => {
    n(2, (k) => p.curve((t) => polar(80, 60, 6 * Math.exp(1.0 * t * 2.2), k * P + t * 5.2)));
    p.disc(80, 60, 9, p.fill(3, 0.8));
  },
  stoppuhr: (p) => {
    p.disc(80, 66, 46, p.grey);
    p.box(72, 8, 16, 10, 2, p.fill(3, 0.6));
    p.line([80, 18], [80, 20]);
    n(12, (i) => p.line(polar(80, 66, 39, (i * P) / 6), polar(80, 66, 44, (i * P) / 6)));
    p.line([80, 66], [80, 28]);
  },
  lautsprecher: (p) => {
    p.box(46, 8, 68, 106, 6, p.grey);
    p.disc(80, 34, 13);
    p.disc(80, 80, 27, p.fill(0, 0.3));
    p.disc(80, 80, 9, p.grey);
  },
  stimmgabel: (p) => {
    p.path([[62, 8], [62, 60], [98, 60], [98, 8]]);
    p.line([80, 60], [80, 112]);
    p.arc(62, 34, 14, P * 0.7, P * 1.3);
    p.arc(98, 34, 14, -P * 0.3, P * 0.3);
  },
  roboter: (p) => {
    p.oval(80, 58, 54, 40, p.grey);
    p.oval(80, 44, 30, 18, p.fill(0, 0.2));
    p.box(18, 58, 14, 34, 6, p.fill(2, 0.5));
    p.box(128, 58, 14, 34, 6, p.fill(2, 0.5));
    p.curve((t) => [14 + 132 * t, 108 + 6 * Math.sin(4 * P * t)]);
  },
  ballon: (p) => {
    p.oval(80, 46, 36, 40, p.fill(1, 0.5));
    p.arc(80, 46, 18, P * 0.5, P * 1.5);
    p.line([56, 74], [72, 96]);
    p.line([104, 74], [88, 96]);
    p.box(68, 96, 24, 18, 3, p.fill(3, 0.6));
  },
  satellit: (p) => {
    p.box(66, 40, 28, 36, 4, p.fill(3, 0.6));
    n(2, (i) => {
      const x = 10 + i * 100;
      p.box(x, 46, 40, 24, 2, p.fill(0, 0.5));
      p.line([x + 20, 46], [x + 20, 70]);
      p.line([i ? 94 : 66, 58], [i ? 110 : 50, 58]);
    });
    p.disc(80, 92, 12, p.grey);
    p.line([80, 76], [80, 80]);
  },
  sonne: (p) => {
    p.disc(80, 60, 30, p.fill(3, 0.85));
    n(12, (i) => p.line(polar(80, 60, 38, (i * P) / 6), polar(80, 60, 52, (i * P) / 6)));
  },
  erde: (p) => {
    p.disc(80, 60, 50, p.fill(0, 0.45));
    p.path([[56, 28], [86, 20], [94, 42], [74, 56], [52, 50]], p.fill(2, 0.6), true);
    p.path([[90, 70], [114, 62], [110, 90], [94, 98]], p.fill(2, 0.6), true);
  },
  zielscheibe: (p) => {
    p.disc(80, 54, 46, p.fill(1, 0.55));
    p.disc(80, 54, 32);
    p.disc(80, 54, 18, p.fill(1, 0.55));
    p.disc(80, 54, 6, p.grey);
    p.line([80, 100], [80, 118]);
  },
  kugel: (p) => {
    p.disc(80, 62, 46, p.grey);
    p.arc(62, 46, 16, P * 1.05, P * 1.6);
  },
  geodreieck: (p) => {
    p.path([[10, 100], [150, 100], [80, 30]], p.fill(0, 0.18), true);
    p.path([[52, 86], [108, 86], [80, 58]], p.grey, true);
    n(11, (i) => p.line([26 + i * 11, 100], [26 + i * 11, 94]));
  },
  nautilus: (p) => {
    p.disc(80, 60, 52, p.fill(3, 0.25));
    p.curve((t) => polar(84, 64, 4 * Math.exp(2.6 * t), t * 4.6 * P), 200);
    n(8, (i) => {
      const t = 0.45 + i * 0.065;
      p.line(polar(84, 64, 4 * Math.exp(2.6 * t), t * 4.6 * P), polar(84, 64, 1.5 * Math.exp(2.6 * t), t * 4.6 * P + 0.5));
    });
  },
  brunnen: (p) => {
    p.box(22, 92, 116, 18, 6, p.grey);
    p.oval(80, 92, 58, 8, p.fill(0, 0.45));
    n(3, (i) => {
      const w = 22 + i * 16;
      for (const s of [-1, 1]) p.curve((t) => [80 + s * w * t, 90 - 4 * (70 - i * 16) * t * (1 - t)], 40);
    });
  },
  schablone: (p) => {
    p.disc(80, 60, 52, p.fill(4, 0.3));
    p.disc(80, 60, 38);
    p.disc(92, 60, 24, p.grey);
    n(18, (i) => p.line(polar(92, 60, 24, (i * P) / 9), polar(92, 60, 27, (i * P) / 9)));
    n(3, (i) => p.disc(84 + i * 8, 56 + i * 4, 2));
  },
  getriebe: (p) => {
    p.disc(80, 60, 54, p.fill(0, 0.2));
    p.disc(80, 60, 45);
    n(3, (i) => {
      const [x, y] = polar(80, 60, 30, -P / 2 + (i * 2 * P) / 3);
      p.disc(x, y, 14, p.grey);
      p.disc(x, y, 3);
    });
    p.disc(80, 60, 15, p.fill(3, 0.6));
  },
  zahnraeder: (p) => {
    const gear = (x: number, y: number, r: number, teeth: number, f: string) => {
      const pts: [number, number][] = [];
      for (let i = 0; i < teeth * 4; i++) pts.push(polar(x, y, i % 4 < 2 ? r + 4 : r - 3, (i * P) / (teeth * 2)));
      p.path(pts, f, true);
      p.disc(x, y, 5);
    };
    gear(56, 62, 32, 14, p.grey);
    gear(115, 46, 22, 10, p.fill(3, 0.5));
  },
  reflektor: (p) => {
    p.disc(80, 56, 46);
    n(8, (i) => p.line([80, 56], polar(80, 56, 46, (i * P) / 4)));
    p.box(98, 34, 18, 10, 2, p.fill(1, 0.85));
    p.line([6, 104], [154, 104]);
  },
  radar: (p) => {
    p.disc(80, 60, 52, p.fill(2, 0.18));
    p.disc(80, 60, 34);
    p.disc(80, 60, 16);
    p.line([28, 60], [132, 60]);
    p.line([80, 8], [80, 112]);
    p.path([[80, 60], [118, 24], [128, 40]], p.fill(2, 0.5), true);
    p.disc(104, 80, 3, p.fill(3, 1));
  },
  mikrofon: (p) => {
    p.oval(80, 40, 22, 30, p.grey);
    n(5, (i) => p.line([62, 22 + i * 9], [98, 22 + i * 9]));
    p.path([[66, 66], [94, 66], [86, 112], [74, 112]], p.fill(0, 0.4), true);
  },
  tasse: (p) => {
    p.disc(72, 60, 48, p.grey);
    p.disc(72, 60, 40, p.fill(3, 0.45));
    p.arc(128, 60, 16, -P / 2, P / 2);
    p.curve((t) => {
      const a = -P / 2 + P * t;
      return [72 + 20 * (1.5 * Math.cos(a) - 0.5 * Math.cos(3 * a)) * 0.9 - 4, 60 + 20 * (1.5 * Math.sin(a) - 0.5 * Math.sin(3 * a)) * 0.9];
    });
  },
  bluete: (p) => {
    n(4, (i) => {
      const [x, y] = polar(80, 60, 28, (i * P) / 2 + P / 4);
      p.disc(x, y, 22, p.fill(1, 0.4));
    });
    p.disc(80, 60, 11, p.fill(3, 0.9));
  },
  schlauch: (p) => {
    p.curve((t) => polar(78, 60, 8 + 46 * t, t * 8 * P), 300);
    p.path([[132, 60], [146, 66], [154, 66]]);
    p.box(144, 60, 12, 12, 2, p.fill(3, 0.7));
  },
  sandpendel: (p) => {
    p.line([30, 6], [80, 60]);
    p.line([130, 6], [80, 60]);
    p.path([[70, 56], [90, 56], [80, 80]], p.fill(0, 0.5), true);
    p.oval(80, 96, 66, 20, p.fill(3, 0.4));
    p.curve((t) => [80 + 46 * Math.sin(2 * 2 * P * t + 0.6), 96 + 13 * Math.sin(3 * 2 * P * t)], 200);
  },
};
