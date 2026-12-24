/** Ersatzzeichnungen für die Fotos (Feld 160 × 120), nur solange ein Foto fehlt. */
export type Pts = [number, number][];

export interface Pen {
  box(x: number, y: number, w: number, h: number, r?: number, color?: string): void;
  disc(x: number, y: number, r: number, color?: string): void;
  oval(x: number, y: number, rx: number, ry: number, color?: string): void;
  arc(x: number, y: number, r: number, a0: number, a1: number): void;
  path(pts: Pts, color?: string, close?: boolean): void;
  line(...pts: Pts): void;
  /** Reihenfarbe mit Deckkraft */
  fill(series: number, alpha?: number): string;
  grey: string;
}

/** Verzweigter Ast: an jeder Spitze zwei kürzere. */
function branch(p: Pen, x: number, y: number, len: number, angle: number, depth: number, spread = 0.55): void {
  const ex = x + len * Math.cos(angle);
  const ey = y + len * Math.sin(angle);
  p.line([x, y], [ex, ey]);
  if (depth <= 0) return;
  branch(p, ex, ey, len * 0.7, angle - spread, depth - 1, spread);
  branch(p, ex, ey, len * 0.7, angle + spread, depth - 1, spread);
}

const ragged = (x0: number, x1: number, y: number, amp: number, n: number): Pts =>
  Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y + amp * (((i * 37) % 11) / 11 - 0.5) + (amp / 2) * (((i * 13) % 5) / 5 - 0.4)]);

/** Vierbeiner als Silhouette: Körper, Kopf, Beine, Ohren und Schwanz. */
function beast(p: Pen, color: string, ear: number, tail: number): void {
  p.oval(70, 72, 36, 20, color);
  p.disc(108, 54, 16, color);
  p.path([[100, 42], [102, 42 - ear], [110, 40]], color, true);
  p.path([[110, 40], [119, 42 - ear], [118, 46]], color, true);
  for (const x of [46, 60, 84, 96]) p.box(x, 86, 8, 22, 3, color);
  p.path([[38, 66], [38 - tail, 56], [34, 76]], color, true);
  p.disc(113, 52, 2);
  p.disc(123, 58, 2.5);
}

function fishShape(p: Pen, color: string, ry: number): void {
  p.oval(76, 62, 50, ry, color);
  p.path([[124, 62], [146, 42], [140, 62], [146, 82]], color, true);
  p.disc(44, 56, 4);
  p.path([[62, 62 - ry], [82, 62 - ry - 14], [96, 62 - ry + 3]], color, true);
}

