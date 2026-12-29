/** Skelett von vorn, sachlich und freundlich. Entwurfsraum 220 × 436. */
import { withAlpha } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { blob, bodyColors, knob, longBone, shade, type BodyColors, type P } from './bones';
import type { BoneId } from './model';

export const SKELETON = { w: 220, h: 436 };

/** Punkt am Knochen (linke Bildseite; für die rechte spiegeln) */
export const BONE_AT: Record<BoneId, P> = {
  schaedel: [96, 22],
  schluessel: [84, 79],
  schulterblatt: [146, 88],
  oberarm: [61, 122],
  brustbein: [111, 112],
  rippen: [146, 134],
  wirbel: [111, 186],
  speiche: [41, 208],
  elle: [50, 212],
  hand: [36, 254],
  becken: [138, 224],
  oberschenkel: [88, 288],
  kniescheibe: [126, 332],
  schienbein: [123, 372],
  wadenbein: [85, 382],
  fuss: [130, 424],
};

interface Paint {
  fill: string;
  edge: string;
  w: number;
}

/** Zeichnet das Skelett; `mark` wird farbig hervorgehoben */
export function drawSkeleton(v: PanelView, mark: BoneId | null): void {
  const g = v.g;
  const c = bodyColors(v);
  const hi = v.th.series[4]!;
  const paint = (id: BoneId): Paint => (mark === id ? { fill: mixColor(c.bone, hi, 0.55), edge: hi, w: 2 } : { fill: c.bone, edge: c.edge, w: 0.9 });
  const tone = (id: BoneId): BodyColors => {
    const p = paint(id);
    return mark === id ? { ...c, bone: p.fill, boneLight: mixColor(p.fill, '#ffffff', 0.4), boneDark: mixColor(hi, '#000000', 0.2), edge: hi } : c;
  };
  const fillShape = (id: BoneId, x0: number, x1: number, y: number) => {
    const p = paint(id);
    shade(g, x0, y, x1, y, mixColor(p.fill, '#ffffff', 0.45), p.fill, mixColor(p.fill, mark === id ? hi : '#7a5a2c', 0.28), p.edge, p.w);
  };
  const long = (id: BoneId, a: P, b: P, w: number, wa: number, wb: number) => {
    const t = tone(id);
    longBone(g, a, b, w, wa, wb, t, t.bone, t.edge);
  };
  const stroke = (id: BoneId, width: number, path: () => void) => {
    const p = paint(id);
    g.lineCap = 'round';
    path();
    g.strokeStyle = p.edge;
    g.lineWidth = width + p.w * 1.6;
    g.stroke();
    path();
    g.strokeStyle = p.fill;
    g.lineWidth = width;
    g.stroke();
  };
  const both = (draw: () => void) => {
    draw();
    g.save();
    g.translate(SKELETON.w, 0);
    g.scale(-1, 1);
    draw();
    g.restore();
  };
  /** Licht auch auf der gespiegelten Seite */
  const M = 110;

  // Schulterblätter liegen hinten
  both(() => {
    blob(g, [[72, 82], [92, 86], [98, 92], [90, 112], [84, 128], [78, 112]], 0.6);
    fillShape('schulterblatt', 70, 100, 100);
  });
  // Wirbelsäule
  for (let i = 0; i < 18; i++) {
    const y = 58 + i * 9;
    const w = 9 + i * 0.55;
    blob(g, [[M - w / 2, y], [M, y - 0.8], [M + w / 2, y], [M + w / 2 + 1.5, y + 3.6], [M + w / 2 - 0.5, y + 7], [M - w / 2 + 0.5, y + 7], [M - w / 2 - 1.5, y + 3.6]], 0.7);
    fillShape('wirbel', M - w / 2, M + w / 2, y);
  }
  // Rippen
  both(() => {
    for (let i = 0; i < 7; i++) {
      const y = 92 + i * 11;
      const out = [34, 40, 44, 46, 45, 41, 34][i]!;
      stroke('rippen', 4.4, () => {
        g.beginPath();
        g.moveTo(104, y - 2);
        g.bezierCurveTo(104 - out * 0.7, y - 6, 110 - out, y + 4, 110 - out, y + 13);
        g.bezierCurveTo(110 - out, y + 20, 110 - out * 0.55, y + 17, i < 5 ? 103 : 110 - out * 0.35, y + 11 + (i < 5 ? 0 : 5));
      });
    }
  });
  // Brustbein
  blob(g, [[104, 86], [116, 86], [114, 100], [113.5, 134], [110, 146], [106.5, 134], [106, 100]], 0.6);
  fillShape('brustbein', 104, 116, 100);
  both(() =>
    stroke('schluessel', 5, () => {
      g.beginPath();
      g.moveTo(104, 84);
      g.bezierCurveTo(94, 80, 84, 86, 70, 76);
    }),
  );
  // Arme
  both(() => {
    long('oberarm', [68, 88], [50, 164], 7, 12, 12);
    knob(g, 68, 86, 6.8, tone('oberarm'), tone('oberarm').bone);
    long('elle', [53.5, 168], [44, 236], 4, 8, 5);
    long('speiche', [45.5, 170], [35, 236], 4, 6, 8.5);
    const t = tone('hand');
    for (const [x, y] of [[34, 241], [39, 242], [44, 241], [33, 246], [38, 247], [43, 246]] as const) knob(g, x, y, 2.9, t, t.bone);
    for (const [a, b, d] of [[[31, 247], [21, 260], [17, 269]], [[34, 250], [27, 268], [24, 282]], [[37, 251], [33, 270], [31.5, 288]], [[40, 251], [39, 269], [39, 285]], [[43, 250], [45, 266], [46.5, 278]]] as const) {
      long('hand', a, b, 2.6, 3.8, 3.8);
      long('hand', [b[0] + (d[0] - b[0]) * 0.1, b[1] + (d[1] - b[1]) * 0.1], d, 2, 3.2, 2.8);
    }
  });
  // Becken
  both(() => {
    blob(g, [[104, 214], [92, 206], [76, 206], [70, 216], [78, 232], [90, 240], [94, 252], [106, 252], [109, 242], [99, 236], [102, 224]], 0.8);
    fillShape('becken', 70, 108, 222);
    g.beginPath();
    g.ellipse(100, 244, 4.2, 3.4, 0.4, 0, Math.PI * 2);
    g.fillStyle = withAlpha(mixColor(c.boneDark, '#000000', 0.3), 0.55);
    g.fill();
  });
  blob(g, [[99, 208], [110, 206], [121, 208], [115, 226], [110, 240], [105, 226]], 0.7);
  fillShape('becken', 99, 121, 220);
  // Beine
  both(() => {
    long('oberschenkel', [79, 248], [95, 325], 9, 14, 17);
    long('oberschenkel', [89, 238], [78, 250], 8, 10, 10);
    knob(g, 89.5, 237, 7.2, tone('oberschenkel'), tone('oberschenkel').bone);
    long('wadenbein', [85, 345], [89, 414], 3.6, 7, 7);
    long('schienbein', [96.5, 340], [96, 412], 7.5, 17, 11);
    const k = tone('kniescheibe');
    knob(g, 95, 332, 6.4, k, k.bone);
    const t = tone('fuss');
    for (const [x, y, r] of [[92, 418, 5], [99, 419, 4.2], [87, 422, 4]] as const) knob(g, x, y, r, t, t.bone);
    for (const [a, b] of [[[86, 424], [73, 432]], [[89, 425], [81, 434]], [[93, 425], [89, 435]], [[97, 424], [96, 435]], [[101, 423], [104, 434]]] as const) long('fuss', a, b, 2.6, 3.8, 4);
  });
  // Schädel
  const p = paint('schaedel');
  blob(g, [[110, 4], [127, 9], [134, 26], [131, 40], [123, 46], [120, 56], [110, 60], [100, 56], [97, 46], [89, 40], [86, 26], [93, 9]], 0.85);
  shade(g, 86, 20, 134, 34, mixColor(p.fill, '#ffffff', 0.45), p.fill, mixColor(p.fill, mark === 'schaedel' ? hi : '#7a5a2c', 0.25), p.edge, p.w);
  g.fillStyle = withAlpha(mixColor(c.boneDark, '#000000', 0.2), 0.7);
  for (const x of [101, 119]) {
    g.beginPath();
    g.ellipse(x, 33, 5.4, 4.8, 0, 0, Math.PI * 2);
    g.fill();
  }
  blob(g, [[110, 39], [112.6, 45], [107.4, 45]], 0.6);
  g.fill();
  g.strokeStyle = withAlpha(c.boneDark, 0.8);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(101, 50);
  g.quadraticCurveTo(110, 54, 119, 50);
  g.stroke();
}
