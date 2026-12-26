/** Gezeichnete Ersatzgrafiken auf 160 × 120, solange ein Foto fehlt (Gegenstände, keine Figuren). */
import type { ImageKey } from './tiles';

export interface Pen {
  g: CanvasRenderingContext2D;
  box: (x: number, y: number, w: number, h: number, rad?: number, f?: string) => void;
  disc: (x: number, y: number, r: number, f?: string) => void;
  path: (pts: readonly (readonly [number, number])[], f?: string, close?: boolean) => void;
  fill: (i: number, a?: number) => string;
  grey: string;
}

type Draw = (p: Pen) => void;

const screen: Draw = (p) => {
  p.box(20, 18, 120, 74, 5, p.fill(0, 0.5));
  p.path([[64, 108], [96, 108]]);
  p.path([[80, 92], [80, 108]]);
};
const lamp: Draw = (p) => {
  p.disc(80, 46, 30, p.fill(3, 0.45));
  p.box(66, 74, 28, 26, 3, p.grey);
  p.path([[68, 84], [92, 84]]);
  p.path([[68, 92], [92, 92]]);
};
const wheels = (p: Pen, y: number, r: number): void => {
  p.disc(44, y, r, p.grey);
  p.disc(116, y, r, p.grey);
};
const vehicle: Draw = (p) => {
  p.path([[18, 82], [24, 62], [48, 58], [64, 38], [108, 38], [126, 58], [144, 64], [144, 82]], p.fill(0, 0.5), true);
  p.disc(46, 86, 12, p.grey);
  p.disc(116, 86, 12, p.grey);
};
const bike: Draw = (p) => {
  wheels(p, 82, 26);
  p.path([[44, 82], [68, 50], [100, 50], [80, 82], [44, 82]]);
  p.path([[68, 50], [80, 82]]);
  p.path([[100, 50], [116, 82]]);
  p.path([[62, 40], [76, 40]]);
  p.path([[98, 40], [110, 36]]);
};
const stairsShape: Draw = (p) => {
  p.path([[14, 106], [14, 90], [42, 90], [42, 72], [70, 72], [70, 54], [98, 54], [98, 36], [146, 36], [146, 106]], p.grey, true);
  p.path([[20, 68], [104, 14]]);
};
const panel: Draw = (p) => {
  p.path([[30, 30], [140, 30], [126, 90], [16, 90]], p.fill(0, 0.55), true);
  for (const x of [52, 80, 108]) p.path([[x + 12, 30], [x - 4, 90]]);
  p.path([[24, 60], [132, 60]]);
  p.path([[70, 90], [70, 108]]);
};
const plug: Draw = (p) => {
  p.box(20, 46, 120, 40, 8, p.grey);
  for (const x of [44, 80, 116]) {
    p.disc(x, 66, 13, p.fill(0, 0.3));
    p.disc(x - 5, 66, 2);
    p.disc(x + 5, 66, 2);
  }
  p.path([[140, 66], [156, 76], [156, 108]]);
};