export const DRAWINGS = {
  petrischale: (p: Pen) => {
    p.oval(80, 62, 62, 48, p.grey);
    for (const [x, y, r] of [[60, 50, 9], [96, 44, 6], [86, 74, 11], [54, 78, 5], [112, 66, 7], [76, 36, 4]] as const) p.disc(x, y, r, p.fill(3));
  },
  teich: (p: Pen) => {
    p.oval(80, 66, 66, 42, p.fill(0, 0.35));
    for (const [x, y] of [[56, 56], [100, 80], [112, 52]] as const) p.oval(x, y, 11, 7, p.fill(2));
    for (const [x, y] of [[18, 46], [140, 40], [30, 98], [134, 96]] as const) p.line([x, y], [x + 3, y - 20], [x + 8, y]);
  },
  fisch: (p: Pen) => fishShape(p, p.fill(0, 0.4), 22),
  wald: (p: Pen) => {
    for (const [x, h] of [[30, 58], [62, 76], [96, 64], [128, 82]] as const) {
      p.box(x - 4, 92, 8, 16, 2, p.fill(3, 0.6));
      p.path([[x - 22, 94], [x, 94 - h], [x + 22, 94]], p.fill(2), true);
    }
  },
  wiese: (p: Pen) => {
    p.box(10, 76, 140, 32, 8, p.fill(2, 0.25));
    for (let x = 18; x < 146; x += 12) p.line([x, 82], [x + 2, 64 + ((x * 7) % 11)], [x + 6, 82]);
    for (const [x, y] of [[40, 56], [92, 48], [124, 58]] as const) {
      p.line([x, 80], [x, y]);
      p.disc(x, y, 6, p.fill(3));
    }
  },
  schneeflocke: (p: Pen) => {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const at = (r: number, d = 0): [number, number] => [80 + r * Math.cos(a + d), 60 + r * Math.sin(a + d)];
      p.line([80, 60], at(48));
      p.line(at(34, 0.22), at(24), at(34, -0.22));
    }
  },
  muschel: (p: Pen) => {
    p.path([[80, 104], [20, 66], [34, 34], [62, 18], [98, 18], [126, 34], [140, 66]], p.fill(3, 0.3), true);
    for (const x of [30, 50, 68, 92, 110, 130]) p.line([80, 104], [x, x === 30 || x === 130 ? 46 : 24]);
  },
  baumkrone: (p: Pen) => {
    for (const [x, y, r] of [[80, 50, 34], [52, 66, 24], [108, 66, 24], [80, 82, 24], [58, 40, 18], [104, 40, 18]] as const) p.disc(x, y, r, p.fill(2, 0.35));
  },
  blatt: (p: Pen) => {
    p.path([[20, 90], [46, 44], [90, 22], [142, 26], [126, 66], [80, 94]], p.fill(2, 0.4), true);
    p.line([20, 90], [136, 30]);
    for (const t of [0.25, 0.45, 0.65]) {
      const x = 20 + 116 * t;
      const y = 90 - 60 * t;
      p.line([x, y], [x + 8, y - 22]);
      p.line([x, y], [x + 24, y + 2]);
    }
  },
  wolke: (p: Pen) => {
    for (const [x, y, r] of [[50, 70, 22], [78, 54, 30], [108, 66, 26], [84, 76, 24]] as const) p.disc(x, y, r, p.grey);
  },
  strand: (p: Pen) => {
    p.box(8, 14, 144, 46, 6, p.fill(0, 0.15));
    p.path([[8, 60], [152, 52], [152, 82], [8, 74]], p.fill(0, 0.45), true);
    p.path([[8, 74], [152, 82], [152, 108], [8, 108]], p.fill(3, 0.4), true);
  },
  berg: (p: Pen) => {
    p.path([[8, 104], [34, 62], [44, 72], [70, 24], [86, 50], [96, 40], [124, 72], [134, 66], [152, 104]], p.grey, true);
    p.path([[60, 42], [70, 24], [80, 41], [72, 37], [66, 46]], p.fill(0, 0.2), true);
  },
  galaxie: (p: Pen) => {
    p.disc(80, 60, 11, p.fill(3, 0.6));
    for (const off of [0, Math.PI]) p.line(...Array.from({ length: 30 }, (_, i): [number, number] => [80 + (10 + 1.9 * i) * Math.cos(off + i * 0.18), 60 + (8 + 1.3 * i) * Math.sin(off + i * 0.18)]));
  },
  lupe: (p: Pen) => {
    p.disc(66, 52, 34, p.fill(0, 0.15));
    p.path([[88, 80], [98, 72], [132, 106], [122, 114]], p.fill(3, 0.6), true);
    p.arc(66, 52, 24, Math.PI * 1.05, Math.PI * 1.45);
  },
  laptop: (p: Pen) => {
    p.box(36, 18, 88, 62, 5, p.grey);
    p.box(42, 24, 76, 50, 2, p.fill(0, 0.3));
    p.path([[24, 82], [136, 82], [150, 100], [10, 100]], p.grey, true);
  },
  wuerfel: (p: Pen) => {
    p.box(42, 24, 76, 76, 14, p.grey);
    for (const [x, y] of [[60, 42], [80, 62], [100, 82], [100, 42], [60, 82]] as const) p.disc(x, y, 6, p.fill(0, 0.8));
  },
  muenze: (p: Pen) => {
    p.disc(80, 60, 46, p.fill(3, 0.45));
    p.disc(80, 60, 36);
    p.path([[80, 36], [87, 53], [106, 54], [91, 66], [96, 84], [80, 74], [64, 84], [69, 66], [54, 54], [73, 53]], p.fill(3, 0.6), true);
  },
  regenwolke: (p: Pen) => {
    for (const [x, y, r] of [[56, 48, 20], [82, 36, 26], [108, 48, 20]] as const) p.disc(x, y, r, p.grey);
    for (const x of [52, 74, 96, 116]) p.line([x, 76], [x - 7, 100]);
  },
  himmel: (p: Pen) => {
    p.box(8, 12, 144, 96, 8, p.fill(0, 0.2));
    for (const [x, y, r] of [[44, 48, 14], [60, 42, 18], [76, 50, 13], [108, 78, 12], [122, 74, 15]] as const) p.disc(x, y, r, p.grey);
  },
  kompass: (p: Pen) => {
    p.disc(80, 62, 46, p.grey);
    p.path([[80, 24], [90, 62], [70, 62]], p.fill(1, 0.7), true);
    p.path([[80, 100], [90, 62], [70, 62]], p.fill(0, 0.4), true);
  },
  thermometer: (p: Pen) => {
    p.box(72, 10, 16, 80, 8, p.grey);
    p.disc(80, 96, 16, p.fill(1, 0.7));
    p.box(76, 46, 8, 44, 3, p.fill(1, 0.7));
    for (let y = 22; y <= 70; y += 12) p.line([92, y], [102, y]);
  },
  abakus: (p: Pen) => {
    p.box(18, 14, 124, 92, 4);
    for (let k = 0; k < 4; k++) {
      const y = 30 + k * 20;
      p.line([18, y], [142, y]);
      for (let i = 0; i < 6; i++) p.disc(32 + i * 11 + (i > 2 + (k % 2) ? 40 : 0), y, 5, p.fill(k % 2, 0.6));
    }
  },
  notizblock: (p: Pen) => {
    p.box(36, 14, 88, 94, 5, p.grey);
    for (let y = 34; y < 100; y += 14) p.line([46, y], [114, y]);
    for (let x = 46; x < 120; x += 14) p.disc(x, 18, 3);
  },
  sonnenblume: (p: Pen) => {
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      p.oval(80 + 34 * Math.cos(a), 60 + 34 * Math.sin(a), 11, 11, p.fill(3, 0.5));
    }
    p.disc(80, 60, 26, p.fill(1, 0.4));
  },
  schneeschuhhase: (p: Pen) => {
    p.oval(70, 78, 36, 24, p.grey);
    p.disc(108, 56, 17, p.grey);
    p.oval(102, 26, 6, 20, p.grey);
    p.oval(117, 28, 6, 20, p.grey);
    p.disc(34, 74, 9, p.grey);
    p.oval(54, 101, 22, 7, p.grey);
    p.oval(102, 101, 15, 6, p.grey);
    p.disc(113, 52, 2.5);
  },
  luchs: (p: Pen) => {
    beast(p, p.fill(3, 0.45), 16, 8);
    p.line([102, 26], [100, 17]);
    p.line([119, 26], [122, 17]);
    for (const [x, y] of [[54, 68], [72, 78], [86, 66]] as const) p.disc(x, y, 3);
  },
  fuchs: (p: Pen) => {
    beast(p, p.fill(1, 0.45), 18, 30);
  },
  farn: (p: Pen) => {
    p.line([30, 108], [60, 66], [100, 34], [142, 14]);
    for (let i = 1; i < 9; i++) {
      const x = 30 + i * 12.4;
      const y = 108 - i * 10.5 + i * i * 0.05;
      const len = 30 - i * 2.6;
      branch(p, x, y, len * 0.55, -1.9, 1, 0.5);
      branch(p, x, y, len * 0.55, 0.35, 1, 0.5);
    }
  },
  felsenkueste: (p: Pen) => {
    p.box(8, 12, 144, 96, 6, p.fill(0, 0.3));
    p.path([[8, 12], ...ragged(14, 146, 58, 34, 22), [152, 12]], p.fill(3, 0.5), true);
  },
  flussdelta: (p: Pen) => {
    p.box(8, 12, 144, 96, 6, p.fill(2, 0.2));
    p.box(8, 92, 144, 16, 4, p.fill(0, 0.45));
    branch(p, 80, 12, 30, Math.PI / 2, 3, 0.45);
  },
  blitz: (p: Pen) => {
    p.box(8, 8, 144, 104, 8, p.fill(0, 0.25));
    p.line([88, 10], [72, 40], [86, 46], [62, 80], [70, 84], [52, 110]);
    p.line([72, 40], [46, 56], [42, 74]);
    p.line([86, 46], [108, 66], [104, 82], [120, 96]);
  },
  winterbaum: (p: Pen) => {
    branch(p, 80, 112, 32, -Math.PI / 2, 4, 0.5);
  },
  koralle: (p: Pen) => {
    branch(p, 60, 110, 26, -1.75, 3, 0.42);
    branch(p, 104, 110, 22, -1.35, 3, 0.42);
    p.box(30, 108, 104, 8, 4, p.fill(3, 0.4));
  },
  marienkaefer: (p: Pen) => {
    p.disc(62, 62, 34, p.fill(1, 0.7));
    p.line([62, 28], [62, 96]);
    for (const [x, y] of [[46, 52], [78, 52], [50, 78], [74, 78]] as const) p.disc(x, y, 5, p.fill(0, 0.9));
    p.disc(62, 26, 12, p.grey);
    for (const [x, y] of [[118, 78], [134, 62], [130, 94]] as const) p.oval(x, y, 9, 6, p.fill(2, 0.6));
  },
  hecht: (p: Pen) => fishShape(p, p.fill(2, 0.45), 15),
  feldstation: (p: Pen) => {
    p.box(54, 34, 52, 40, 4, p.grey);
    for (let y = 42; y < 72; y += 8) p.line([58, y], [102, y]);
    p.line([62, 74], [54, 110]);
    p.line([98, 74], [106, 110]);
    p.line([80, 34], [80, 14]);
    for (const x of [66, 94]) p.disc(x, 14, 6, p.fill(0, 0.5));
    p.line([66, 14], [94, 14]);
  },
} satisfies Record<string, (p: Pen) => void>;