export const DRAWINGS: Record<ImageKey, Draw> = {
  construction: (p) => {
    for (const y of [42, 66, 90]) p.path([[20, y], [110, y]]);
    for (const x of [20, 50, 80, 110]) p.path([[x, 24], [x, 108]]);
    p.path([[136, 108], [136, 12], [80, 12]]);
  },
  reservoir: (p) => {
    p.path([[0, 60], [44, 30], [80, 58], [118, 22], [160, 56], [160, 66], [0, 66]], p.fill(2, 0.4), true);
    p.box(0, 66, 160, 54, 0, p.fill(0, 0.35));
  },
  countryside: (p) => {
    p.box(0, 70, 160, 50, 0, p.fill(2, 0.4));
    p.path([[62, 120], [74, 70], [86, 70], [112, 120]], p.grey, true);
    p.disc(128, 30, 12, p.fill(3, 0.8));
  },
  bicycle: bike,
  kettle: (p) => {
    p.path([[48, 104], [56, 40], [104, 40], [112, 104]], p.fill(0, 0.35), true);
    p.path([[104, 50], [132, 56], [128, 90], [110, 92]]);
    p.path([[56, 44], [34, 32], [54, 58]], p.grey, true);
    p.box(62, 30, 36, 10, 4, p.grey);
  },
  tv: screen,
  laptop: (p) => {
    p.box(36, 24, 88, 58, 5, p.fill(0, 0.45));
    p.path([[24, 98], [36, 84], [124, 84], [136, 98]], p.grey, true);
  },
  vacuum: (p) => {
    p.box(30, 68, 60, 34, 14, p.fill(1, 0.45));
    p.disc(46, 104, 8, p.grey);
    p.path([[88, 80], [112, 56], [130, 20]]);
    p.path([[130, 100], [112, 56]]);
    p.box(116, 100, 34, 10, 4, p.grey);
  },
  bulb: lamp,
  climber: stairsShape,
  climber2: stairsShape,
  climber3: stairsShape,
  climber4: stairsShape,
  front: stairsShape,
  stone: (p) => p.box(20, 30, 120, 60, 4, p.grey),
  turbine: (p) => {
    p.disc(80, 60, 44, p.grey);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      p.path([[80, 60], [80 + 44 * Math.cos(a), 60 + 44 * Math.sin(a)]]);
      p.disc(80 + 44 * Math.cos(a + 0.2), 60 + 44 * Math.sin(a + 0.2), 8, p.fill(0, 0.4));
    }
    p.disc(80, 60, 8, p.fill(3, 0.7));
  },
  stairwell: stairsShape,
  crane: (p) => {
    p.path([[46, 112], [46, 18]]);
    p.path([[56, 112], [56, 18]]);
    for (let y = 30; y < 108; y += 18) p.path([[46, y], [56, y + 14]]);
    p.path([[14, 18], [148, 18]]);
    p.path([[118, 18], [118, 70]]);
    p.box(104, 70, 28, 18, 2, p.fill(1, 0.5));
    p.box(14, 20, 20, 14, 2, p.grey);
  },
  pallet: (p) => {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) p.box(32 + c * 24 + (r % 2) * 4, 36 + r * 14, 22, 12, 1, p.fill(1, 0.55));
    p.box(26, 94, 110, 10, 2, p.grey);
  },
  washer: (p) => {
    p.box(42, 14, 76, 94, 6, p.grey);
    p.path([[42, 34], [118, 34]]);
    p.disc(80, 70, 27, p.fill(0, 0.35));
    p.disc(56, 24, 4);
  },
  ledlamp: (p) => {
    p.path([[54, 52], [62, 22], [98, 22], [106, 52], [90, 74], [70, 74]], p.fill(2, 0.45), true);
    p.box(68, 74, 24, 28, 3, p.grey);
  },
  toaster: (p) => {
    p.box(34, 46, 92, 56, 12, p.grey);
    p.path([[52, 46], [52, 24], [76, 24], [76, 46]], p.fill(3, 0.5));
    p.path([[88, 46], [88, 28], [110, 28], [110, 46]], p.fill(3, 0.5));
  },
  windmill: (p) => {
    p.path([[76, 112], [79, 46], [81, 46], [84, 112]], p.grey, true);
    for (const [x, y] of [[80, 6], [118, 66], [42, 66]] as const) p.path([[80, 46], [x, y]]);
    p.disc(80, 46, 5, p.grey);
  },
  coalplant: (p) => {
    p.path([[20, 108], [28, 40], [62, 40], [70, 108]], p.grey, true);
    p.box(84, 66, 54, 42, 2, p.fill(1, 0.3));
    p.box(120, 20, 10, 46, 1, p.grey);
    p.path([[44, 34], [38, 24], [50, 16], [44, 6]]);
  },
  pylon: (p) => {
    p.path([[54, 112], [72, 10], [88, 10], [106, 112]]);
    for (const y of [28, 46]) p.path([[34, y], [126, y]]);
    p.path([[62, 70], [100, 100]]);
    p.path([[98, 70], [60, 100]]);
  },
  solarpanel: panel,
  phone: (p) => {
    p.box(56, 10, 48, 100, 9, p.grey);
    p.box(60, 20, 40, 78, 3, p.fill(0, 0.45));
  },
  charger: (p) => {
    p.box(30, 36, 48, 48, 8, p.grey);
    p.path([[46, 36], [46, 22]]);
    p.path([[62, 36], [62, 22]]);
    p.path([[78, 60], [112, 60], [118, 96], [140, 96]]);
  },
  ecar: (p) => {
    vehicle(p);
    p.path([[88, 44], [80, 56], [92, 56], [84, 70]], p.fill(3, 0.8));
  },
  car: vehicle,
  fridge: (p) => {
    p.box(50, 8, 60, 106, 6, p.grey);
    p.path([[50, 44], [110, 44]]);
    p.path([[58, 24], [58, 36]]);
    p.path([[58, 52], [58, 74]]);
  },
  motor: (p) => {
    p.box(36, 36, 76, 52, 8, p.fill(0, 0.4));
    for (let x = 48; x < 108; x += 12) p.path([[x, 36], [x, 88]]);
    p.box(112, 56, 30, 12, 2, p.grey);
    p.box(44, 88, 60, 10, 2, p.grey);
  },
  stopwatch: (p) => {
    p.disc(80, 66, 40, p.grey);
    p.box(72, 12, 16, 12, 2, p.grey);
    p.path([[80, 66], [80, 36]]);
    p.path([[80, 66], [102, 74]]);
  },
  pump: (p) => {
    p.disc(66, 64, 34, p.fill(0, 0.4));
    p.box(96, 52, 34, 24, 3, p.grey);
    p.box(56, 12, 20, 20, 2, p.grey);
    p.box(40, 100, 56, 10, 2, p.grey);
  },
  stairs: stairsShape,
  socket: plug,
  // Runde 180 (neu bestellt)
  lift: (p) => {
    p.box(34, 10, 92, 104, 3, p.grey);
    p.box(44, 24, 36, 86, 1, p.fill(0, 0.3));
    p.box(80, 24, 36, 86, 1, p.fill(0, 0.3));
    p.path([[72, 17], [80, 12], [88, 17]]);
  },
  horse: (p) => {
    const coat = p.fill(3, 0.6);
    // Beine (hinten zuerst), Rumpf mit Hals und Kopf, Mähne, Schweif
    p.path([[54, 66], [48, 86], [51, 110], [57, 110], [55, 87], [64, 72]], coat, true);
    p.path([[94, 68], [93, 88], [91, 110], [97, 110], [99, 88], [103, 68]], coat, true);
    p.path(
      [
        [40, 50], [46, 44], [58, 42], [74, 45], [88, 42], [98, 34], [106, 22], [113, 15], [116, 9], [119, 15],
        [126, 21], [136, 32], [135, 37], [129, 38], [120, 33], [116, 38], [112, 50], [109, 62], [106, 71], [107, 88], [106, 110],
        [100, 110], [100, 89], [95, 73], [80, 76], [64, 73], [56, 78], [51, 87], [45, 97], [44, 110], [38, 110], [39, 95], [43, 84], [40, 68],
      ],
      coat,
      true,
    );
    p.path([[113, 14], [104, 17], [96, 27], [87, 40], [97, 36], [106, 24]], p.grey, true);
    p.path([[41, 49], [32, 54], [28, 68], [30, 86], [36, 74], [40, 60]], p.grey, true);
    p.disc(121, 22, 1.2);
  },
  ebike: (p) => {
    bike(p);
    p.box(70, 58, 26, 12, 3, p.fill(2, 0.7));
  },
  cyclist: bike,
  meter: (p) => {
    p.box(42, 10, 76, 100, 8, p.grey);
    p.box(52, 28, 56, 22, 3, p.fill(0, 0.4));
    p.disc(80, 78, 16, p.fill(3, 0.4));
    p.path([[80, 78], [90, 68]]);
  },
  waterwheel: (p) => {
    p.disc(74, 62, 40);
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5;
      p.path([[74, 62], [74 + 46 * Math.cos(a), 62 + 46 * Math.sin(a)]]);
    }
    p.box(0, 94, 160, 20, 0, p.fill(0, 0.4));
  },
  dam: (p) => {
    p.box(0, 36, 70, 78, 0, p.fill(0, 0.4));
    p.path([[66, 30], [96, 30], [124, 114], [66, 114]], p.grey, true);
    p.path([[124, 104], [160, 104]]);
  },
  ergometer: (p) => {
    p.disc(108, 78, 26, p.grey);
    p.path([[30, 110], [130, 110]]);
    p.path([[108, 78], [66, 52], [50, 110]]);
    p.path([[54, 46], [74, 46]]);
    p.path([[108, 78], [120, 30], [134, 30]]);
  },
  escalator: (p) => {
    p.path([[10, 108], [40, 108], [118, 40], [150, 40], [150, 56], [124, 56], [50, 116], [10, 116]], p.grey, true);
    p.path([[10, 92], [36, 92], [112, 26], [150, 26]]);
  },
};
